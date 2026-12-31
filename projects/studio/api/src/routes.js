import { hasRole, requireRole } from "./lib/auth.js";
import { HttpError, parseJson, sendJson } from "./lib/http.js";

const UUID = "([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})";

/**
 * Cada ruta recibe ({ req, res, user, id, query }) y devuelve el cuerpo JSON.
 * @returns {{ method: string, pattern: RegExp, public: boolean, handler: Function }[]}
 */
export function createRoutes({ config, catalogs, store, runtime, terminals, git, ai, deploy, events }) {
  const routes = [];
  const add = (method, path, handler, options = {}) =>
    routes.push({
      method, handler, public: false, ...options,
      pattern: new RegExp(`^${path.replace(":uuid", UUID).replace(":id", "([A-Za-z0-9_-]+)")}$`, "i"),
    });

  const integer = (query, name, fallback, max) => {
    const raw = query.get(name);
    if (raw === null) return fallback;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0) throw new HttpError(400, "bad_request", `${name} no válido`);
    return Math.min(n, max);
  };
  const required = (query, name) => {
    const value = query.get(name);
    if (!value) throw new HttpError(400, "bad_request", `${name} requerido`);
    return value;
  };

  add("GET", "/v1/health", () => ({
    ok: true, service: config.service, version: config.version, languageAgnostic: true,
  }), { public: true });
  add("GET", "/v1/catalog/runtimes", () => catalogs.runtimes, { public: true });
  add("GET", "/v1/catalog/lsp", () => catalogs.lsp, { public: true });

  add("GET", "/v1/me", ({ user }) => ({
    id: user.id, email: user.email, role: user.role,
    features: {
      runtime: hasRole(user, config.runtime.roles),
      ai: ai.configured,
      deploy: deploy.configured && hasRole(user, config.deploy.roles),
    },
  }));

  add("GET", "/v1/sessions", ({ user, query }) =>
    store.list(user, {
      limit: integer(query, "limit", 20, 100),
      offset: integer(query, "offset", 0, Number.MAX_SAFE_INTEGER),
      detached: query.get("detached") === "true",
    }));
  add("POST", "/v1/sessions", async ({ req, res, user }) => {
    const session = store.create(user, await parseJson(req));
    res.statusCode = 201;
    return session;
  });

  const S = "/v1/sessions/:uuid";
  add("GET", S, ({ user, id }) => store.view(user, id));
  add("DELETE", S, async ({ user, id, query }) => {
    const purge = query.get("purge") === "true";
    // Desvincular primero impide que otra petición recree el contenedor durante el borrado.
    await store.remove(user, id, { purge: false });
    const target = store.get(user, id);
    try {
      await terminals.closeSession(id);
      await runtime.remove(target, { purge });
    } catch (err) {
      store.switchTo(user, id);
      throw err;
    }
    if (purge) await store.remove(user, id, { purge });
    return null;
  });
  add("GET", `${S}/state`, ({ user, id }) => store.getState(user, id));
  add("PUT", `${S}/state`, async ({ req, user, id }) => store.putState(user, id, await parseJson(req)));
  add("POST", `${S}/switch`, ({ user, id }) => store.switchTo(user, id));

  // Con sandboxes remotos, leer un archivo enciende una máquina: exige el mismo permiso.
  const files = (user) => {
    if (config.runtime.backend === "railway") requireRole(user, config.runtime.roles, "el runtime");
    return store;
  };
  add("GET", `${S}/files/tree`, ({ user, id, query }) => files(user).tree(user, id, query.get("path")));
  add("GET", `${S}/files/read`, ({ user, id, query }) => files(user).read(user, id, required(query, "path")));
  add("POST", `${S}/files/ops`, async ({ req, user, id }) => {
    const result = await files(user).applyOps(user, id, await parseJson(req));
    events.emit("files", { sessionId: id, origin: "api", revision: result.revision, paths: result.paths });
    return result;
  });

  // A partir de aquí se ejecuta código en contenedores: requiere permiso explícito.
  const session = (user, id) => {
    requireRole(user, config.runtime.roles, "el runtime");
    return store.get(user, id);
  };
  add("GET", `${S}/runtime`, ({ user, id }) => runtime.status(session(user, id)));
  add("POST", `${S}/runtime/restore`, ({ user, id }) => {
    const s = session(user, id);
    if (!runtime.restore) throw new HttpError(501, "not_implemented", "Este servidor guarda los archivos en su propio disco");
    return runtime.restore(s);
  });
  add("GET", `${S}/terminals`, ({ user, id }) => ({ items: terminals.list(session(user, id).id) }));

  const changed = async (id, work) => {
    try {
      return await work;
    } finally {
      events.emit("files", { sessionId: id, origin: "runtime" });
    }
  };
  add("GET", `${S}/git/status`, ({ user, id }) => git.status(session(user, id)));
  add("GET", `${S}/git/diff`, ({ user, id, query }) => git.diff(session(user, id), query.get("path")));
  add("GET", `${S}/git/log`, ({ user, id, query }) => git.log(session(user, id), integer(query, "limit", 20, 100) || 1));
  add("GET", `${S}/git/branches`, ({ user, id }) => git.branches(session(user, id)));
  add("POST", `${S}/git/commit`, async ({ req, user, id }) =>
    git.commit(session(user, id), user, await parseJson(req)));
  add("POST", `${S}/git/push`, async ({ req, user, id }) => git.push(session(user, id), await parseJson(req)));
  for (const action of ["setup", "checkout", "pull"]) {
    add("POST", `${S}/git/${action}`, async ({ req, user, id }) => {
      const s = session(user, id);
      return changed(id, git[action](s, await parseJson(req)));
    });
  }

  add("POST", `${S}/ai/chat`, async ({ req, user, id }) => {
    store.get(user, id);
    const { messages, path } = await parseJson(req);
    const file = path ? await files(user).read(user, id, path) : null;
    return ai.chat(user, { messages, file: file?.encoding === "utf-8" ? file : null });
  });

  add("GET", "/v1/deploy/services", ({ user }) => {
    requireRole(user, config.deploy.roles, "deploy");
    return deploy.list();
  });
  add("POST", "/v1/deploy/services/:id/redeploy", ({ user, id }) => {
    requireRole(user, config.deploy.roles, "deploy");
    return deploy.redeploy(user, id);
  });

  return routes;
}

export async function dispatch(routes, authenticate, req, res) {
  const url = new URL(req.url || "/", "http://local");
  // El gateway puede reenviar con prefijo /studio o sin él.
  const path = url.pathname.replace(/^\/studio(?=\/)/, "");
  const matches = routes.map((r) => ({ route: r, m: r.pattern.exec(path) })).filter((x) => x.m);
  const hit = matches.find((x) => x.route.method === req.method);
  if (!hit) {
    if (matches.length) throw new HttpError(405, "method_not_allowed");
    throw new HttpError(404, "not_found");
  }
  let user = null;
  if (!hit.route.public) {
    const header = req.headers.authorization || "";
    user = await authenticate(/^Bearer +(\S+)$/i.exec(header)?.[1]);
  }
  const body = await hit.route.handler({ req, res, user, id: hit.m[1], query: url.searchParams });
  if (body === null) sendJson(res, null, 204);
  else sendJson(res, body, res.statusCode);
}
