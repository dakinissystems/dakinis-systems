import { randomUUID } from "node:crypto";
import { StringDecoder } from "node:string_decoder";
import { HttpError } from "../lib/http.js";

const HISTORY_CHARS = 200_000;

/** Terminales que siguen vivas aunque el cliente se desconecte; al volver reciben el historial. */
export function createTerminalManager({ runtime, maxTerminals, onQuiet }) {
  /** @type {Map<string, any>} */
  const terminals = new Map();
  const ofSession = (id) => [...terminals.values()].filter((t) => t.sessionId === id);
  const starting = new Map();

  function size(cols, rows) {
    const ok = (n) => Number.isInteger(n) && n >= 2 && n <= 500;
    if (!ok(cols) || !ok(rows)) throw new HttpError(400, "bad_request", "tamaño de terminal no válido");
  }

  function finish(term) {
    if (!terminals.delete(term.id)) return;
    clearTimeout(term.quietTimer);
    for (const l of term.listeners) l({ type: "exit" });
    term.listeners.clear();
  }

  const get = (sessionId, id) => {
    const term = terminals.get(id);
    if (!term || term.sessionId !== sessionId) throw new HttpError(404, "not_found", "terminal cerrada");
    return term;
  };

  return {
    list: (sessionId) => ofSession(sessionId).map(({ id, title, createdAt }) => ({ id, title, createdAt })),

    async open(session, { cols = 80, rows = 24 } = {}) {
      size(cols, rows);
      const busy = starting.get(session.id) ?? 0;
      if (ofSession(session.id).length + busy >= maxTerminals) {
        throw new HttpError(409, "terminal_limit", `Máximo ${maxTerminals} terminales por workspace`);
      }
      starting.set(session.id, busy + 1);
      try {
        const id = randomUUID();
        const proc = await runtime.spawn(session, {
          id, tty: true, env: ["TERM=xterm-256color"],
          cmd: ["sh", "-c", "command -v bash >/dev/null && exec bash -l; exec sh -l"],
        });
        const term = {
          id, sessionId: session.id, proc, history: "", listeners: new Set(), quietTimer: null,
          title: `term-${ofSession(session.id).length + 1}`, createdAt: new Date().toISOString(),
        };
        terminals.set(id, term);
        const decoder = new StringDecoder("utf8");
        proc.socket.on("data", (chunk) => {
          const data = decoder.write(chunk);
          term.history = (term.history + data).slice(-HISTORY_CHARS);
          for (const l of term.listeners) l({ type: "output", data });
          clearTimeout(term.quietTimer);
          term.quietTimer = setTimeout(() => onQuiet(session.id), 800);
        });
        proc.socket.on("error", () => {});
        proc.socket.on("end", () => proc.socket.end());
        proc.socket.on("close", () => finish(term));
        await proc.resize(cols, rows).catch(() => {});
        return { id, title: term.title };
      } finally {
        const left = starting.get(session.id) - 1;
        if (left) starting.set(session.id, left);
        else starting.delete(session.id);
      }
    },

    /** @returns {{ history: string, detach: () => void }} */
    attach(sessionId, id, listener) {
      const term = get(sessionId, id);
      term.listeners.add(listener);
      return { history: term.history, detach: () => term.listeners.delete(listener) };
    },

    input(sessionId, id, data) {
      if (typeof data !== "string") throw new HttpError(400, "bad_request", "data requerido");
      get(sessionId, id).proc.socket.write(data);
    },

    async resize(sessionId, id, cols, rows) {
      size(cols, rows);
      await get(sessionId, id).proc.resize(cols, rows).catch(() => {});
    },

    async close(sessionId, id) {
      const term = get(sessionId, id);
      finish(term);
      await term.proc.kill();
    },

    async closeSession(sessionId) {
      await Promise.all(ofSession(sessionId).map((t) => (finish(t), t.proc.kill())));
    },
  };
}
