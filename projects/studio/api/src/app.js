import { EventEmitter } from "node:events";
import http from "node:http";
import { loadCatalogJson } from "./config.js";
import { createAuthenticator } from "./lib/auth.js";
import { HttpError, sendJson } from "./lib/http.js";
import { createRoutes, dispatch } from "./routes.js";
import { createAiService } from "./services/ai.js";
import { createDeployService } from "./services/deploy.js";
import { createDocker } from "./services/docker.js";
import { createGitService } from "./services/git.js";
import { createLspGateway } from "./services/lsp.js";
import { createRailwayProvider } from "./services/railway-provider.js";
import { createRuntimeManager } from "./services/runtime.js";
import { createSandboxRuntime } from "./services/sandbox-runtime.js";
import { createSessionStore } from "./services/sessions.js";
import { createTerminalManager } from "./services/terminals.js";
import { attachWebSocket } from "./ws.js";

/**
 * Monta el servicio completo sin escuchar todavía.
 * @param {{ provider?: object }} [overrides] proveedor de sandboxes alternativo para pruebas
 */
export function createApp(config, { provider } = {}) {
  const catalogs = {
    runtimes: loadCatalogJson(config, "runtimes.json"),
    lsp: loadCatalogJson(config, "lsp-servers.json"),
  };
  const runtimes = new Map(catalogs.runtimes.runtimes.map((r) => [r.id, r]));
  const events = new EventEmitter().setMaxListeners(0);
  const authenticate = createAuthenticator(config.auth);
  const store = createSessionStore({
    dataDir: config.dataDir, runtimes, maxSessionsPerUser: config.maxSessionsPerUser,
  });
  let runtime;
  if (config.runtime.backend === "railway") {
    runtime = createSandboxRuntime({
      config: config.runtime,
      provider: provider ?? createRailwayProvider({ config: config.runtime, runtimes }),
      saveSandbox: store.setSandbox,
      backupFile: store.backupFile,
    });
    store.useFiles(runtime.files);
  } else {
    runtime = createRuntimeManager({
      config: config.runtime, runtimes, docker: createDocker(config.runtime.socketPath),
    });
  }
  const terminals = createTerminalManager({
    runtime,
    maxTerminals: config.runtime.maxTerminals,
    onQuiet: (sessionId) => events.emit("files", { sessionId, origin: "runtime" }),
  });
  const deps = {
    config, catalogs, store, runtime, terminals, events, authenticate,
    git: createGitService({ runtime }),
    lsp: createLspGateway({ runtime, servers: catalogs.lsp.servers }),
    ai: createAiService(config.ai),
    deploy: createDeployService(config.deploy),
  };
  const routes = createRoutes(deps);

  const server = http.createServer(async (req, res) => {
    const { origin } = req.headers;
    res.setHeader("Vary", "Origin");
    if (origin && config.corsOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Max-Age", "600");
    }
    if (req.method === "OPTIONS") return sendJson(res, null, 204);
    try {
      await dispatch(routes, authenticate, req, res);
    } catch (err) {
      if (err instanceof HttpError) return sendJson(res, err.payload, err.status);
      console.error("[studio-api]", err);
      if (!res.headersSent) sendJson(res, { error: "internal_error" }, 500);
    }
  });
  const sockets = attachWebSocket(server, deps);

  return {
    server,
    async close() {
      sockets.close();
      runtime.close();
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
    },
  };
}
