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

const ISOLATED_PRELUDE = `
origin=$1 url=$2; shift 2
git config --file /tmp/gitconfig "credential.$origin.helper" \\
  '!f() { [ "$1" = get ] && echo "username=$STUDIO_GIT_USER" && echo "password=$STUDIO_GIT_TOKEN"; }; f'
git init -q --bare /tmp/repo
`;
const PUSH = `
echo /workspace/.git/objects > /tmp/repo/objects/info/alternates
git push "$url" "$1:refs/heads/$2"
`;
// Los objetos se escriben directamente en el workspace; las referencias las aplica después el API.
const FETCH = `
export GIT_OBJECT_DIRECTORY=/workspace/.git/objects
seed=$1; shift
[ "$seed" = - ] || git update-ref refs/studio/seed "$seed"
git fetch -q --no-tags "$url" "$@"
git for-each-ref --format='%(objectname) %(refname)' refs/remotes/origin refs/tags
`;

// Variantes para runtimes sin disco común: los objetos viajan como paquetes de Git (`transfer`).
const PUSH_PACK = `
git index-pack --stdin >/dev/null
git push "$url" "$1:refs/heads/$2"
`;
const FETCH_PACK = `
shift
git fetch -q --no-tags "$url" "$@"
git for-each-ref --format='%(objectname) %(refname)' refs/remotes/origin refs/tags
`;
const packCommit = (sha) => ["sh", "-c", 'echo "$0" | git pack-objects --revs --stdout -q', sha];
const packNew = (seed) => ["sh", "-c", `{
  git for-each-ref --format='%(objectname)' refs/remotes/origin refs/tags
  if git cat-file -e "$0" 2>/dev/null; then echo "^$0"; fi
} | git pack-objects --revs --stdout -q`, seed || "-"];

