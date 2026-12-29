/** Requiere Docker y la imagen node-22 (`npm run runtimes -- node-22`). */
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { connect, startApp } from "../helpers.js";

let app, id, ws;
const S = () => `/v1/sessions/${id}`;
const ops = (list) => app.api("POST", `${S()}/files/ops`, { ops: list });

before(async () => {
  app = await startApp({ STUDIO_MAX_TERMINALS: "2" });
  id = (await app.api("POST", "/v1/sessions", { name: "rt", runtimeId: "node-22" })).body.id;
  ws = await connect(app.port);
  ws.send({ channel: "file:ops", type: "subscribe", sessionId: id });
});
after(async () => {
  const r = await app.api("DELETE", `${S()}?purge=true`);
  await app.cleanup();
  assert.equal(r.status, 204);
});

test("git: iniciar, commit, diff, ramas y push fallido", async () => {
  assert.equal((await app.api("GET", `${S()}/git/status`)).body.initialized, false);
  const init = await app.api("POST", `${S()}/git/setup`, {});
  assert.deepEqual([init.status, init.body.branch], [200, "main"]);
  await ops([{ op: "write", path: "a b.ts", content: "const n: number = 1;\n" }, { op: "write", path: "otro.ts", content: "1\n" }]);
  assert.equal((await app.api("GET", `${S()}/git/status`)).body.files.length, 2);
  const c = await app.api("POST", `${S()}/git/commit`, { message: "uno", paths: ["a b.ts"] });
  assert.deepEqual(c.body.files.map((f) => f.path), ["otro.ts"], JSON.stringify(c.body));
  await ops([{ op: "write", path: "a b.ts", content: "const n: number = 'x';\n" }]);
  assert.match((await app.api("GET", `${S()}/git/diff?path=a%20b.ts`)).body.diff, /\+const n: number = 'x'/);
  assert.equal((await app.api("GET", `${S()}/git/log`)).body.items[0].subject, "uno");
  assert.equal((await app.api("POST", `${S()}/git/checkout`, { branch: "f/x", create: true })).body.branch, "f/x");
  assert.deepEqual((await app.api("GET", `${S()}/git/branches`)).body.items, ["f/x", "main"]);
  assert.equal((await app.api("POST", `${S()}/git/push`, { credentials: { token: "t0k" } })).status, 422);
});

test("git: operaciones simultáneas no chocan por index.lock", async () => {
  await ops([{ op: "write", path: "c.txt", content: "0" }]);
  const calls = [];
  for (let i = 0; i < 6; i++) {
    calls.push(app.api("GET", `${S()}/git/status`));
    calls.push(app.api("POST", `${S()}/git/checkout`, { branch: `par-${i}`, create: true }));
  }
  calls.push(app.api("POST", `${S()}/git/commit`, { message: "paralelo" }));
  assert.deepEqual([...new Set((await Promise.all(calls)).map((r) => r.status))], [200]);
});

test("terminal: PTY real, aislada, sobrevive a la reconexión", async () => {
  ws.send({ channel: "terminal", type: "open", reqId: 1, sessionId: id, cols: 91, rows: 30 });
  const { terminalId } = await ws.until((m) => m.type === "opened" && m.reqId === 1);
  const out = (c) => c.inbox.filter((m) => m.terminalId === terminalId).map((m) => m.data ?? m.history ?? "").join("");
  const type = (c, data) => c.send({ channel: "terminal", type: "input", sessionId: id, terminalId, data });
  type(ws, "tty; stty size; id -u; echo hola > creado.txt; echo FIN-$((40+2))\n");
  await ws.until(() => out(ws).includes("FIN-42"));
  assert.match(out(ws), /\/dev\/pts\/\d+\s+30 91\s+1000/);
  await ws.until((m) => m.type === "changed" && m.origin === "runtime");
  assert.equal((await app.api("GET", `${S()}/files/read?path=creado.txt`)).body.content, "hola\n");

  const again = await connect(app.port);
  again.send({ channel: "terminal", type: "attach", sessionId: id, terminalId });
  assert.match((await again.until((m) => m.type === "opened")).history, /FIN-42/);
  type(again, "sleep 987 & echo LISTO-$((1+1))\n");
  await again.until(() => out(again).includes("LISTO-2"));
  again.ws.close();

  ws.send({ channel: "terminal", type: "open", reqId: 2, sessionId: id });
  const second = (await ws.until((m) => m.type === "opened" && m.reqId === 2)).terminalId;
  ws.send({ channel: "terminal", type: "open", reqId: 3, sessionId: id });
  assert.equal((await ws.until((m) => m.reqId === 3)).error, "terminal_limit");

  ws.send({ channel: "terminal", type: "close", sessionId: id, terminalId });
  await ws.until((m) => m.type === "exit" && m.terminalId === terminalId);
  await new Promise((r) => setTimeout(r, 2500));
  ws.send({ channel: "terminal", type: "input", sessionId: id, terminalId: second, data: "pgrep -c sleep; pgrep -fc 'sleep 98[7]'; echo OK-$((3+3))\n" });
  const text = () => ws.inbox.filter((m) => m.terminalId === second).map((m) => m.data ?? "").join("");
  await ws.until(() => text().includes("OK-6"));
  assert.match(text(), /\n0\r?\nOK-6|\n0\r?\n.*OK-6/s, "al cerrar la terminal muere su grupo de procesos");
});

test("LSP: diagnósticos de TypeScript", async () => {
  ws.send({ channel: "lsp", type: "open", reqId: 9, sessionId: id, languageId: "typescript" });
  const { lspId } = await ws.until((m) => m.reqId === 9);
  assert.ok(lspId);
  const rpc = (msg) => ws.send({ channel: "lsp", type: "message", sessionId: id, lspId, message: JSON.stringify({ jsonrpc: "2.0", ...msg }) });
  const parsed = (m) => (m.channel === "lsp" && m.type === "message" ? JSON.parse(m.message) : {});
  rpc({ id: 1, method: "initialize", params: { processId: null, rootUri: "file:///workspace", capabilities: { textDocument: { publishDiagnostics: {} } } } });
  await ws.until((m) => parsed(m).id === 1 && parsed(m).result);
  rpc({ method: "initialized", params: {} });
  rpc({ method: "textDocument/didOpen", params: { textDocument: { uri: "file:///workspace/x.ts", languageId: "typescript", version: 1, text: "const n: number = 'x';\n" } } });
  const d = await ws.until((m) => parsed(m).method === "textDocument/publishDiagnostics" && parsed(m).params.diagnostics.length, 30_000);
  assert.match(d.message, /not assignable/);
  ws.send({ channel: "lsp", type: "open", reqId: 10, sessionId: id, languageId: "haskell" });
  assert.equal((await ws.until((m) => m.reqId === 10)).error, "lsp_unavailable");
});
