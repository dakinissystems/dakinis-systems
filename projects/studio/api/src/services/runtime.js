import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { HttpError } from "../lib/http.js";
import { createDemuxer } from "./docker.js";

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

  function containerSpec({ image, network, mounts, env, restart }) {
    return {
      Image: image,
      User: user,
      Entrypoint: ["sleep", "infinity"],
      Cmd: [],
      WorkingDir: "/workspace",
      Env: env,
      HostConfig: {
        Mounts: mounts,
        NetworkMode: network,
        Init: true,
        ReadonlyRootfs: true,
        Tmpfs: { "/tmp": "rw,exec,nosuid,nodev,size=512m,mode=1777" },
        Memory: config.memoryBytes,
        MemorySwap: config.memoryBytes,
        NanoCpus: config.cpus * 1e9,
        PidsLimit: 512,
        CapDrop: ["ALL"],
        SecurityOpt: ["no-new-privileges"],
        ...(config.ociRuntime ? { Runtime: config.ociRuntime } : {}),
        ...(restart ? { RestartPolicy: { Name: restart } } : {}),
      },
    };
  }

  async function create(name, spec, runtimeId) {
    if (spec.HostConfig.NetworkMode === config.network) await ensureNetwork();
    try {
      await docker.request("POST", `/containers/create?name=${name}`, spec);
    } catch (err) {
      if (err.dockerStatus !== 404) throw err;
      throw new HttpError(
        503, "runtime_image_missing",
        `Falta la imagen ${spec.Image}. En el servidor: npm run runtimes -- ${runtimeId}`,
      );
    }
  }

  async function start(session) {
    const image = runtimes.get(session.runtimeId)?.image;
    if (!image) {
      throw new HttpError(503, "runtime_unavailable", `El runtime ${session.runtimeId} no define imagen`);
    }
    const name = nameOf(session.id);
    const base = join(config.hostDataDir, "sessions", session.id);
    const spec = containerSpec({
      image,
      network: config.egress === "open" ? config.network : "none",
      mounts: [
        { Type: "bind", Source: join(base, "workspace"), Target: "/workspace" },
        { Type: "bind", Source: join(base, "home"), Target: "/home/studio" },
      ],
      env: [
        "HOME=/home/studio", "TERM=xterm-256color", "LANG=C.UTF-8",
        // En Docker Desktop el montaje pertenece a otro usuario y git lo rechazaría.
        "GIT_CONFIG_COUNT=1", "GIT_CONFIG_KEY_0=safe.directory", "GIT_CONFIG_VALUE_0=/workspace",
      ],
      restart: "unless-stopped",
    });
    // Un contenedor creado con otra configuración conservaría permisos antiguos: se recrea.
    const hash = createHash("sha256").update(JSON.stringify(spec)).digest("hex").slice(0, 16);
    spec.Labels = { "com.dakinissystems.studio.session": session.id, "com.dakinissystems.studio.spec": hash };
    let info = null;
    try {
      info = await docker.request("GET", `/containers/${name}/json`);
    } catch (err) {
      if (err.dockerStatus !== 404) throw err;
    }
    if (info && info.Config.Labels?.["com.dakinissystems.studio.spec"] !== hash) {
      await docker.request("DELETE", `/containers/${name}?force=true`);
      info = null;
    }
    if (info?.State.Running) return name;
    if (!info) await create(name, spec, session.runtimeId);
    await docker.request("POST", `/containers/${name}/start`);
    return name;
  }

  return {
    /** El workspace y los contenedores de un solo uso montan la misma carpeta. */
    sharedDisk: true,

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
        onOutput: (listener) => socket.on("data", tty ? (chunk) => listener("stdout", chunk) : createDemuxer(listener)),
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

    /** Elimina el contenedor; los archivos están en el host. Si nunca se creó, no hace falta Docker. */
    async remove({ id: sessionId }) {
      await pending.get(sessionId)?.catch(() => {});
      try {
        await docker.request("DELETE", `/containers/${nameOf(sessionId)}?force=true`);
      } catch (err) {
        const noDaemon = ["ENOENT", "ECONNREFUSED"].includes(err.code);
        if (err.dockerStatus !== 404 && !noDaemon) throw unavailable(err);
      }
    },

    /**
     * Contenedor de un solo uso para manejar credenciales: monta el workspace, pero no comparte
     * procesos con él, así que el código del usuario no puede leer el entorno.
     */
    async isolated(session, options) {
      const image = runtimes.get(session.runtimeId)?.image;
      if (!image) throw new HttpError(503, "runtime_unavailable", "El runtime no define imagen");
      const name = `dakinis-studio-once-${randomUUID()}`;
      const mounts = [
        { Type: "bind", Source: join(config.hostDataDir, "sessions", session.id, "workspace"), Target: "/workspace" },
      ];
      const env = ["HOME=/tmp", "LANG=C.UTF-8"];
      if (config.gitCaFile) {
        mounts.push({ Type: "bind", Source: config.gitCaFile, Target: "/etc/studio-ca.pem", ReadOnly: true });
        env.push("GIT_SSL_CAINFO=/etc/studio-ca.pem");
      }
      // Necesita red aunque el workspace no la tenga: solo ejecuta git contra una URL validada.
      const spec = containerSpec({ image, network: config.network, mounts, env });
      spec.WorkingDir = "/tmp";
      // Si el API muere a medias, el contenedor termina y se borra solo.
      spec.Entrypoint = ["sleep", String(Math.ceil((options.timeoutMs ?? 60_000) / 1000) + 60)];
      spec.HostConfig.AutoRemove = true;
      spec.Labels = { "com.dakinissystems.studio.once": session.id };
      try {
        await create(name, spec, session.runtimeId);
        await docker.request("POST", `/containers/${name}/start`);
        return await docker.exec(name, options);
      } catch (err) {
        throw unavailable(err);
      } finally {
        await docker.request("DELETE", `/containers/${name}?force=true`).catch(() => {});
      }
    },

    close() {},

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