export function createGitService({ runtime }) {
  /** Git siempre corre dentro del contenedor: hooks y config del repo no tocan el host. */
  async function git(session, args, { timeoutMs, allowFail = false } = {}) {
    const result = await runtime.exec(session, {
      cmd: ["git", ...args], timeoutMs,
      // Sin bloqueos opcionales, un `status` no choca con el git que se use en la terminal.
      env: ["GIT_TERMINAL_PROMPT=0", "GIT_OPTIONAL_LOCKS=0"],
    });
    return allowFail ? result : check(result);
  }

  function check(result) {
    if (result.code === 0) return result;
    const text = (result.stderr || result.stdout).trim().slice(-1500);
    if (/not a git repository/i.test(text)) throw new HttpError(409, "git_not_initialized", "El workspace no es un repositorio Git");
    throw new HttpError(422, "git_failed", text || `git terminó con código ${result.code}`);
  }

  /**
   * Operación con token. Corre en un contenedor aparte y con un repositorio temporal que solo
   * comparte los objetos: ni los procesos del workspace ven el token, ni su .git/config, hooks o
   * filtros (que el código del usuario controla) se ejecutan junto a él.
   */
  async function withToken(session, { username = "x-access-token", token }, url, script, args, timeoutMs, transfer) {
    if (typeof token !== "string" || !token || typeof username !== "string" || /[\r\n\0]/.test(token + username)) {
      throw new HttpError(400, "bad_request", "credenciales no válidas");
    }
    return check(await runtime.isolated(session, {
      cmd: ["sh", "-ec", ISOLATED_PRELUDE + script, "git", url.origin, url.href, ...args],
      env: [
        "GIT_TERMINAL_PROMPT=0", "GIT_CONFIG_NOSYSTEM=1", "GIT_CONFIG_GLOBAL=/tmp/gitconfig", "GIT_DIR=/tmp/repo",
        `STUDIO_GIT_USER=${username}`, `STUDIO_GIT_TOKEN=${token}`,
      ],
      timeoutMs,
      ...transfer,
    }));
  }

  /** URL a la que se permite enviar el token: el workspace puede reescribir su remoto. */
  async function tokenRemote(session, credentials) {
    const raw = (await git(session, ["remote", "get-url", "origin"], { allowFail: true })).stdout.trim();
    const expected = session.repoUrl ? new URL(session.repoUrl).host : String(credentials.host || "github.com");
    let url = null;
    try {
      url = new URL(raw);
    } catch {
      /* se rechaza abajo */
    }
    if (url?.protocol !== "https:" || url.username || url.password || url.host !== expected) {
      throw new HttpError(422, "remote_not_allowed", `El remoto origin debe ser https://${expected}/… para usar un token`);
    }
    return url;
  }

  async function fetchWithToken(session, credentials, url, refspecs, seed) {
    const { stdout } = await withToken(
      session, credentials, url, runtime.sharedDisk ? FETCH : FETCH_PACK, [seed || "-", ...refspecs], 10 * 60_000,
      { receive: { from: packNew(seed), env: ["GIT_DIR=/tmp/repo"], to: ["git", "index-pack", "--stdin"] } });
    const updates = stdout.split("\n").filter(Boolean).map((line) => {
      const m = /^([0-9a-f]{40,64}) (refs\/(?:remotes\/origin|tags)\/[^\s~^:?*[\\]+)$/.exec(line);
      if (!m) throw new HttpError(422, "git_failed", "referencia remota no admitida");
      return `update ${m[2]} ${m[1]}\n`;
    });
    for (let i = 0; i < updates.length; i += 300) {
      check(await runtime.exec(session, {
        cmd: ["sh", "-c", 'printf %s "$0" | git update-ref --stdin', updates.slice(i, i + 300).join("")],
      }));
    }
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
        const { stdout } = await git(session, ["status", "--porcelain=v2", "--branch", "--untracked-files=all", "-z"]);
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
      if (credentials) {
        await git(session, ["init", "-b", session.branch]);
        await git(session, ["remote", "add", "origin", session.repoUrl]);
        await fetchWithToken(session, credentials, new URL(session.repoUrl),
          ["+refs/heads/*:refs/remotes/origin/*", "+refs/tags/*:refs/tags/*"]);
        await git(session, ["checkout", "-B", session.branch, "--track", `origin/${session.branch}`], { timeoutMs: 5 * 60_000 });
      } else {
        await git(session, ["clone", "--branch", session.branch, "--", session.repoUrl, "."], { timeoutMs: 10 * 60_000 });
      }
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
      branchName(branch);
      if (!credentials) {
        await git(session, ["push", "-u", "origin", `refs/heads/${branch}:refs/heads/${branch}`], { timeoutMs: 5 * 60_000 });
        return service.status(session);
      }
      const url = await tokenRemote(session, credentials);
      const sha = (await git(session, ["rev-parse", "--verify", `refs/heads/${branch}^{commit}`])).stdout.trim();
      await withToken(session, credentials, url, runtime.sharedDisk ? PUSH : PUSH_PACK, [sha, branch], 5 * 60_000,
        { send: packCommit(sha) });
      await git(session, ["update-ref", `refs/remotes/origin/${branch}`, sha]);
      await git(session, ["branch", `--set-upstream-to=origin/${branch}`, branch], { allowFail: true });
      return service.status(session);
    },

    async pull(session, { credentials } = {}) {
      // Solo avance rápido: un conflicto a medias es difícil de resolver desde el móvil.
      if (!credentials) {
        await git(session, ["pull", "--ff-only"], { timeoutMs: 5 * 60_000 });
        return service.status(session);
      }
      const { branch } = await service.status(session);
      if (!branch) throw new HttpError(409, "detached_head", "No hay una rama activa");
      branchName(branch);
      const url = await tokenRemote(session, credentials);
      const tracking = `refs/remotes/origin/${branch}`;
      const seed = (await git(session, ["rev-parse", "--verify", "-q", `${tracking}^{commit}`], { allowFail: true })).stdout.trim();
      await fetchWithToken(session, credentials, url, [`+refs/heads/${branch}:${tracking}`], seed);
      await git(session, ["merge", "--ff-only", tracking], { timeoutMs: 5 * 60_000 });
      return service.status(session);
    },
  };

  // Una operación a la vez por workspace: dos simultáneas chocarían por .git/index.lock.
  const tails = new Map();
  const queued = (fn) => (session, ...args) => {
    const run = (tails.get(session.id) ?? Promise.resolve()).then(() => fn(session, ...args));
    const tail = run.catch(() => {}).then(() => {
      if (tails.get(session.id) === tail) tails.delete(session.id);
    });
    tails.set(session.id, tail);
    return run;
  };
  return Object.fromEntries(Object.entries(service).map(([name, fn]) => [name, queued(fn)]));
}
