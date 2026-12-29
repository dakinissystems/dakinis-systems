import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { loadConfig } from "../src/config.js";
import { connect, jwt, SECRET, startApp } from "./helpers.js";

let app;
before(async () => (app = await startApp({ DOCKER_SOCKET: join(tmpdir(), "no-docker.sock"), STUDIO_MAX_SESSIONS: "50" })));
after(() => app.cleanup());

const newSession = async (extra) =>
  (await app.api("POST", "/v1/sessions", { name: "demo", runtimeId: "node-22", ...extra })).body;
const ops = (id, list, extra) => app.api("POST", `/v1/sessions/${id}/files/ops`, { ops: list, ...extra });
const read = (id, path) => app.api("GET", `/v1/sessions/${id}/files/read?path=${encodeURIComponent(path)}`);
const workspace = (id) => join(app.dataDir, "sessions", id, "workspace");

test("solo health y catálogos son públicos", async () => {
  for (const p of ["/v1/health", "/v1/catalog/runtimes", "/v1/catalog/lsp", "/studio/v1/health"]) {
    assert.equal((await app.api("GET", p, undefined, { token: null })).status, 200, p);
  }
  assert.equal((await app.api("GET", "/v1/sessions", undefined, { token: null })).status, 401);
});

test("rechaza tokens manipulados, caducados, de otro emisor, audiencia o algoritmo", async () => {
  const bad = [
    jwt({}, { secret: "otro" }), jwt({ exp: 1 }), jwt({ exp: undefined }), jwt({ iss: "x" }), jwt({ aud: "x" }),
    jwt({ sub: "" }), jwt({ nbf: Date.now() }), jwt({}, { alg: "none" }), jwt({}, { alg: "ES256" }), "a.b.c", "nope",
  ];
  for (const token of bad) {
    assert.equal((await app.api("GET", "/v1/me", undefined, { token })).status, 401, token);
  }
  assert.equal((await app.api("GET", "/v1/me")).body.id, "user:u1");
  assert.equal((await app.api("GET", "/v1/me", undefined, { token: "dev-token" })).body.id, "dev");
});

