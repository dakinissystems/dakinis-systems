import { HttpError } from "../lib/http.js";
import { splitPath } from "../lib/workspace-fs.js";
import { branchName } from "./sessions.js";

/** `git status --porcelain=v2 --branch -z` */
export function parseStatus(raw) {
  const out = { initialized: true, branch: null, upstream: null, ahead: 0, behind: 0, files: [] };
  const parts = raw.split("\0");
  for (let i = 0; i < parts.length; i++) {
    const line = parts[i];
    if (line.startsWith("# branch.head ")) {
      const head = line.slice(14);
      out.branch = head === "(detached)" ? null : head;
    } else if (line.startsWith("# branch.upstream ")) out.upstream = line.slice(18);
    else if (line.startsWith("# branch.ab ")) {
      const m = /\+(\d+) -(\d+)/.exec(line);
      out.ahead = Number(m[1]);
      out.behind = Number(m[2]);
    } else if (/^[12u] /.test(line)) {
      // Campos fijos antes de la ruta: 8 (normal), 9 (renombrado), 10 (sin fusionar).
      const skip = { 1: 8, 2: 9, u: 10 }[line[0]];
      const fields = line.split(" ");
      const file = { path: fields.slice(skip).join(" "), status: fields[1], conflicted: line[0] === "u" };
      if (line[0] === "2") file.from = parts[++i];
      out.files.push(file);
    } else if (line.startsWith("? ")) out.files.push({ path: line.slice(2), status: "??", conflicted: false });
  }
  return out;
}

export function createGitService({ runtime }) {
  /** Git siempre corre dentro del contenedor: hooks y config del repo no tocan el host. */
  async function git(session, args, { credentials, timeoutMs, allowFail = false } = {}) {
    const cmd = ["git", "-c", "safe.directory=/workspace"];
    const env = ["GIT_TERMINAL_PROMPT=0"];
    if (credentials) {
      const { username = "x-access-token", token } = credentials;
      if (typeof token !== "string" || typeof username !== "string" || /[\r\n\0]/.test(token + username)) {
        throw new HttpError(400, "bad_request", "credenciales no válidas");
      }
      // El token va en el entorno del proceso: ni en argumentos ni en .git/config.
      env.push(`STUDIO_GIT_USER=${username}`, `STUDIO_GIT_TOKEN=${token}`);
      cmd.push(
        "-c", "credential.helper=",
        "-c", 'credential.helper=!f() { echo "username=$STUDIO_GIT_USER"; echo "password=$STUDIO_GIT_TOKEN"; }; f',
      );
    }
    const result = await runtime.exec(session, { cmd: [...cmd, ...args], env, timeoutMs });
    if (result.code !== 0 && !allowFail) {
      const text = (result.stderr || result.stdout).trim().slice(-1500);
      if (/not a git repository/i.test(text)) throw new HttpError(409, "git_not_initialized", "El workspace no es un repositorio Git");
      throw new HttpError(422, "git_failed", text || `git terminó con código ${result.code}`);
    }
    return result;
  }

  const paths = (list) => {
    if (!Array.isArray(list) || !list.length || list.length > 1000) {
      throw new HttpError(400, "bad_request", "paths no válido");
    }
    return list.map((p) => `:(literal)${splitPath(p).join("/")}`);
  };

  const service = {
    async status(session) {
      try {
        const { stdout } = await git(session, ["status", "--porcelain=v2", "--branch", "-z"]);
        return parseStatus(stdout);
      } catch (err) {
        if (err.payload?.error === "git_not_initialized") return { initialized: false, files: [] };
        throw err;
      }
    },

    /** Clona repoUrl en el workspace vacío, o inicia un repositorio si no hay URL. */
    async setup(session, { credentials } = {}) {
      if (!session.repoUrl) {
        await git(session, ["init", "-b", session.branch]);
        return service.status(session);
      }
      await git(session, ["clone", "--branch", session.branch, "--", session.repoUrl, "."], {
        credentials, timeoutMs: 10 * 60_000,
      });
      return service.status(session);
    },

    async diff(session, path) {
      const target = path ? ["--", ...paths([path])] : [];
      const head = await git(session, ["rev-parse", "--verify", "-q", "HEAD"], { allowFail: true });
      const base = head.code === 0 ? ["HEAD"] : ["--cached"];
      const { stdout, truncated } = await git(session, ["diff", "--no-ext-diff", "--no-color", ...base, ...target]);
      return { diff: stdout, truncated };
    },

    async log(session, limit) {
      const head = await git(session, ["rev-parse", "--verify", "-q", "HEAD"], { allowFail: true });
      if (head.code !== 0) return { items: [] };
      const { stdout } = await git(session, ["log", `-n${limit}`, "--format=%H%x1f%an%x1f%aI%x1f%s%x1e"]);
      const items = stdout.split("\x1e").map((s) => s.trim()).filter(Boolean).map((row) => {
        const [hash, author, date, subject] = row.split("\x1f");
        return { hash, author, date, subject };
      });
      return { items };
    },

    async branches(session) {
      const { stdout } = await git(session, ["for-each-ref", "--format=%(refname:short)", "refs/heads"]);
      return { items: stdout.split("\n").filter(Boolean) };
    },

    async checkout(session, { branch, create }) {
      const name = branchName(branch);
      await git(session, create ? ["switch", "-c", name] : ["switch", name]);
      return service.status(session);
    },

    async commit(session, user, { message, paths: only }) {
      if (typeof message !== "string" || !message.trim() || message.length > 10_000) {
        throw new HttpError(400, "bad_request", "message requerido");
      }
      const target = only === undefined ? [] : paths(only);
      await git(session, ["add", "-A", ...(target.length ? ["--", ...target] : [])]);
      const has = async (key) => (await git(session, ["config", key], { allowFail: true })).code === 0;
      const email = user.email || "studio@localhost";
      const identity = (await has("user.email")) && (await has("user.name"))
        ? []
        : ["-c", `user.email=${email}`, "-c", `user.name=${email.split("@")[0]}`];
      await git(session, [...identity, "commit", "-m", message, ...(target.length ? ["--", ...target] : [])]);
      return service.status(session);
    },

    async push(session, { credentials } = {}) {
      const { branch } = await service.status(session);
      if (!branch) throw new HttpError(409, "detached_head", "No hay una rama activa");
      await git(session, ["push", "-u", "origin", `refs/heads/${branch}:refs/heads/${branch}`], {
        credentials, timeoutMs: 5 * 60_000,
      });
      return service.status(session);
    },

    async pull(session, { credentials } = {}) {
      // Solo avance rápido: un conflicto a medias es difícil de resolver desde el móvil.
      await git(session, ["pull", "--ff-only"], { credentials, timeoutMs: 5 * 60_000 });
      return service.status(session);
    },
  };
  return service;
}
