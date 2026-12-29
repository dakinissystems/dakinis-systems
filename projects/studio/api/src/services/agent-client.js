import { readFileSync } from "node:fs";
import { Duplex, PassThrough } from "node:stream";

const AGENT = readFileSync(new URL("../../../runtime/agent/agent.py", import.meta.url));
const PING_MS = 15_000;

/** Orden de shell que arranca el agente sin tener que copiar antes ningún archivo al sandbox. */
export const agentCommand = () =>
  `exec python3 -u -c "import base64;exec(base64.b64decode('${AGENT.toString("base64")}'))"`;

/**
 * Cliente del agente (`runtime/agent/agent.py`) sobre cualquier canal bidireccional de bytes.
 * @param {{ input: import("node:stream").Writable, output: import("node:stream").Readable }} channel
 */
export function createAgentClient({ input, output }, { pingMs = PING_MS, readyMs = 30_000 } = {}) {
  /** @type {Map<string, any>} */
  const procs = new Map();
  let closed = null;
  let answered = true;
  let markReady, failReady;
  const ready = new Promise((resolve, reject) => ([markReady, failReady] = [resolve, reject]));
  ready.catch(() => {});

  const send = (message) => {
    if (!closed) input.write(`${JSON.stringify(message)}\n`);
  };

  function close(err = new Error("canal del agente cerrado")) {
    if (closed) return;
    closed = err;
    clearInterval(pinger);
    clearTimeout(readyTimer);
    failReady(err);
    for (const p of procs.values()) p.fail(err);
    procs.clear();
    // Cerrar la entrada basta para que el agente mate sus procesos y termine.
    input.end();
  }

  const readyTimer = setTimeout(() => close(new Error("el agente no respondió")), readyMs);
  const pinger = setInterval(() => {
    if (!answered) return close(new Error("el agente dejó de responder"));
    answered = false;
    send({ op: "ping" });
  }, pingMs);
  pinger.unref();

  function receive(line) {
    let m;
    try {
      m = JSON.parse(line);
    } catch {
      return close(new Error(`mensaje no válido del agente: ${line.slice(0, 200)}`));
    }
    answered = true;
    if (m.ev === "ready") {
      clearTimeout(readyTimer);
      return markReady();
    }
    procs.get(m.proc)?.event(m);
  }

  const partial = [];
  output.on("data", (chunk) => {
    let start = 0;
    for (let nl; (nl = chunk.indexOf(10, start)) >= 0; start = nl + 1) {
      partial.push(chunk.subarray(start, nl));
      receive(Buffer.concat(partial.splice(0)).toString("utf8"));
    }
    if (start < chunk.length) partial.push(chunk.subarray(start));
  });
  for (const stream of [input, output]) stream.on("error", close);
  for (const name of ["end", "close"]) output.on(name, () => close());

  const client = {
    ready,
    get closed() {
      return Boolean(closed);
    },
    close: () => close(),

    /** @returns {Promise<{ socket: Duplex, stderr: PassThrough, exit: Promise<number>, resize: Function, kill: Function }>} */
    async spawn({ id, cmd, tty = false, env, cwd, cols, rows }) {
      await ready;
      if (closed) throw closed;
      if (procs.has(id)) throw new Error("proc repetido");
      const stderr = new PassThrough();
      let settle, abort;
      const exit = new Promise((resolve, reject) => ([settle, abort] = [resolve, reject]));
      exit.catch(() => {});
      const socket = new Duplex({
        read() {},
        write(chunk, _enc, done) {
          for (let i = 0; i < chunk.length; i += 64 * 1024) {
            send({ op: "input", proc: id, d: chunk.toString("base64", i, i + 64 * 1024) });
          }
          done(closed);
        },
        final(done) {
          send({ op: "eof", proc: id });
          done();
        },
      });
      socket.on("error", () => {});
      await new Promise((resolve, reject) => {
        let started = false;
        const finish = () => {
          procs.delete(id);
          socket.push(null);
          stderr.end();
        };
        procs.set(id, {
          event(m) {
            if (m.ev === "started") {
              started = true;
              resolve();
            } else if (m.ev === "out") (m.s === 2 ? stderr : { write: (d) => socket.push(d) }).write(Buffer.from(m.d, "base64"));
            else if (m.ev === "exit") {
              finish();
              settle(m.code);
            } else if (m.ev === "error" && !started) {
              finish();
              reject(new Error(m.message));
            }
          },
          fail(err) {
            finish();
            abort(err);
            reject(err);
          },
        });
        send({ op: "spawn", proc: id, cmd, tty, env, cwd, cols, rows });
      });
      return {
        socket, stderr, exit,
        resize: async (cols, rows) => send({ op: "resize", proc: id, cols, rows }),
        async kill() {
          send({ op: "kill", proc: id });
          await exit.catch(() => {});
        },
      };
    },

    /** Ejecuta un comando hasta el final. Mismo resultado que `docker.exec`. */
    async exec({ id, cmd, env, cwd, input: stdin, timeoutMs = 60_000, maxBytes = 1024 * 1024 }) {
      const proc = await client.spawn({ id, cmd, env, cwd });
      const chunks = { stdout: [], stderr: [] };
      let size = 0;
      const collect = (name) => (chunk) => {
        size += chunk.length;
        if (size <= maxBytes) chunks[name].push(chunk);
      };
      proc.socket.on("data", collect("stdout"));
      proc.stderr.on("data", collect("stderr"));
      const ended = Promise.all([proc.socket, proc.stderr].map((s) => new Promise((r) => s.once("end", r))));
      proc.socket.end(stdin);
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        proc.kill();
      }, timeoutMs);
      try {
        const code = await proc.exit;
        await ended;
        return {
          code: timedOut ? 124 : code,
          stdout: Buffer.concat(chunks.stdout).toString("utf8"),
          stderr: Buffer.concat(chunks.stderr).toString("utf8"),
          truncated: size > maxBytes,
        };
      } finally {
        clearTimeout(timer);
      }
    },
  };
  return client;
}
