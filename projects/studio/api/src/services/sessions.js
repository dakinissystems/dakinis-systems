import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HttpError } from "../lib/http.js";
import { applyUnifiedDiff } from "../lib/patch.js";
import * as wfs from "../lib/workspace-fs.js";

const LANGUAGE_BY_EXT = {
  js: "javascript", mjs: "javascript", cjs: "javascript", jsx: "javascript",
  ts: "typescript", tsx: "typescript", py: "python", pyi: "python", go: "go", rs: "rust",
  java: "java", php: "php", cs: "csharp", rb: "ruby", dart: "dart", json: "json",
  md: "markdown", sql: "sql", sh: "shell", html: "html", css: "css", yml: "yaml", yaml: "yaml",
};

/** @param {string} path */
export function inferLanguageId(path) {
  const name = path.split("/").pop();
  const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  return LANGUAGE_BY_EXT[ext] ?? "plaintext";
}

const sha = (buf) => createHash("sha1").update(buf).digest("hex");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
function writeJson(file, value) {
  writeFileSync(`${file}.tmp`, JSON.stringify(value));
  renameSync(`${file}.tmp`, file);
}

function decodeText(buf) {
  if (buf.includes(0)) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(buf);
  } catch {
    return null;
  }
}

const str = (value, field, max = 200) => {
  if (typeof value !== "string" || !value.trim() || value.length > max) {
    throw new HttpError(400, "bad_request", `${field} no válido`);
  }
  return value.trim();
};

/** Solo https, sin credenciales en la URL. */
function repoUrl(value) {
  if (value == null || value === "") return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new HttpError(400, "bad_request", "repoUrl no válida");
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    throw new HttpError(400, "bad_request", "repoUrl debe ser https y sin credenciales");
  }
  return url.href;
}

/** Nombre de rama admitido por git y que no puede confundirse con una opción. */
export function branchName(value) {
  const name = str(value, "branch");
  if (!/^[A-Za-z0-9_][A-Za-z0-9._/-]*$/.test(name) || /\.\.|\/\/|\.lock$|[./]$/.test(name)) {
    throw new HttpError(400, "bad_request", "nombre de rama no válido");
  }
  return name;
}

/**
 * Sesiones y archivos en disco:
 *   <dataDir>/sessions/<id>/{session,state,index}.json + workspace/ + home/
 * Las operaciones son síncronas: cada petición es atómica respecto a las demás.
 */
