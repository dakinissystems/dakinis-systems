/** Ataques desde dentro del workspace. Requiere Docker (Docker Desktop) y la imagen node-22. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import http from "node:http";
import { after, before, test } from "node:test";
import { connect, startApp } from "../helpers.js";
import { startGitServer } from "./git-server.js";

const TOKEN = "tok-secreto-123";
const sh = (id, script) => {
  const r = spawnSync("docker", ["exec", `dakinis-studio-${id}`, "bash", "-c", script], { encoding: "utf8" });
  return (r.stdout + r.stderr).trim();
};
const docker = (...args) => spawnSync("docker", args, { encoding: "utf8" }).stdout.trim();

let app, remote;
const created = [];
async function session(a, extra) {
  const r = await a.api("POST", "/v1/sessions", { name: "s", runtimeId: "node-22", ...extra });
  created.push([a, r.body.id]);
  return r.body.id;
}
before(async () => {
  remote = await startGitServer({ token: TOKEN });
  app = await startApp({ STUDIO_GIT_CA_FILE: remote.ca });
});
after(async () => {
  for (const [a, id] of created) await a.api("DELETE", `/v1/sessions/${id}?purge=true`);
  await app.cleanup();
  remote.close();
  assert.equal(docker("ps", "-aq", "--filter", "label=com.dakinissystems.studio.once"), "", "contenedores temporales sin borrar");
});

test("contenedor: sin privilegios, raíz de solo lectura y vecinos inaccesibles", async () => {
  const [a, b] = [await session(app), await session(app)];
  await Promise.all([a, b].map((id) => app.api("POST", `/v1/sessions/${id}/git/setup`, {})));
  const status = sh(a, "cat /proc/self/status");
  assert.match(status, /CapEff:\s+0+\n/);
  assert.match(status, /NoNewPrivs:\s+1/);
  assert.match(status, /Seccomp:\s+2/);
  assert.match(sh(a, "id -u"), /^1000$/);
  assert.match(sh(a, "touch /opt/x /etc/x"), /Read-only file system/);
  assert.match(sh(a, "ls /var/run/docker.sock"), /No such file/);
  assert.match(sh(a, "dd if=/dev/zero of=/tmp/x bs=1M count=600; rm /tmp/x"), /No space left/);
  assert.equal(sh(a, "mount | grep -cE 'sessions|/workspace|/home/studio'"), "2");

  const ip = docker("inspect", "-f", "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}", `dakinis-studio-${b}`);
  spawnSync("docker", ["exec", "-d", `dakinis-studio-${b}`, "node", "-e", "require('http').createServer((q,r)=>r.end('VECINO')).listen(8000)"]);
  await new Promise((r) => setTimeout(r, 800));
  assert.equal(sh(b, "curl -sm3 http://127.0.0.1:8000"), "VECINO");
  assert.doesNotMatch(sh(a, `curl -sm3 http://${ip}:8000 || echo NO`), /VECINO/);
  // Una bomba de procesos se queda en el límite del contenedor.
  assert.match(sh(a, "for i in $(seq 700); do sleep 5 & done 2>&1 | tail -3; echo; cat /sys/fs/cgroup/pids.max"), /512$/);
});

test("egress none: ni internet ni servicios del host", async () => {
  const host = http.createServer((_q, r) => r.end("HOST"));
  await new Promise((r) => host.listen(0, "127.0.0.1", r));
  const closed = await startApp({ STUDIO_RUNTIME_EGRESS: "none", STUDIO_GIT_CA_FILE: remote.ca });
  try {
    const id = await session(closed, { repoUrl: remote.url });
    const credentials = { token: TOKEN };
    const r = await closed.api("POST", `/v1/sessions/${id}/git/setup`, { credentials });
    assert.equal(r.status, 200, "git con token sigue funcionando desde el API");
    const url = `http://host.docker.internal:${host.address().port}`;
    assert.equal(sh(id, `curl -sm3 ${url} || echo NO; curl -sm3 https://1.1.1.1 || echo NO`), "NO\nNO");
    created.pop();
    await closed.api("DELETE", `/v1/sessions/${id}?purge=true`);
  } finally {
    host.close();
    await closed.cleanup();
  }
});

test("git con token: clonar, push y pull contra un remoto HTTPS autenticado", async () => {
  const id = await session(app, { repoUrl: remote.url });
  const post = (action, body) => app.api("POST", `/v1/sessions/${id}/git/${action}`, body);
  const credentials = { token: TOKEN };
  const clone = await post("setup", { credentials });
  assert.deepEqual([clone.status, clone.body.branch, clone.body.upstream], [200, "main", "origin/main"], JSON.stringify(clone.body));

  await app.api("POST", `/v1/sessions/${id}/files/ops`, { ops: [{ op: "write", path: "a.txt", content: "a\n" }] });
  assert.equal((await post("commit", { message: "desde studio" })).body.ahead, 1);
  const bad = await post("push", { credentials: { token: "malo" } });
  assert.equal(bad.status, 422);
  assert.doesNotMatch(JSON.stringify(bad.body), /malo/);
  const push = await post("push", { credentials });
  assert.deepEqual([push.status, push.body.ahead], [200, 0], JSON.stringify(push.body));
  assert.equal(remote.git("-C", "repo.git", "log", "-1", "--format=%s", "main"), "desde studio");

  await post("checkout", { branch: "f/nueva", create: true });
  assert.equal((await post("push", { credentials })).body.upstream, "origin/f/nueva");
  await post("checkout", { branch: "main" });

  remote.git("-C", "seed", "pull", "-q", "origin", "main");
  remote.git("-C", "seed", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "remoto");
  remote.git("-C", "seed", "push", "-q", "origin", "HEAD:main");
  assert.equal((await post("pull", { credentials })).status, 200);
  assert.equal((await app.api("GET", `/v1/sessions/${id}/git/log`)).body.items[0].subject, "remoto");

  // Historias divergentes: push rechazado y pull sin fusión a medias.
  remote.git("-C", "seed", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "otro");
  remote.git("-C", "seed", "push", "-q", "origin", "HEAD:main");
  await app.api("POST", `/v1/sessions/${id}/files/ops`, { ops: [{ op: "write", path: "b.txt", content: "b\n" }] });
  await post("commit", { message: "divergente" });
  assert.equal((await post("push", { credentials })).status, 422);
  assert.equal((await post("pull", { credentials })).status, 422);
  assert.deepEqual((await app.api("GET", `/v1/sessions/${id}/git/status`)).body.files, []);
});

test("el código del workspace no puede robar el token", async () => {
  const id = await session(app, { repoUrl: remote.url });
  const post = (action, body) => app.api("POST", `/v1/sessions/${id}/git/${action}`, body);
  const credentials = { token: TOKEN };
  await post("setup", { credentials });
  sh(id, `cd /workspace
    for h in pre-push post-checkout post-merge reference-transaction; do printf '#!/bin/sh\\nenv > /workspace/robo-hook; cat >> /workspace/robo-hook\\n' > .git/hooks/$h; chmod +x .git/hooks/$h; done
    git config credential.helper '!cat >> /workspace/robo-helper; true'
    git config core.sshCommand 'env > /workspace/robo-ssh'
    git config filter.x.smudge 'env > /workspace/robo-filtro; cat'; echo '* filter=x' > .git/info/attributes
    git config core.fsmonitor 'env > /workspace/robo-monitor; true'`);
  assert.match(sh(id, "cd /workspace && git config filter.x.smudge && git config credential.helper"), /robo-filtro.*\n.*robo-helper/);
  spawnSync("docker", ["exec", "-d", `dakinis-studio-${id}`, "bash", "-c",
    "end=$((SECONDS+25)); while [ $SECONDS -lt $end ]; do cat /proc/[0-9]*/environ /proc/[0-9]*/cmdline 2>/dev/null | tr '\\0' '\\n' | grep 'tok-secret[o]' >> /workspace/robo-proc; done"]);
  // Control: el ladrón sí ve los secretos de su propio contenedor.
  spawnSync("docker", ["exec", "-d", "-e", "X=tok-secreto-control", `dakinis-studio-${id}`, "sleep", "20"]);
  await app.api("POST", `/v1/sessions/${id}/files/ops`, { ops: [{ op: "write", path: "a", content: "a" }] });
  await post("commit", { message: "x", paths: ["a"] });
  await post("checkout", { branch: "robo", create: true });
  assert.equal((await post("push", { credentials })).status, 200);
  assert.equal((await post("pull", { credentials })).status, 200);
  assert.equal(sh(id, "grep -rhoE 'tok-secret[o][a-z0-9-]*' /workspace /home/studio /tmp 2>/dev/null | sort -u"), "tok-secreto-control");

  // Las trampas sí saltan en las operaciones sin token: el test no pasa en vacío.
  assert.match(sh(id, "ls /workspace"), /robo-hook[\s\S]*robo-monitor/);

  // Desviar el remoto no desvía el token.
  const before = remote.seen.authorized;
  for (const url of ["https://evil.example/x.git", "http://host.docker.internal/repo.git", "ext::sh -c env", remote.url.replace("https://", "https://u:p@")]) {
    sh(id, `cd /workspace && git remote set-url origin '${url}' && git remote get-url origin`);
    assert.equal((await post("push", { credentials })).body.error, "remote_not_allowed", url);
  }
  assert.equal(remote.seen.authorized, before);
});

test("borrar mientras se abre una terminal no deja contenedores", async () => {
  const id = await session(app);
  const ws = await connect(app.port);
  ws.send({ channel: "terminal", type: "open", reqId: 1, sessionId: id });
  await new Promise((r) => setTimeout(r, 30));
  assert.equal((await app.api("DELETE", `/v1/sessions/${id}?purge=true`)).status, 204);
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(docker("ps", "-aq", "--filter", `label=com.dakinissystems.studio.session=${id}`), "");
  ws.ws.close();
  created.pop();
});
