import { createReadStream, createWriteStream, existsSync, renameSync, rmSync, statSync } from "node:fs";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { HttpError } from "../lib/http.js";
import { splitPath } from "../lib/workspace-fs.js";
import { createAgentClient } from "./agent-client.js";

const STATUS = { invalid_path: 400, not_found: 404, not_a_directory: 409, not_a_file: 409, file_too_large: 413 };
export const workspaceLost = () =>
  new HttpError(410, "workspace_lost", "La máquina de este workspace ya no existe; puedes restaurar la última copia");

/** Se regeneran con una instalación: no van en la copia. */
const NOT_BACKED_UP = ["node_modules", ".venv", "venv", "__pycache__", ".next"];
const ENV = { HOME: "/root", LANG: "C.UTF-8" };
const envObject = (list = []) => Object.fromEntries(list.map((v) => [v.slice(0, v.indexOf("=")), v.slice(v.indexOf("=") + 1)]));

/**
 * Runtime sobre sandboxes remotos: una máquina por sesión y, mientras se usa, un agente conectado.
 * El proveedor sabe crear, abrir, consultar y destruir sandboxes.
 */
export function createSandboxRuntime({ config, provider, saveSandbox, backupFile }) {
  /** @type {Map<string, { session: any, promise: Promise<any>, client: any, usedAt: number, savedAt: number, triedAt: number, saving: Promise<void> | null }>} */
  const links = new Map();
  const restoring = new Set();
  const backupErrors = new Map();
  const { idleMs, backupMs, backupMaxBytes } = config.railway;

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
    await client.ready.catch(async (err) => {
      // El proveedor puede tardar unos segundos en dar por destruida una máquina.
      if (!(await provider.exists(session.sandboxId).catch(() => true))) throw workspaceLost();
      throw err;
    });
    return client;
  }

  /** Agente de la sesión; las llamadas simultáneas comparten la conexión. */
  async function agent(session) {
    if (session.detachedAt) throw new HttpError(409, "session_detached", "Reactiva el workspace antes de usarlo");
    if (restoring.has(session.id)) throw new HttpError(409, "restoring", "El workspace se está restaurando");
    let link = links.get(session.id);
    if (!link) {
      link = { session, client: null, usedAt: 0, savedAt: Date.now(), triedAt: Date.now(), saving: null, promise: null };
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

  /** Corta el flujo si supera el tamaño máximo. */
  const sizeLimit = (what) => {
    let size = 0;
    return new Transform({
      transform(chunk, _enc, done) {
        size += chunk.length;
        done(size > backupMaxBytes ? new HttpError(413, "too_large", `${what} supera el tamaño máximo`) : null, chunk);
      },
    });
  };

  /** Salida de un comando como flujo; `finished` falla si el comando no termina bien. */
  async function stream(client, options, what) {
    const proc = await client.spawn(options);
    let stderr = "";
    proc.stderr.on("data", (d) => (stderr = (stderr + d).slice(-500)));
    const output = proc.socket.pipe(sizeLimit(what));
    output.on("error", () => proc.kill());
    const finished = proc.exit.then((code) => {
      if (code !== 0) throw new HttpError(422, "git_failed", stderr.trim() || `${what}: código ${code}`);
    });
    finished.catch(() => {});
    return { output, finished };
  }

  async function writeBackup(session, client) {
    const file = backupFile(session.id);
    const tmp = `${file}.tmp`;
    const proc = await client.spawn({
      cwd: "/workspace",
      cmd: ["tar", "-czf", "-", ...NOT_BACKED_UP.map((name) => `--exclude=${name}`), "."],
    });
    proc.stderr.resume();
    try {
      await pipeline(proc.socket, sizeLimit("la copia"), createWriteStream(tmp, { mode: 0o600 }));
      const code = await proc.exit;
      // 1: algún archivo cambió mientras se leía; el resto de la copia es válido.
      if (code !== 0 && code !== 1) throw new Error(`tar terminó con código ${code}`);
      renameSync(tmp, file);
    } catch (err) {
      proc.kill();
      rmSync(tmp, { force: true });
      throw err;
    }
  }

  /** Copia fuera de la máquina. Si falla se conserva la anterior y se reintenta en el siguiente turno. */
  function backup(link) {
    link.saving ??= (async () => {
      const startedAt = (link.triedAt = Date.now());
      try {
        await writeBackup(link.session, link.client);
        link.savedAt = startedAt;
        backupErrors.delete(link.session.id);
      } catch (err) {
        backupErrors.set(link.session.id, err.message);
        console.error(`[studio-api] copia de ${link.session.id} fallida: ${err.message}`);
      } finally {
        link.saving = null;
      }
    })();
    return link.saving;
  }

  async function maintain(id, link) {
    if (!link.client || link.saving) return;
    const idle = () => Date.now() - link.usedAt > idleMs;
    if (idle()) {
      await backup(link);
      if (idle() && links.get(id) === link) disconnect(id);
    } else if (link.usedAt > link.savedAt && Date.now() - link.triedAt > backupMs) await backup(link);
  }

  const reaper = setInterval(() => {
    for (const [id, link] of links) maintain(id, link);
  }, Math.min(idleMs / 4, backupMs / 4, 60_000));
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

    /**
     * Ejecuta un comando con credenciales en una máquina aparte y de un solo uso, que el código del
     * usuario nunca ve. `send` y `receive` pasan datos desde y hacia el workspace como flujos.
     */
    isolated: (session, { cmd, env, timeoutMs, send, receive }) =>
      call(session, async (workspace) => {
        const box = await provider.createOnce();
        let client = null;
        try {
          client = createAgentClient(await provider.open(box.id));
          const boxEnv = (list) => ({ HOME: "/tmp", LANG: "C.UTF-8", ...box.env, ...envObject(list) });
          const source = send && (await stream(workspace, { cmd: send, cwd: "/workspace", env: ENV }, "el repositorio"));
          const result = await client.exec({ cmd, env: boxEnv(env), cwd: "/tmp", timeoutMs, input: source?.output });
          await source?.finished;
          if (receive && result.code === 0) {
            const back = await stream(client, { cmd: receive.from, cwd: "/tmp", env: boxEnv(receive.env) }, "el repositorio");
            const stored = await workspace.exec({ cmd: receive.to, cwd: "/workspace", env: ENV, timeoutMs, input: back.output });
            await back.finished;
            if (stored.code !== 0) return stored;
          }
          return result;
        } finally {
          client?.close();
          await provider.destroy(box.id).catch((err) => console.error("[studio-api] sandbox:", err.message));
        }
      }),

    /** Sin `purge` la máquina se conserva y se duerme sola; con `purge` se destruye con su disco. */
    async remove(session, { purge = false } = {}) {
      const link = links.get(session.id);
      if (!purge && link?.client) await backup(link);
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
      const backupAt = statSync(backupFile(session.id), { throwIfNoEntry: false })?.mtime.toISOString() ?? null;
      const backupError = backupErrors.get(session.id) ?? null;
      if (!session.sandboxId) return { available: true, status: "not_created", backupAt, backupError };
      try {
        if (!(await provider.exists(session.sandboxId))) return { available: false, status: "lost", backupAt, backupError };
        return { available: true, status: await provider.status(session.sandboxId), backupAt, backupError };
      } catch {
        return { available: false, status: "unavailable", backupAt, backupError };
      }
    },

    /** Crea una máquina nueva con la última copia. Solo si la anterior ya no existe. */
    async restore(session) {
      const { id } = session;
      if (restoring.has(id)) throw new HttpError(409, "restoring", "El workspace ya se está restaurando");
      restoring.add(id);
      let created = null;
      let client = null;
      try {
        if (!session.sandboxId || (await provider.exists(session.sandboxId))) {
          throw new HttpError(409, "workspace_available", "El workspace sigue disponible; no hace falta restaurarlo");
        }
        if (!existsSync(backupFile(id))) throw new HttpError(404, "backup_not_found", "No hay copia de este workspace");
        disconnect(id);
        created = await provider.create(session);
        client = createAgentClient(await provider.open(created));
        const proc = await client.spawn({ cwd: "/workspace", cmd: ["tar", "-xzf", "-", "--no-same-owner"] });
        let stderr = "";
        proc.stderr.on("data", (d) => (stderr = (stderr + d).slice(-500)));
        proc.socket.resume();
        await Promise.all([
          pipeline(createReadStream(backupFile(id)), proc.socket, { end: true }),
          proc.exit.then((code) => {
            if (code !== 0) throw new Error(`la copia no se pudo extraer: ${stderr}`);
          }),
        ]);
        saveSandbox(id, created);
        created = null;
      } catch (err) {
        throw unavailable(err);
      } finally {
        client?.close();
        restoring.delete(id);
        if (created) await provider.destroy(created).catch((err) => console.error("[studio-api] sandbox:", err.message));
      }
      return this.status(session);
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
