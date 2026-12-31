import fs from "node:fs";
import { createHash, randomBytes } from "node:crypto";
import { join } from "node:path";
import { HttpError } from "./http.js";

const LINUX = process.platform === "linux";
const { O_RDONLY, O_WRONLY, O_CREAT, O_EXCL, O_NOFOLLOW = 0, O_DIRECTORY = 0, O_NONBLOCK = 0 } = fs.constants;
const WIN_RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i;

export const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_TREE_NODES = 5000;
/** Carpetas pesadas: aparecen en el árbol pero solo se listan si se piden con `path`. */
const LAZY_DIRS = new Set(["node_modules", ".venv", "venv", "__pycache__", "target", "dist", "build", ".next"]);

const outside = () => new HttpError(400, "invalid_path", "la ruta atraviesa un enlace simbólico");

/** @param {Buffer | null} data */
export const contentHash = (data) => data && createHash("sha1").update(data).digest("hex");

/** Valida una ruta relativa al workspace y devuelve sus componentes. */
export function splitPath(path, { allowRoot = false } = {}) {
  const bad = (why) => new HttpError(400, "invalid_path", why);
  if (typeof path !== "string" || path.length > 1024) throw bad("ruta no válida");
  const clean = path.replace(/^\/+|\/+$/g, "");
  if (!clean) {
    if (allowRoot) return [];
    throw bad("ruta vacía");
  }
  const parts = clean.split("/");
  for (const p of parts) {
    if (!p || p === "." || p === ".." || /[\0\\]/.test(p) || Buffer.byteLength(p) > 255) throw bad("ruta no válida");
    if (p === "__proto__") throw bad("nombre reservado");
    // GIT~1 es el nombre corto que NTFS da a .git.
    if (/^\.git$|^git~\d+$/i.test(p)) throw bad("la carpeta .git no es accesible por esta API");
    if (process.platform === "win32" && (/[<>:"|?*\x00-\x1f]|[. ]$/.test(p) || WIN_RESERVED.test(p))) {
      throw bad("nombre no admitido en Windows");
    }
  }
  return parts;
}

/**
 * Abre una carpeta componente a componente sin seguir enlaces simbólicos. El código del
 * workspace puede crear enlaces o cambiar carpetas mientras tanto: en Linux cada paso cuelga
 * del descriptor ya abierto (/proc/self/fd), así que no hay ventana para salir del workspace.
 * @template T
 * @param {string} root @param {string[]} parts @param {boolean} create @param {(base: string) => T} fn
 * @returns {T | null} null si la carpeta no existe
 */
function withDir(root, parts, create, fn) {
  if (!LINUX) {
    let base = root;
    for (const part of parts) {
      base = join(base, part);
      let st = fs.lstatSync(base, { throwIfNoEntry: false });
      if (!st) {
        if (!create) return null;
        fs.mkdirSync(base);
        st = fs.lstatSync(base);
      }
      if (st.isSymbolicLink()) throw outside();
      if (!st.isDirectory()) throw new HttpError(409, "not_a_directory", part);
    }
    return fn(base);
  }
  let fd = fs.openSync(root, O_RDONLY | O_DIRECTORY);
  try {
    for (const part of parts) {
      const next = `/proc/self/fd/${fd}/${part}`;
      let child;
      try {
        child = fs.openSync(next, O_RDONLY | O_DIRECTORY | O_NOFOLLOW);
      } catch (err) {
        if (err.code === "ENOENT") {
          if (!create) return null;
          fs.mkdirSync(next);
          child = fs.openSync(next, O_RDONLY | O_DIRECTORY | O_NOFOLLOW);
        } else if (err.code === "ELOOP" || err.code === "ENOTDIR") {
          if (fs.lstatSync(next).isSymbolicLink()) throw outside();
          throw new HttpError(409, "not_a_directory", part);
        } else throw err;
      }
      fs.closeSync(fd);
      fd = child;
    }
    return fn(`/proc/self/fd/${fd}`);
  } finally {
    fs.closeSync(fd);
  }
}

const withParent = (root, path, create, fn) => {
  const parts = splitPath(path);
  const name = parts.pop();
  return withDir(root, parts, create, (base) => fn(`${base}/${name}`));
};

/** @returns {Buffer | null} null si no existe */
export function readRaw(root, path) {
  return withParent(root, path, false, (full) => {
    if (!LINUX && fs.lstatSync(full, { throwIfNoEntry: false })?.isSymbolicLink()) throw outside();
    let fd;
    try {
      // O_NONBLOCK: abrir una FIFO creada en el workspace no debe bloquear el proceso.
      fd = fs.openSync(full, O_RDONLY | O_NOFOLLOW | O_NONBLOCK);
    } catch (err) {
      if (err.code === "ENOENT") return null;
      if (err.code === "ELOOP") throw outside();
      if (err.code === "EISDIR") throw new HttpError(409, "not_a_file", path);
      throw err;
    }
    try {
      const st = fs.fstatSync(fd);
      if (!st.isFile()) throw new HttpError(409, "not_a_file", path);
      if (st.size > MAX_FILE_BYTES) throw new HttpError(413, "file_too_large", `${path} supera 2 MB`);
      return fs.readFileSync(fd);
    } finally {
      fs.closeSync(fd);
    }
  });
}

/** Escritura atómica (temporal + rename) que conserva los permisos previos. */
export function writeRaw(root, path, data) {
  withParent(root, path, true, (full) => {
    const prev = fs.lstatSync(full, { throwIfNoEntry: false });
    if (prev && !prev.isFile()) throw new HttpError(409, "not_a_file", path);
    const tmp = `${full.slice(0, full.lastIndexOf("/"))}/.studio-${randomBytes(6).toString("hex")}.tmp`;
    const fd = fs.openSync(tmp, O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, 0o644);
    try {
      try {
        fs.writeFileSync(fd, data);
        if (prev && process.platform !== "win32") fs.fchmodSync(fd, prev.mode & 0o777);
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmp, full);
    } catch (err) {
      fs.rmSync(tmp, { force: true });
      throw err;
    }
  });
}

export function removePath(root, path) {
  return withParent(root, path, false, (full) => {
    if (!fs.lstatSync(full, { throwIfNoEntry: false })) return false;
    fs.rmSync(full, { recursive: true });
    return true;
  });
}

export function makeDir(root, path) {
  withDir(root, splitPath(path), true, () => {});
}

/** @returns {"file" | "folder" | "other" | null} */
export function pathType(root, path) {
  return withParent(root, path, false, (full) => {
    const st = fs.lstatSync(full, { throwIfNoEntry: false });
    if (!st) return null;
    return st.isFile() ? "file" : st.isDirectory() ? "folder" : "other";
  });
}

export function movePath(root, from, to) {
  withParent(root, from, false, (src) => withParent(root, to, true, (dst) => fs.renameSync(src, dst)));
}

/** Árbol recursivo. `lazy: true` marca carpetas que hay que pedir aparte. */
export function listTree(root, path, languageOf) {
  const start = splitPath(path || "/", { allowRoot: true });
  let count = 0;
  let truncated = false;

  const walk = (parts) =>
    withDir(root, parts, false, (base) => {
      const entries = fs
        .readdirSync(base, { withFileTypes: true })
        .filter((e) => e.name !== ".git" && (e.isFile() || e.isDirectory()))
        .filter((e) => !(e.name.startsWith(".studio-") && e.name.endsWith(".tmp")))
        .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
      const nodes = [];
      for (const e of entries) {
        if (++count > MAX_TREE_NODES) {
          truncated = true;
          break;
        }
        const childPath = [...parts, e.name].join("/");
        if (e.isFile()) {
          nodes.push({ name: e.name, path: childPath, type: "file", languageId: languageOf(childPath) });
        } else if (LAZY_DIRS.has(e.name) || parts.length > 30) {
          nodes.push({ name: e.name, path: childPath, type: "folder", lazy: true, children: [] });
        } else {
          let children = null;
          try {
            children = walk([...parts, e.name]);
          } catch (err) {
            if (!(err instanceof HttpError) && !["EACCES", "EPERM"].includes(err.code)) throw err;
          }
          nodes.push({ name: e.name, path: childPath, type: "folder", children: children ?? [] });
        }
      }
      return nodes;
    });

  const children = walk(start);
  if (!children) throw new HttpError(404, "not_found");
  return {
    root: { name: start.at(-1) ?? "workspace", path: start.join("/") || "/", type: "folder", children },
    truncated,
  };
}

/** Archivos en el disco del API (runtime Docker). Mismo contrato que `createSandboxFiles`. */
export function createLocalFiles(rootOf) {
  return {
    read: async (s, path) => readRaw(rootOf(s.id), path),
    type: async (s, path) => pathType(rootOf(s.id), path),
    mkdir: async (s, path) => makeDir(rootOf(s.id), path),
    remove: async (s, path) => void removePath(rootOf(s.id), path),
    move: async (s, from, to) => movePath(rootOf(s.id), from, to),
    tree: async (s, path, languageOf) => listTree(rootOf(s.id), path, languageOf),
    /** @param {{ path: string, data: Buffer, expect: string | null }[]} writes @returns rutas cambiadas; si hay alguna no escribe */
    async write(s, writes) {
      const root = rootOf(s.id);
      const changed = writes.filter((w) => contentHash(readRaw(root, w.path)) !== w.expect).map((w) => w.path);
      if (!changed.length) for (const w of writes) writeRaw(root, w.path, w.data);
      return changed;
    },
  };
}
