import { WebSocketServer } from "ws";
import { requireRole } from "./lib/auth.js";
import { HttpError } from "./lib/http.js";

const AUTH_TIMEOUT_MS = 10_000;
const PING_MS = 30_000;
const MAX_BUFFERED = 8 * 1024 * 1024;

/**
 * WebSocket multiplexado en /studio/ws. Protocolo (JSON):
 *   → { type: "auth", token }                      ← { type: "ready" }
 *   → { channel, type, reqId?, sessionId, ... }     ← { channel, type, reqId?, ... }
 * Canales: terminal (open|attach|input|resize|close), lsp (open|message|close), file:ops (subscribe).
 * Reenviar "auth" con un token nuevo prolonga la conexión.
 */
export function attachWebSocket(server, { config, authenticate, store, terminals, lsp, events }) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * 1024 * 1024 });

  server.on("upgrade", (req, socket, head) => {
    const path = (req.url || "").split("?")[0];
    const { origin } = req.headers;
    if (!["/studio/ws", "/ws"].includes(path) || (origin && !config.corsOrigins.includes(origin))) {
      socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => connect(ws));
  });

  const pinger = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.isAlive) ws.terminate();
      ws.isAlive = false;
      ws.ping();
    }
  }, PING_MS);
  pinger.unref();

  function connect(ws) {
    let user = null;
    let expiry = setTimeout(() => ws.close(4401, "auth timeout"), AUTH_TIMEOUT_MS);
    const attached = new Map(); // terminalId -> detach
    const servers = new Map(); // lspId -> conexión
    const watched = new Set();
    let nextLsp = 1;
    ws.isAlive = true;

    const send = (message) => {
      if (ws.readyState !== ws.OPEN) return;
      // Un cliente que no lee no debe acumular memoria: al reconectar recupera el historial.
      if (ws.bufferedAmount > MAX_BUFFERED) ws.terminate();
      else ws.send(JSON.stringify(message));
    };
    const onFiles = (event) => {
      if (watched.has(event.sessionId)) send({ channel: "file:ops", type: "changed", ...event });
    };
    events.on("files", onFiles);

    async function auth(token) {
      const next = await authenticate(token);
      if (user && next.id !== user.id) throw new HttpError(401, "unauthorized");
      user = next;
      clearTimeout(expiry);
      if (user.exp) {
        const ms = Math.min(user.exp * 1000 - Date.now(), 2 ** 31 - 1);
        expiry = setTimeout(() => ws.close(4401, "token expired"), ms);
      }
      send({ type: "ready" });
    }

    function attach(sessionId, id, reqId, title) {
      attached.get(id)?.();
      const { history, detach } = terminals.attach(sessionId, id, (event) => {
        if (event.type === "exit") attached.delete(id);
        send({ channel: "terminal", terminalId: id, ...event });
      });
      attached.set(id, detach);
      send({ channel: "terminal", type: "opened", reqId, terminalId: id, title, history });
    }

    const handlers = {
      async "terminal:open"(m, session) {
        const { id, title } = await terminals.open(session, { cols: m.cols, rows: m.rows });
        store.touch(session);
        if (ws.readyState === ws.OPEN) attach(session.id, id, m.reqId, title);
      },
      "terminal:attach": (m, session) => attach(session.id, m.terminalId, m.reqId),
      "terminal:input": (m, session) => terminals.input(session.id, m.terminalId, m.data),
      "terminal:resize": (m, session) => terminals.resize(session.id, m.terminalId, m.cols, m.rows),
      "terminal:close": (m, session) => terminals.close(session.id, m.terminalId),
      async "lsp:open"(m, session) {
        if (servers.size >= 4) throw new HttpError(409, "lsp_limit", "Demasiados servidores LSP abiertos");
        const lspId = String(nextLsp++);
        servers.set(lspId, null); // reserva el hueco mientras arranca
        try {
          const conn = await lsp.open(session, m.languageId, {
            onMessage: (message) => send({ channel: "lsp", type: "message", lspId, message }),
            onExit: (error) => {
              servers.delete(lspId);
              send({ channel: "lsp", type: "exit", lspId, error });
            },
          });
          if (ws.readyState !== ws.OPEN) return void conn.close();
          servers.set(lspId, conn);
        } catch (err) {
          servers.delete(lspId);
          throw err;
        }
        send({ channel: "lsp", type: "opened", reqId: m.reqId, lspId });
      },
      "lsp:message": (m) => servers.get(m.lspId)?.send(m.message),
      "lsp:close": (m) => servers.get(m.lspId)?.close(),
      "file:ops:subscribe"(m, session) {
        watched.add(session.id);
        send({ channel: "file:ops", type: "subscribed", reqId: m.reqId, sessionId: session.id });
      },
    };

    ws.on("pong", () => (ws.isAlive = true));
    ws.on("error", () => {});
    ws.on("message", async (raw) => {
      let m;
      try {
        m = JSON.parse(raw.toString());
        if (m?.type === "auth" && !m.channel) return await auth(m.token);
        if (!user) throw new HttpError(401, "unauthorized");
        const key = `${m.channel}:${m.type}`;
        if (!Object.hasOwn(handlers, key)) throw new HttpError(400, "bad_request", "mensaje desconocido");
        const session = store.get(user, m.sessionId);
        if (m.channel !== "file:ops") requireRole(user, config.runtime.roles, "el runtime");
        await handlers[key](m, session);
      } catch (err) {
        if (err.status === 401) return ws.close(4401, "unauthorized");
        const payload =
          err instanceof HttpError ? err.payload
          : err instanceof SyntaxError ? { error: "bad_request" }
          : (console.error("[studio-api] ws", err), { error: "internal_error" });
        send({ channel: m?.channel, type: "error", reqId: m?.reqId, terminalId: m?.terminalId, ...payload });
      }
    });
    ws.on("close", () => {
      clearTimeout(expiry);
      events.off("files", onFiles);
      for (const detach of attached.values()) detach();
      for (const conn of servers.values()) conn?.close();
    });
  }

  return {
    close() {
      clearInterval(pinger);
      for (const ws of wss.clients) ws.terminate();
      wss.close();
    },
  };
}
