/**
 * Agente de sandbox. Por defecto usa Docker y la imagen python-3.13. Con STUDIO_AGENT_SHELL
 * (array JSON; el comando del agente se añade al final) se prueba contra un sandbox real.
 */
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { agentCommand, createAgentClient } from "../../src/services/agent-client.js";

const remote = process.env.STUDIO_AGENT_SHELL && JSON.parse(process.env.STUDIO_AGENT_SHELL);
const box = `dakinis-studio-agent-${randomUUID()}`;
const clients = [];
const mark = String(100000 + Math.floor(Math.random() * 800000));

function connect({ idle, ...options } = {}) {
  const shell = remote ?? ["docker", "exec", "-i", box, "sh", "-c"];
  const child = spawn(shell[0], [...shell.slice(1), (idle ? `export STUDIO_AGENT_IDLE=${idle}; ` : "") + agentCommand()]);
  let stderr = "";
  child.stderr.on("data", (d) => (stderr += d));
  const agent = createAgentClient({ input: child.stdin, output: child.stdout }, options);
  clients.push({ agent, child });
  return { agent, child, stderr: () => stderr };
}
const text = (proc) => {
  let out = "";
  proc.socket.on("data", (d) => (out += d));
  return async (match, ms = 15_000) => {
    const end = Date.now() + ms;
    while (!match.test(out)) {
      if (Date.now() > end) throw new Error(`sin ${match}: ${JSON.stringify(out.slice(-500))}`);
      await new Promise((r) => setTimeout(r, 20));
    }
    return out;
  };
};
const alive = async (agent, n) =>
  Number((await agent.exec({ id: randomUUID(), cmd: ["sh", "-c", `pgrep -xc -f "sleep ${n}"`] })).stdout);
async function gone(agent, n, ms = 12_000) {
  const end = Date.now() + ms;
  while (await alive(agent, n)) {
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 200));
  }
  return true;
}

let main;
before(async () => {
  if (!remote) {
    execFileSync("docker", ["run", "-d", "--rm", "--init", "--name", box, "--network", "none", "--entrypoint", "sleep",
      "dakinis/runtime-python:3.13", "600"]);
  }
  main = connect();
  await main.agent.ready.catch((err) => assert.fail(`${err.message}: ${main.stderr()}`));
});
after(() => {
  for (const { agent, child } of clients) {
    agent.close();
    child.kill();
  }
  if (!remote) execFileSync("docker", ["rm", "-f", box]);
});

test("exec: código, salidas separadas, entrada, límite de tiempo y de bytes", async () => {
  const run = (script, options) => main.agent.exec({ id: randomUUID(), cmd: ["sh", "-c", script], ...options });
  const [a, b, slow, big] = await Promise.all([
    run("echo ñandú; echo mal >&2; exit 3"),
    run("wc -c; echo $X", { input: Buffer.alloc(300_000, 97), env: { X: "valor" } }),
    run("sleep 30", { timeoutMs: 500 }),
    run("head -c 3000000 /dev/zero", { maxBytes: 1000 }),
  ]);
  assert.deepEqual(a, { code: 3, stdout: "ñandú\n", stderr: "mal\n", truncated: false });
  assert.equal(b.stdout, "300000\nvalor\n");
  assert.equal(slow.code, 124);
  assert.equal(big.truncated, true);
  await assert.rejects(main.agent.exec({ id: "x", cmd: ["/no/existe"] }), /no\/existe|No such file/);
  assert.equal((await run("env | grep -c ^RAILWAY_")).stdout, "0\n");
});

test("terminal: PTY, tamaño con aviso, Ctrl-C y cierre de los procesos en segundo plano", async () => {
  const n = `${mark}1`;
  const t = await main.agent.spawn({ id: "t", cmd: ["bash", "--norc", "-i"], tty: true, cols: 91, rows: 30, env: { TERM: "xterm" } });
  const until = text(t);
  t.socket.write("echo $(tty); stty size; echo A-$((40+2))\n");
  assert.match(await until(/A-42/), /\/dev\/pts\/\d+\s+30 91/);
  t.socket.write("trap 'stty size; echo W-$((1+1))' WINCH; echo T-$((1+2))\n");
  await until(/T-3/);
  await t.resize(120, 41);
  t.socket.write("\n");
  assert.match(await until(/W-2/), /41 120\s+W-2/);
  t.socket.write("sleep 500\n");
  await until(/sleep 500/);
  await new Promise((r) => setTimeout(r, 500));
  t.socket.write("\x03");
  t.socket.write(`nohup sleep ${n} >/dev/null 2>&1 & echo B-$((2+2))\n`);
  await until(/B-4/);
  assert.equal(await alive(main.agent, n), 1);
  await t.kill();
  assert.ok(await gone(main.agent, n));
});

test("un proceso que inunda la salida o no lee la entrada no bloquea a los demás", async () => {
  const deaf = await main.agent.spawn({ id: "deaf", cmd: ["sleep", "60"] });
  deaf.socket.write(Buffer.alloc(1024 * 1024));
  const flood = await main.agent.spawn({ id: "flood", cmd: ["sh", "-c", "while :; do echo xxxxxxxx; sleep 0.001; done"] });
  flood.socket.resume();
  const r = await main.agent.exec({ id: "ok", cmd: ["echo", "vivo"], timeoutMs: 10_000 });
  assert.equal(r.stdout, "vivo\n");
  await Promise.all([deaf.kill(), flood.kill()]);
});

test("si el canal se cierra, no queda ningún proceso", async () => {
  const n = `${mark}2`;
  const { agent } = connect();
  const p = await agent.spawn({ id: "s", cmd: ["sh", "-c", `sleep ${n} & wait`] });
  assert.equal(await alive(main.agent, n), 1);
  agent.close();
  await assert.rejects(p.exit);
  assert.ok(await gone(main.agent, n));
});

test("si el API desaparece sin cerrar el canal, el agente se apaga solo", async () => {
  const n = `${mark}3`;
  // Sin pings: equivale a un API caído con la sesión remota todavía abierta.
  const { agent, child } = connect({ idle: 3, pingMs: 1e6 });
  await agent.spawn({ id: "s", cmd: ["sh", "-c", `sleep ${n} & wait`] });
  assert.equal(await alive(main.agent, n), 1);
  assert.ok(await gone(main.agent, n));
  if (child.exitCode === null) await new Promise((r) => child.on("exit", r));
  assert.ok(agent.closed);
});