export function createSessionStore({ dataDir, runtimes, maxSessionsPerUser }) {
  const base = join(dataDir, "sessions");
  mkdirSync(base, { recursive: true });
  /** @type {Map<string, any>} */
  const sessions = new Map();
  for (const id of readdirSync(base)) {
    const file = join(base, id, "session.json");
    if (existsSync(file)) sessions.set(id, readJson(file));
  }

  const dir = (id) => join(base, id);
  const root = (id) => join(base, id, "workspace");
  const save = (s) => writeJson(join(dir(s.id), "session.json"), s);
  const loadIndex = (id) => readJson(join(dir(id), "index.json"));
  const saveIndex = (id, index) => writeJson(join(dir(id), "index.json"), index);
  const publicView = ({ ownerId, ...session }) => session;

  function touch(s) {
    s.lastActiveAt = new Date().toISOString();
    save(s);
  }

  /** Sesión del usuario; las ajenas responden igual que las inexistentes. */
  function owned(user, id) {
    const s = sessions.get(id);
    if (!s || s.ownerId !== user.id) throw new HttpError(404, "not_found");
    return s;
  }

  /**
   * Contenido actual y revisión. Los cambios hechos fuera de la API (terminal, git) se
   * detectan por hash y también suben la revisión.
   */
  function inspect(id, index, path) {
    const raw = wfs.readRaw(root(id), path);
    const hash = raw && sha(raw);
    const entry = Object.hasOwn(index.files, path) ? index.files[path] : null;
    if (entry ? entry.hash !== hash : raw) {
      index.files[path] = { rev: (entry?.rev ?? 0) + 1, hash };
      index.dirty = true;
      if (entry) index.revision++;
    }
    return { raw, revision: raw ? index.files[path].rev : 0 };
  }

  function flush(id, index) {
    if (!index.dirty) return;
    delete index.dirty;
    saveIndex(id, index);
  }

  const store = {
    root,
    homeDir: (id) => join(dir(id), "home"),
    get: owned,
    view: (user, id) => publicView(owned(user, id)),
    touch,

    list(user, { limit, offset, detached = false }) {
      const items = [...sessions.values()]
        .filter((s) => s.ownerId === user.id && Boolean(s.detachedAt) === detached)
        .sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt));
      return { items: items.slice(offset, offset + limit).map(publicView), total: items.length };
    },

    create(user, input) {
      const name = str(input.name, "name", 80);
      const runtimeId = str(input.runtimeId, "runtimeId", 80);
      if (!runtimes.has(runtimeId)) throw new HttpError(400, "bad_request", "runtimeId desconocido");
      const url = repoUrl(input.repoUrl);
      const branch = input.branch ? branchName(input.branch) : null;
      if ([...sessions.values()].filter((s) => s.ownerId === user.id).length >= maxSessionsPerUser) {
        throw new HttpError(409, "session_limit", `Límite de ${maxSessionsPerUser} workspaces alcanzado`);
      }
      const now = new Date().toISOString();
      const session = {
        id: randomUUID(),
        ownerId: user.id,
        name,
        workspaceId: input.workspaceId == null ? null : str(input.workspaceId, "workspaceId"),
        runtimeId,
        repoUrl: url,
        branch: branch ?? "main",
        revision: 1,
        lastActiveAt: now,
        createdAt: now,
      };
      mkdirSync(root(session.id), { recursive: true });
      mkdirSync(store.homeDir(session.id));
      writeJson(join(dir(session.id), "state.json"), {
        openFiles: [], activeFile: null, cursors: [], terminals: [], activeTerminalId: null,
        gitBranch: session.branch, panelLayout: {}, revision: 1,
      });
      saveIndex(session.id, { revision: 1, files: {} });
      save(session);
      sessions.set(session.id, session);
      return publicView(session);
    },

    switchTo(user, id) {
      const s = owned(user, id);
      delete s.detachedAt;
      touch(s);
      return publicView(s);
    },

    /** Sin `purge` los archivos se conservan y la sesión puede recuperarse con switch. */
    remove(user, id, { purge }) {
      const s = owned(user, id);
      if (purge) {
        rmSync(dir(id), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
        sessions.delete(id);
      } else {
        s.detachedAt = new Date().toISOString();
        save(s);
      }
    },

    getState(user, id) {
      owned(user, id);
      return readJson(join(dir(id), "state.json"));
    },

    putState(user, id, state) {
      const s = owned(user, id);
      const current = store.getState(user, id);
      if (state.revision != null && state.revision !== current.revision) {
        throw new HttpError(409, "state_revision_conflict", undefined, { serverRevision: current.revision });
      }
      if (JSON.stringify(state).length > 256 * 1024) throw new HttpError(413, "payload_too_large");
      const next = { ...state, revision: current.revision + 1 };
      writeJson(join(dir(id), "state.json"), next);
      s.revision++;
      touch(s);
      return next;
    },

    tree(user, id, path) {
      owned(user, id);
      return { ...wfs.listTree(root(id), path, inferLanguageId), revision: loadIndex(id).revision };
    },

    read(user, id, path) {
      owned(user, id);
      const clean = wfs.splitPath(path).join("/");
      const index = loadIndex(id);
      const { raw, revision } = inspect(id, index, clean);
      flush(id, index);
      if (!raw) throw new HttpError(404, "not_found");
      const text = decodeText(raw);
      return {
        path: clean,
        revision,
        languageId: inferLanguageId(clean),
        size: raw.length,
        ...(text === null ? { encoding: "binary" } : { encoding: "utf-8", content: text }),
      };
    },

    /**
     * Aplica un lote: primero se valida y calcula todo en memoria, y solo si no hay
     * conflictos se escribe. `baseRevision` en cada op es la revisión del archivo (0 = no existe);
     * la del cuerpo es la del workspace.
     */
    applyOps(user, id, body) {
      const s = owned(user, id);
      if (!Array.isArray(body.ops) || !body.ops.length || body.ops.length > 500) {
        throw new HttpError(400, "bad_request", "ops debe tener entre 1 y 500 operaciones");
      }
      const dirRoot = root(id);
      const index = loadIndex(id);
      const original = new Map();
      const overlay = new Map(); // path -> string | null
      const actions = [];
      const touched = new Set();
      const conflicts = new Set();

      const load = (path) => {
        if (!original.has(path)) original.set(path, inspect(id, index, path));
        return original.get(path);
      };
      const current = (path) => {
        if (overlay.has(path)) return overlay.get(path);
        const { raw } = load(path);
        if (!raw) return null;
        const text = decodeText(raw);
        if (text === null) throw new HttpError(422, "binary_file", `${path} es binario`);
        return text;
      };
      const structural = (op) => {
        // Mover, borrar o crear carpetas toca el disco directamente: no se mezcla con otras ops.
        if (body.ops.length > 1) {
          throw new HttpError(400, "bad_request", `la operación ${op.op} debe enviarse sola`);
        }
      };
      const need = (path) => {
        const text = current(path);
        if (text === null) throw new HttpError(404, "not_found", `${path} no existe`);
        return text;
      };
      const int = (value, max, field) => {
        if (!Number.isInteger(value) || value < 0 || value > max) {
          throw new HttpError(422, "out_of_range", `${field} fuera de rango`);
        }
        return value;
      };
      const put = (path, text) => {
        if (Buffer.byteLength(text) > wfs.MAX_FILE_BYTES) throw new HttpError(413, "file_too_large", path);
        overlay.set(path, text);
        touched.add(path);
      };

      for (const op of body.ops) {
        if (!op || typeof op !== "object") throw new HttpError(400, "bad_request", "operación no válida");
        const source = wfs.splitPath(op.path ?? op.from).join("/");
        const text = (value, field) => {
          if (typeof value !== "string") throw new HttpError(400, "bad_request", `${field} requerido`);
          return value;
        };
        if (op.baseRevision != null && wfs.pathType(dirRoot, source) !== "folder") {
          if (load(source).revision !== op.baseRevision) {
            conflicts.add(source);
            continue;
          }
        }
        switch (op.op) {
          case "write":
            load(source); // rechaza carpetas y registra la revisión previa
            put(source, text(op.content, "content"));
            break;
          case "insert": {
            const prev = need(source);
            const at = int(op.offset, prev.length, "offset");
            put(source, prev.slice(0, at) + text(op.text, "text") + prev.slice(at));
            break;
          }
          case "delete": {
            const prev = need(source);
            const end = int(op.end, prev.length, "end");
            put(source, prev.slice(0, int(op.start, end, "start")) + prev.slice(end));
            break;
          }
          case "patch":
            put(source, applyUnifiedDiff(current(source) ?? "", text(op.patch, "patch")));
            break;
          case "mkdir":
            structural(op);
            touched.add(source);
            actions.push(() => wfs.makeDir(dirRoot, source));
            break;
          case "remove":
            structural(op);
            if (!wfs.pathType(dirRoot, source)) throw new HttpError(404, "not_found", source);
            touched.add(source);
            actions.push(() => wfs.removePath(dirRoot, source));
            break;
          case "rename":
          case "move": {
            structural(op);
            const target = wfs.splitPath(op.to).join("/");
            if (!wfs.pathType(dirRoot, source)) throw new HttpError(404, "not_found", source);
            if (target === source || target.startsWith(`${source}/`)) {
              throw new HttpError(400, "bad_request", "destino no válido");
            }
            const caseOnly = target.toLowerCase() === source.toLowerCase();
            if (!caseOnly && wfs.pathType(dirRoot, target)) {
              throw new HttpError(409, "already_exists", `${target} ya existe`);
            }
            touched.add(source).add(target);
            actions.push(() => wfs.movePath(dirRoot, source, target));
            break;
          }
          case "blob":
            throw new HttpError(501, "not_implemented", "blob requiere Dakinis Storage");
          default:
            throw new HttpError(400, "bad_request", `operación desconocida: ${op.op}`);
        }
      }

      if (body.baseRevision != null && body.baseRevision !== index.revision) {
        for (const p of touched) conflicts.add(p);
      }
      if (conflicts.size) {
        flush(id, index);
        throw new HttpError(409, "revision_conflict", undefined, {
          serverRevision: index.revision,
          conflictingPaths: [...conflicts],
        });
      }

      for (const act of actions) act();
      const files = {};
      for (const [path, content] of overlay) {
        const data = Buffer.from(content);
        wfs.writeRaw(dirRoot, path, data);
        const rev = (index.files[path]?.rev ?? 0) + 1;
        index.files[path] = { rev, hash: sha(data) };
        files[path] = rev;
      }
      index.revision++;
      index.dirty = true;
      flush(id, index);
      s.revision++;
      touch(s);
      return { revision: index.revision, applied: body.ops.length, paths: [...touched], files };
    },
  };
  return store;
}
