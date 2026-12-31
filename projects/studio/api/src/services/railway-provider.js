import { PassThrough, Writable } from "node:stream";
import { Sandbox, SandboxNotFoundError } from "railway";
import { HttpError } from "../lib/http.js";
import { agentCommand } from "./agent-client.js";
import { workspaceLost } from "./sandbox-runtime.js";

const GONE = ["DESTROYED", "DESTROYING", "FAILED"];

/** Plantilla del runtime: Railway la construye una vez y la reutiliza mientras no cambien los pasos. */
export function runtimeTemplate(runtime) {
  if (!runtime?.sandboxSetup) return null;
  return [...runtime.sandboxSetup, "mkdir -p /workspace"].reduce((t, step) => t.run(step), Sandbox.template());
}

export const railwayAuth = (token) => {
  if (!token) throw new Error("STUDIO_RAILWAY_TOKEN es obligatorio con STUDIO_RUNTIME_BACKEND=railway");
  return { token, authType: "project-token" };
};

/** Sandboxes de Railway. El token es de proyecto: solo alcanza su propio entorno. */
export function createRailwayProvider({ config, runtimes }) {
  const auth = railwayAuth(config.railway.token);

  async function connect(id) {
    let sandbox;
    try {
      sandbox = await Sandbox.connect(id, auth);
    } catch (err) {
      if (!(err instanceof SandboxNotFoundError)) throw err;
    }
    // Nunca se sustituye por uno vacío: ocultaría que los archivos se han perdido.
    if (!sandbox || GONE.includes(sandbox.status)) {
      throw workspaceLost();
    }
    return sandbox;
  }

  return {
    async create(session) {
      const template = runtimeTemplate(runtimes.get(session.runtimeId));
      if (!template) {
        throw new HttpError(503, "runtime_unavailable", `El runtime ${session.runtimeId} no está disponible en este servidor`);
      }
      const sandbox = await Sandbox.create(template, {
        ...auth,
        resources: { cpu: config.cpus, memoryGB: config.memoryBytes / 1024 ** 3 },
        networkIsolation: "ISOLATED",
        sleepAfterIdleMinutes: config.railway.sleepAfterIdleMinutes,
        destroyAfterIdleMinutes: config.railway.destroyAfterIdleMinutes,
      });
      return sandbox.id;
    },

    /** Máquina mínima de un solo uso. Si el API muere a medias, Railway la destruye sola. */
    async createOnce() {
      const sandbox = await Sandbox.create({
        ...auth, resources: { cpu: 1, memoryGB: 1 }, networkIsolation: "ISOLATED", destroyAfterIdleMinutes: 5,
      });
      return { id: sandbox.id, env: {} };
    },

    async open(id) {
      const sandbox = await connect(id);
      const output = new PassThrough();
      // Efímero: si se corta la conexión, Railway también limpia los procesos.
      const handle = sandbox.exec(agentCommand(), {
        stdin: true, ephemeral: true, captureOutput: false,
        onStdout: (chunk) => output.write(chunk),
        onStderr: (chunk) => console.error("[studio-api] agente:", chunk.trim().slice(-500)),
      });
      handle.then(() => output.end(), (err) => output.destroy(err));
      const input = new Writable({
        write: (chunk, _enc, done) => void handle.stdin.write(chunk).then(() => done(), done),
        final: (done) => void handle.stdin.end().then(() => done(), done),
      });
      return { input, output };
    },

    async destroy(id) {
      try {
        await (await Sandbox.connect(id, auth)).destroy();
      } catch (err) {
        if (!(err instanceof SandboxNotFoundError)) throw err;
      }
    },

    async exists(id) {
      try {
        return !GONE.includes((await Sandbox.connect(id, auth)).status);
      } catch (err) {
        if (err instanceof SandboxNotFoundError) return false;
        throw err;
      }
    },

    status: async (id) => (await Sandbox.connect(id, auth)).status.toLowerCase(),
  };
}
