import { HttpError } from "../lib/http.js";
import { splitPath } from "../lib/workspace-fs.js";
import { createAgentClient } from "./agent-client.js";

const STATUS = { invalid_path: 400, not_found: 404, not_a_directory: 409, not_a_file: 409, file_too_large: 413 };
const ENV = { HOME: "/root", LANG: "C.UTF-8" };
const envObject = (list = []) => Object.fromEntries(list.map((v) => [v.slice(0, v.indexOf("=")), v.slice(v.indexOf("=") + 1)]));

/**
 * Runtime sobre sandboxes remotos: una máquina por sesión y, mientras se usa, un agente conectado.
 * El proveedor sabe crear, abrir, consultar y destruir sandboxes.
 */
export function createSandboxRuntime({ config, provider, saveSandbox }) {
  /** @type {Map<string, { promise: Promise<any>, client: any, usedAt: number }>} */
  const links = new Map();
  const { idleMs } = config.railway;

  const unavailable = (err) => {
    if (err instanceof HttpError) return err;
    console.error("[studio-api] sandbox:", err.message);
    return new HttpError(503, "runtime_unavailable", "El workspace remoto no está disponible; inténtalo de nuevo");
  };

  async function connect(session, link) {
    if (!session.sandboxId) {
      const id = await provider.create(session);
      try {
        saveSandbox(session.id, id);
      } catch (err) {
        await provider.destroy(id); // la sesión se borró mientras tanto
        throw err;
      }
    }
    if (links.get(session.id) !== link) throw new HttpError(409, "session_detached", "El workspace se cerró");
    const client = createAgentClient(await provider.open(session.sandboxId));
    link.client = client;
    client.onClose(() => {
      if (links.get(session.id) === link) links.delete(session.id);
    });
    if (links.get(session.id) !== link) client.close();
    await client.ready;
    return client;
  }

  /** Agente de la sesión; las llamadas simultáneas comparten la conexión. */
  async function agent(session) {
    if (session.detachedAt) throw new HttpError(409, "session_detached", "Reactiva el workspace antes de usarlo");
    let link = links.get(session.id);
    if (!link) {
      link = { client: null, usedAt: 0, promise: null };
      links.set(session.id, link);
      link.promise = connect(session, link).catch((err) => {
        if (links.get(session.id) === link) links.delete(session.id);
        throw err;
      });
    }
    link.usedAt = Date.now();
    return link.promise;
  }

  function disconnect(sessionId) {
    const link = links.get(sessionId);
    links.delete(sessionId);
    link?.client?.close();
    return link?.promise.catch(() => {});
  }

  const reaper = setInterval(() => {
    for (const [id, link] of links) {
      if (link.client && Date.now() - link.usedAt > idleMs) disconnect(id);
    }
  }, Math.min(idleMs / 4, 60_000));
  reaper.unref();

  async function call(session, work) {
    try {
      return await work(await agent(session));
    } catch (err) {
      const status = STATUS[err.agentCode];
      throw status ? new HttpError(status, err.agentCode, err.message) : unavailable(err);
    }
  }
  const fs = (session, action, args) => call(session, (client) => client.fs(action, args));

  function toTree(nodes, parts, languageOf) {
    return nodes
      .sort((a, b) => Number(b.length > 1) - Number(a.length > 1) || a[0].localeCompare(b[0]))
      .map(([name, children, ...rest]) => {
        const at = [...parts, name];
        const path = at.join("/");
        if (children === undefined && !rest.length) return { name, path, type: "file", languageId: languageOf(path) };
        if (children === null) return { name, path, type: "folder", lazy: true, children: [] };
        return { name, path, type: "folder", children: toTree(children, at, languageOf) };
      });
  }

  return {
    exec: (session, { cmd, env, timeoutMs, maxBytes }) =>
      call(session, (client) =>
        client.exec({ cmd, env: { ...ENV, ...envObject(env) }, cwd: "/workspace", timeoutMs, maxBytes })),

    async spawn(session, { id, cmd, tty, env }) {
      const proc = await call(session, (client) =>
        client.spawn({ id, cmd, tty, env: { ...ENV, ...envObject(env) }, cwd: "/workspace" }));
      const link = links.get(session.id);
      const write = proc.socket.write.bind(proc.socket);
      // Solo cuenta lo que hace el usuario: un proceso que escribe sin parar no mantiene la máquina encendida.
      proc.socket.write = (...args) => {
        if (link) link.usedAt = Date.now();
        return write(...args);
      };
      return proc;
    },

    /** Sin `purge` la máquina se conserva y se duerme sola; con `purge` se destruye con su disco. */
    async remove(session, { purge = false } = {}) {
      await disconnect(session.id);
      if (!purge || !session.sandboxId) return;
      try {
        await provider.destroy(session.sandboxId);
      } catch (err) {
        throw unavailable(err);
      }
    },

    /** Consulta el estado sin despertar la máquina. */
    async status(session) {
      if (!session.sandboxId) return { available: true, status: "not_created" };
      try {
        return { available: true, status: await provider.status(session.sandboxId) };
      } catch {
        return { available: false, status: "unavailable" };
      }
    },

    close() {
      clearInterval(reaper);
      for (const id of [...links.keys()]) disconnect(id);
    },

    files: {
      async read(session, path) {
        const data = await fs(session, "read", { path: splitPath(path) });
        return data === null ? null : Buffer.from(data, "base64");
      },
      type: (session, path) => fs(session, "type", { path: splitPath(path) }),
      mkdir: (session, path) => fs(session, "mkdir", { path: splitPath(path) }),
      remove: (session, path) => fs(session, "remove", { path: splitPath(path) }),
      move: (session, from, to) => fs(session, "move", { path: splitPath(from), to: splitPath(to) }),
      write: (session, writes) =>
        fs(session, "write", {
          writes: writes.map((w) => ({ path: splitPath(w.path), d: w.data.toString("base64"), expect: w.expect })),
        }),
      async tree(session, path, languageOf) {
        const start = splitPath(path || "/", { allowRoot: true });
        const { nodes, truncated } = await fs(session, "tree", { path: start });
        return {
          root: {
            name: start.at(-1) ?? "workspace", path: start.join("/") || "/", type: "folder",
            children: toTree(nodes, start, languageOf),
          },
          truncated,
        };
      },
    },
  };
}