test("acepta ES256 mediante JWKS", async () => {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwks = http.createServer((_q, r) => r.end(JSON.stringify({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "k1" }] })));
  await new Promise((r) => jwks.listen(0, "127.0.0.1", r));
  const es = await startApp({ JWT_SECRET: "", JWT_JWKS_URL: `http://127.0.0.1:${jwks.address().port}` });
  try {
    const enc = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
    const claims = { sub: "e1", iss: "platform-auth", aud: "dakinis-platform", exp: Date.now() / 1000 + 60 };
    const make = (kid) => {
      const input = `${enc({ alg: "ES256", kid })}.${enc(claims)}`;
      return `${input}.${sign("sha256", Buffer.from(input), { key: privateKey, dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
    };
    assert.equal((await es.api("GET", "/v1/me", undefined, { token: make("k1") })).body.id, "user:e1");
    assert.equal((await es.api("GET", "/v1/me", undefined, { token: make("k2") })).status, 401);
    assert.equal((await es.api("GET", "/v1/me", undefined, { token: jwt() })).status, 401, "HS256 sin secreto");
  } finally {
    await es.cleanup();
    jwks.close();
  }
});

test("producción exige auth y no concede runtime ni deploy por defecto", () => {
  const dir = mkdtempSync(join(tmpdir(), "studio-cfg-"));
  assert.throws(() => loadConfig({ NODE_ENV: "production", STUDIO_DATA_DIR: dir }));
  const c = loadConfig({ NODE_ENV: "production", JWT_SECRET: SECRET, STUDIO_DATA_DIR: dir, STUDIO_DEV_TOKEN: "x" });
  assert.equal(c.auth.devToken, "");
  assert.deepEqual([c.runtime.roles, c.deploy.roles], [[], []]);
  rmSync(dir, { recursive: true });
});

test("un usuario no ve ni toca sesiones ajenas", async () => {
  const s = await newSession();
  assert.equal(s.ownerId, undefined);
  const token = jwt({ sub: "u2" });
  for (const [m, p] of [["GET", ""], ["DELETE", "?purge=true"], ["GET", "/files/tree"], ["GET", "/state"], ["POST", "/switch"], ["GET", "/git/status"]]) {
    assert.equal((await app.api(m, `/v1/sessions/${s.id}${p}`, undefined, { token })).status, 404, p);
  }
  assert.equal((await app.api("GET", "/v1/sessions", undefined, { token })).body.total, 0);
});

test("valida la creación de sesiones", async () => {
  const bad = [
    {}, { name: "x" }, { name: "x", runtimeId: "nope" }, { name: 3, runtimeId: "node-22" },
    ...["file:///etc", "http://a.com/x", "https://u:p@a.com/x", "ext::sh -c x"].map((repoUrl) => ({ name: "x", runtimeId: "node-22", repoUrl })),
    ...["--upload-pack=x", "a..b", "a b"].map((branch) => ({ name: "x", runtimeId: "node-22", branch })),
  ];
  for (const body of bad) assert.equal((await app.api("POST", "/v1/sessions", body)).status, 400, JSON.stringify(body));
  assert.equal((await app.api("POST", "/v1/sessions", "{mal")).status, 400);
  assert.equal((await app.api("PUT", "/v1/sessions", {})).status, 405);
});

test("ops: escribir, insertar, borrar y parche con revisiones por archivo", async () => {
  const { id } = await newSession();
  assert.deepEqual((await ops(id, [{ op: "write", path: "src/a.ts", content: "hola\n", baseRevision: 0 }])).body.files, { "src/a.ts": 1 });
  assert.equal((await ops(id, [{ op: "write", path: "src/a.ts", content: "x", baseRevision: 0 }])).status, 409);
  const r = await ops(id, [
    { op: "delete", path: "src/a.ts", start: 0, end: 4, baseRevision: 1 },
    { op: "insert", path: "src/a.ts", offset: 0, text: "adiós", baseRevision: 1 },
  ]);
  assert.equal(r.body.files["src/a.ts"], 2);
  await ops(id, [{ op: "patch", path: "src/a.ts", patch: "@@ -1 +1,2 @@\n adiós\n+ñ\n", baseRevision: 2 }]);
  const f = (await read(id, "src/a.ts")).body;
  assert.deepEqual([f.content, f.revision, f.languageId], ["adiós\nñ\n", 3, "typescript"]);
  // Otro archivo cambiado no provoca conflicto en este.
  await ops(id, [{ op: "write", path: "b.txt", content: "b" }]);
  assert.equal((await ops(id, [{ op: "insert", path: "src/a.ts", offset: 0, text: "!", baseRevision: 3 }])).status, 200);
  assert.equal((await ops(id, [{ op: "write", path: "b.txt", content: "c" }], { baseRevision: 1 })).status, 409);
});

test("ops: un lote con error no escribe nada", async () => {
  const { id } = await newSession();
  await ops(id, [{ op: "write", path: "a", content: "a" }]);
  const bad = await ops(id, [{ op: "write", path: "b", content: "b" }, { op: "insert", path: "a", offset: 99, text: "x" }]);
  assert.equal(bad.status, 422);
  const conflict = await ops(id, [{ op: "write", path: "b", content: "b" }, { op: "write", path: "a", content: "x", baseRevision: 7 }]);
  assert.deepEqual([conflict.status, conflict.body.conflictingPaths], [409, ["a"]]);
  assert.equal((await read(id, "b")).status, 404);
  assert.equal((await ops(id, [{ op: "patch", path: "a", patch: "@@ -1 +1 @@\n-zzz\n+y\n" }])).status, 422);
  assert.equal((await ops(id, [{ op: "blob", path: "a", storageRef: "x" }])).status, 501);
});

test("detecta cambios hechos fuera de la API", async () => {
  const { id } = await newSession();
  await ops(id, [{ op: "write", path: "a", content: "1" }]);
  writeFileSync(join(workspace(id), "a"), "desde la terminal");
  assert.equal((await ops(id, [{ op: "write", path: "a", content: "2", baseRevision: 1 }])).status, 409);
  assert.deepEqual([(await read(id, "a")).body.content, (await read(id, "a")).body.revision], ["desde la terminal", 2]);
});

test("mover, borrar, carpetas y árbol", async () => {
  const { id } = await newSession();
  await ops(id, [{ op: "write", path: "d/x.js", content: "1" }, { op: "write", path: "d/node_modules/m/i.js", content: "1" }]);
  mkdirSync(join(workspace(id), ".git"));
  assert.equal((await ops(id, [{ op: "mkdir", path: "vacia" }])).status, 200);
  assert.equal((await ops(id, [{ op: "move", from: "d/x.js", to: "e/f/y.js" }])).status, 200);
  assert.equal((await ops(id, [{ op: "move", from: "e", to: "e/f/g" }])).status, 400);
  assert.equal((await ops(id, [{ op: "move", from: "e", to: "d" }])).status, 409);
  const { root } = (await app.api("GET", `/v1/sessions/${id}/files/tree`)).body;
  assert.deepEqual(root.children.map((n) => n.name), ["d", "e", "vacia"]);
  assert.equal(root.children[0].children[0].lazy, true);
  assert.equal(root.children[1].children[0].children[0].path, "e/f/y.js");
  const sub = (await app.api("GET", `/v1/sessions/${id}/files/tree?path=d/node_modules`)).body;
  assert.equal(sub.root.children[0].children[0].path, "d/node_modules/m/i.js");
  assert.equal((await ops(id, [{ op: "remove", path: "e" }])).status, 200);
  assert.equal((await read(id, "e/f/y.js")).status, 404);
});

test("ninguna ruta sale del workspace", async () => {
  const { id } = await newSession();
  for (const path of ["../x", "a/../../x", "a\\..\\x", ".git/config", ".GIT/config", "a//b", "", "/", "a\0b"]) {
    assert.equal((await ops(id, [{ op: "write", path, content: "x" }])).status, 400, path);
  }
  const outside = join(app.dataDir, "fuera");
  mkdirSync(outside, { recursive: true });
  writeFileSync(join(outside, "secreto"), "s");
  symlinkSync(outside, join(workspace(id), "link"), process.platform === "win32" ? "junction" : "dir");
  assert.equal((await read(id, "link/secreto")).status, 400);
  assert.equal((await ops(id, [{ op: "write", path: "link/nuevo", content: "x" }])).status, 400);
  assert.equal((await ops(id, [{ op: "move", from: "link/secreto", to: "robado" }])).status, 400);
  assert.equal(existsSync(join(outside, "nuevo")), false);
  assert.deepEqual((await app.api("GET", `/v1/sessions/${id}/files/tree`)).body.root.children, []);
  if (process.platform !== "win32") {
    symlinkSync(join(outside, "secreto"), join(workspace(id), "f"));
    assert.equal((await read(id, "f")).status, 400);
  }
});

test("binarios y archivos grandes", async () => {
  const { id } = await newSession();
  writeFileSync(join(workspace(id), "bin"), Buffer.from([1, 0, 255]));
  writeFileSync(join(workspace(id), "big"), Buffer.alloc(3 * 1024 * 1024, 65));
  const bin = (await read(id, "bin")).body;
  assert.deepEqual([bin.encoding, bin.content], ["binary", undefined]);
  assert.equal((await read(id, "big")).status, 413);
  assert.equal((await ops(id, [{ op: "insert", path: "bin", offset: 0, text: "x" }])).status, 422);
  assert.equal((await app.api("POST", "/v1/sessions", "x".repeat(9 * 1024 * 1024))).status, 413);
});

test("estado con control de revisión y persistencia tras reinicio", async () => {
  const first = await startApp();
  const { id } = (await first.api("POST", "/v1/sessions", { name: "p", runtimeId: "node-22" })).body;
  assert.equal((await first.api("PUT", `/v1/sessions/${id}/state`, { activeFile: "a", revision: 1 })).body.revision, 2);
  assert.equal((await first.api("PUT", `/v1/sessions/${id}/state`, { activeFile: "b", revision: 1 })).status, 409);
  await first.api("POST", `/v1/sessions/${id}/files/ops`, { ops: [{ op: "write", path: "a", content: "vive" }] });
  await first.stop();
  const second = await startApp({}, first.dataDir);
  try {
    assert.equal((await second.api("GET", `/v1/sessions/${id}/state`)).body.activeFile, "a");
    assert.equal((await second.api("GET", `/v1/sessions/${id}/files/read?path=a`)).body.content, "vive");
  } finally {
    await second.cleanup();
  }
});

test("borrar desvincula; purge elimina los archivos", async () => {
  const { id } = await newSession();
  assert.equal((await app.api("DELETE", `/v1/sessions/${id}`)).status, 204);
  assert.ok((await app.api("GET", "/v1/sessions?detached=true")).body.items.some((s) => s.id === id));
  assert.ok(existsSync(workspace(id)));
  await app.api("POST", `/v1/sessions/${id}/switch`);
  assert.ok((await app.api("GET", "/v1/sessions?limit=100")).body.items.some((s) => s.id === id));
  assert.equal((await app.api("DELETE", `/v1/sessions/${id}?purge=true`)).status, 204);
  assert.equal(existsSync(workspace(id)), false);
});

test("sin Docker el runtime responde 503 y los archivos siguen funcionando", async () => {
  const { id } = await newSession();
  const r = await app.api("GET", `/v1/sessions/${id}/git/status`);
  assert.deepEqual([r.status, r.body.error], [503, "runtime_unavailable"]);
  assert.equal((await app.api("GET", `/v1/sessions/${id}/runtime`)).body.available, false);
});

test("los roles limitan runtime y deploy", async () => {
  const strict = await startApp({ STUDIO_RUNTIME_ROLES: "owner", STUDIO_DEPLOY_ROLES: "owner" });
  try {
    const { id } = (await strict.api("POST", "/v1/sessions", { name: "p", runtimeId: "node-22" })).body;
    assert.equal((await strict.api("GET", `/v1/sessions/${id}/git/status`)).status, 403);
    assert.equal((await strict.api("POST", "/v1/deploy/services/x/redeploy", {})).status, 403);
    assert.equal((await strict.api("GET", "/v1/me")).body.features.runtime, false);
    const c = await connect(strict.port);
    c.send({ channel: "terminal", type: "open", sessionId: id });
    assert.equal((await c.until((m) => m.type === "error")).error, "forbidden");
  } finally {
    await strict.cleanup();
  }
});

test("IA y deploy usan las claves del servidor", async () => {
  const seen = [];
  const fake = http.createServer(async (req, res) => {
    let raw = "";
    for await (const c of req) raw += c;
    const body = JSON.parse(raw);
    seen.push({ url: req.url, headers: req.headers, body });
    if (req.url === "/v1/chat") return res.end(JSON.stringify({ content: "respuesta", model: "m" }));
    res.end(JSON.stringify({
      data: body.query.includes("mutation") ? { serviceInstanceRedeploy: true }
        : { deployments: { edges: [{ node: { id: "d", status: "SUCCESS", createdAt: "2026-01-01", url: "x.app" } }] } },
    }));
  });
  await new Promise((r) => fake.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${fake.address().port}`;
  const a = await startApp({
    DAKINIS_AI_URL: url, DAKINIS_AI_SERVICE_KEY: "svc", RAILWAY_API_URL: `${url}/gql`, RAILWAY_API_TOKEN: "rw",
    STUDIO_DEPLOY_TARGETS: JSON.stringify([{ id: "gw", name: "gateway", projectId: "p", serviceId: "s", environmentId: "e" }]),
  });
  try {
    const { id } = (await a.api("POST", "/v1/sessions", { name: "p", runtimeId: "node-22" })).body;
    await a.api("POST", `/v1/sessions/${id}/files/ops`, { ops: [{ op: "write", path: "a.js", content: "let z = 1" }] });
    const chat = await a.api("POST", `/v1/sessions/${id}/ai/chat`, { path: "a.js", messages: [{ role: "user", content: "¿qué hace?" }] });
    assert.equal(chat.body.content, "respuesta");
    assert.equal(seen[0].headers.authorization, "Bearer svc");
    assert.match(seen[0].body.messages[0].content, /let z = 1/);
    assert.equal((await a.api("POST", `/v1/sessions/${id}/ai/chat`, { messages: [{ role: "system", content: "x" }] })).status, 400);

    assert.equal((await a.api("GET", "/v1/deploy/services")).body.items[0].status, "SUCCESS");
    assert.equal((await a.api("POST", "/v1/deploy/services/gw/redeploy", {})).body.ok, true);
    assert.deepEqual(seen.at(-1).body.variables, { serviceId: "s", environmentId: "e" });
    assert.equal((await a.api("POST", "/v1/deploy/services/otro/redeploy", {})).status, 404);
  } finally {
    await a.cleanup();
    fake.close();
  }
});

