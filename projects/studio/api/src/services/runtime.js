import { join } from "node:path";
import { HttpError } from "../lib/http.js";

/**
 * Señala a todos los procesos de la sesión (setsid) del exec, incluidos los que el shell dejó
 * en segundo plano en otros grupos. Solo usa sh, sed y /proc: vale para cualquier imagen.
 */
const KILL_SESSION = `
p=$(cat "$0") || exit 0
signal() {
  for f in /proc/[0-9]*/stat; do
    pid=\${f#/proc/}; pid=\${pid%/stat}
    set -- "$1" $(sed 's/.*) //' "$f" 2>/dev/null)
    [ "$5" = "$p" ] && kill "-$1" "$pid" 2>/dev/null
  done
}
signal HUP; signal TERM; sleep 1; signal KILL
rm -f "$0"`;

/** Un contenedor aislado por sesión; el código del usuario nunca se ejecuta en el host. */
export function createRuntimeManager({ config, runtimes, docker }) {
  const pending = new Map();
  let networkReady = null;
  const nameOf = (id) => `dakinis-studio-${id}`;
  const user = process.getuid ? `${process.getuid() || 1000}:${process.getgid() || 1000}` : "1000:1000";

  const unavailable = (err) =>
    err instanceof HttpError
      ? err
      : new HttpError(503, "runtime_unavailable", `Docker no está disponible: ${err.message}`);

  function ensureNetwork() {
    networkReady ??= docker
      .request("GET", `/networks/${config.network}`)
      .catch((err) => {
        if (err.dockerStatus !== 404) throw err;
        return docker.request("POST", "/networks/create", {
          Name: config.network,
          Driver: "bridge",
          // Los workspaces salen a internet pero no se ven entre ellos.
          Options: { "com.docker.network.bridge.enable_icc": "false" },
        });
      })
      .catch((err) => {
        networkReady = null;
        throw err;
      });
    return networkReady;
  }

  async function start(session) {
    const image = runtimes.get(session.runtimeId)?.image;
    if (!image) {
      throw new HttpError(503, "runtime_unavailable", `El runtime ${session.runtimeId} no define imagen`);
    }
    const name = nameOf(session.id);
    let info = null;
    try {
      info = await docker.request("GET", `/containers/${name}/json`);
    } catch (err) {
      if (err.dockerStatus !== 404) throw err;
    }
    if (info?.State.Running) return name;
    if (!info) {
      await ensureNetwork();
      const base = join(config.hostDataDir, "sessions", session.id);
      try {
        await docker.request("POST", `/containers/create?name=${name}`, {
          Image: image,
          User: user,
          Entrypoint: ["sleep", "infinity"],
          Cmd: [],
          WorkingDir: "/workspace",
          Env: ["HOME=/home/studio", "TERM=xterm-256color", "LANG=C.UTF-8"],
          Labels: { "com.dakinissystems.studio.session": session.id },
          HostConfig: {
            Mounts: [
              { Type: "bind", Source: join(base, "workspace"), Target: "/workspace" },
              { Type: "bind", Source: join(base, "home"), Target: "/home/studio" },
            ],
            NetworkMode: config.network,
            Init: true,
            Memory: config.memoryBytes,
            MemorySwap: config.memoryBytes,
            NanoCpus: config.cpus * 1e9,
            PidsLimit: 512,
            CapDrop: ["ALL"],
            SecurityOpt: ["no-new-privileges"],
            RestartPolicy: { Name: "unless-stopped" },
          },
        });
      } catch (err) {
        if (err.dockerStatus === 404) {
          throw new HttpError(
            503, "runtime_image_missing",
            `Falta la imagen ${image}. En el servidor: npm run runtimes -- ${session.runtimeId}`,
          );
        }
        throw err;
      }
    }
    await docker.request("POST", `/containers/${name}/start`);
    return name;
  }

  return {
    /** Crea o arranca el contenedor; las llamadas simultáneas comparten el arranque. */
    async ensure(session) {
      if (session.detachedAt) throw new HttpError(409, "session_detached", "Reactiva el workspace antes de usarlo");
      if (!pending.has(session.id)) {
        pending.set(session.id, start(session).finally(() => pending.delete(session.id)));
      }
      try {
        return await pending.get(session.id);
      } catch (err) {
        throw unavailable(err);
      }
    },

    async exec(session, options) {
      const name = await this.ensure(session);
      try {
        return await docker.exec(name, options);
      } catch (err) {
        throw unavailable(err);
      }
    },

    /** Proceso interactivo que se puede matar con `kill` aunque Docker no ofrezca "exec kill". */
    async spawn(session, { id, cmd, tty, env }) {
      const name = await this.ensure(session);
      const pidFile = `/tmp/studio-${id}.pid`;
      const { execId, socket } = await docker.execStream(name, {
        cmd: ["sh", "-c", 'echo $$ > "$0"; exec "$@"', pidFile, ...cmd], tty, env,
      }).catch((err) => {
        throw unavailable(err);
      });
      return {
        socket,
        resize: (cols, rows) => docker.resizeExec(execId, cols, rows),
        async kill() {
          await docker
            .exec(name, {
              cmd: ["sh", "-c", KILL_SESSION, pidFile],
              timeoutMs: 5000,
            })
            .catch(() => {});
          socket.destroy();
        },
      };
    },

    /** Elimina el contenedor. Si nunca se creó, no hace falta Docker. */
    async remove(sessionId) {
      await pending.get(sessionId)?.catch(() => {});
      try {
        await docker.request("DELETE", `/containers/${nameOf(sessionId)}?force=true`);
      } catch (err) {
        const noDaemon = ["ENOENT", "ECONNREFUSED"].includes(err.code);
        if (err.dockerStatus !== 404 && !noDaemon) throw unavailable(err);
      }
    },

    async status(session) {
      try {
        const info = await docker.request("GET", `/containers/${nameOf(session.id)}/json`);
        return { available: true, status: info.State.Status, startedAt: info.State.StartedAt };
      } catch (err) {
        if (err.dockerStatus === 404) return { available: true, status: "not_created" };
        return { available: false, status: "unavailable" };
      }
    },
  };
}
