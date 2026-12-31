/** Requiere Docker y la imagen python-3.13. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { connect, startApp } from "../helpers.js";

test("LSP: diagnósticos y tipos de Python (pyright)", async () => {
  const app = await startApp();
  const { id } = (await app.api("POST", "/v1/sessions", { name: "py", runtimeId: "python-3.13" })).body;
  try {
    await app.api("POST", `/v1/sessions/${id}/files/ops`, { ops: [{ op: "write", path: "util.py", content: "def doble(n: int) -> int:\n    return n * 2\n" }] });
    const ws = await connect(app.port);
    ws.send({ channel: "lsp", type: "open", reqId: 1, sessionId: id, languageId: "python" });
    const { lspId } = await ws.until((m) => m.reqId === 1);
    const rpc = (msg) => ws.send({ channel: "lsp", type: "message", sessionId: id, lspId, message: JSON.stringify({ jsonrpc: "2.0", ...msg }) });
    const parsed = (m) => (m.channel === "lsp" && m.type === "message" ? JSON.parse(m.message) : {});
    rpc({ id: 1, method: "initialize", params: { processId: null, rootUri: "file:///workspace", capabilities: {}, workspaceFolders: [{ uri: "file:///workspace", name: "w" }] } });
    await ws.until((m) => parsed(m).id === 1 && parsed(m).result);
    rpc({ method: "initialized", params: {} });
    const uri = "file:///workspace/main.py";
    rpc({ method: "textDocument/didOpen", params: { textDocument: { uri, languageId: "python", version: 1, text: "from util import doble\ndoble('x')\n" } } });
    const d = await ws.until((m) => parsed(m).params?.uri === uri && parsed(m).params.diagnostics?.length, 30_000);
    assert.match(d.message, /reportArgumentType/);
    ws.ws.close();
  } finally {
    await app.api("DELETE", `/v1/sessions/${id}?purge=true`);
    await app.cleanup();
  }
});