test("CORS solo para orígenes permitidos", async () => {
  const allow = async (origin) =>
    (await app.api("GET", "/v1/health", undefined, { headers: { Origin: origin } })).headers.get("access-control-allow-origin");
  assert.equal(await allow("https://localhost"), "https://localhost");
  assert.equal(await allow("https://evil.example"), null);
});

test("WebSocket: origen, autenticación, aislamiento y avisos de archivos", async () => {
  await assert.rejects(connect(app.port, { origin: "https://evil.example" }));
  const anon = await connect(app.port, { token: null });
  anon.send({ channel: "file:ops", type: "subscribe", sessionId: "x" });
  assert.equal(await anon.closed, 4401);

  const { id } = await newSession();
  const other = await connect(app.port, { token: jwt({ sub: "u2" }) });
  other.send({ channel: "file:ops", type: "subscribe", sessionId: id });
  assert.equal((await other.until((m) => m.type === "error")).error, "not_found");

  const mine = await connect(app.port);
  mine.send({ channel: "file:ops", type: "subscribe", sessionId: id });
  await mine.until((m) => m.type === "subscribed");
  await ops(id, [{ op: "write", path: "z", content: "z" }]);
  assert.deepEqual((await mine.until((m) => m.type === "changed")).paths, ["z"]);
  assert.equal(other.inbox.some((m) => m.type === "changed"), false);
  mine.send({ type: "auth", token: jwt({ sub: "u2" }) });
  assert.equal(await mine.closed, 4401, "no se puede cambiar de usuario en una conexión");

  const short = await connect(app.port, { token: jwt({ exp: Date.now() / 1000 + 1 }) });
  assert.equal(await short.closed, 4401);
  other.ws.close();
});
