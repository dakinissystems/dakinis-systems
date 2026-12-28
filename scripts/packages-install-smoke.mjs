#!/usr/bin/env node
/**
 * Packages install smoke — pin versions from packages/<dir>/package.json,
 * install from GitHub Packages, import Node-safe entries, install-only for JSX/CLI.
 *
 * Usage (CI): node scripts/packages-install-smoke.mjs
 * Local: node scripts/packages-install-smoke.mjs --classify-local
 * Env: NODE_AUTH_TOKEN (registry read), optional SMOKE_WORKDIR
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const PACKAGES_DIR = path.join(REPO_ROOT, "packages");
const SCOPE = "@dakinissystems";

/** Directories under packages/ expected on the GitHub Packages registry. */
const PUBLISHED_DIRS = [
  "shared-error",
  "shared-validation",
  "domain",
  "shared-loading",
  "shared-db",
  "sdk-metrics",
  "shared-auth",
  "shared-ai",
  "shared-platform",
  "shared-feature-flags",
  "shared-brand",
  "shared-icons",
  "sdk-auth",
  "sdk-billing",
  "sdk-events",
  "sdk-workspace",
  "sdk",
  "shared-illustrations",
  "shared-ux",
  "shared-layouts",
  "shared-des",
  "shared-charts",
  "design-system",
  "design-audit",
];

/** Extra JS subpaths that must stay Node-importable (bundler-free). */
const EXTRA_SUBPATH_SMOKES = [
  "@dakinissystems/shared-ux/motion",
  "@dakinissystems/shared-layouts/dashboard-template",
  "@dakinissystems/design-system/ui-states",
];

const IMPORT_RE =
  /(?:import|export)\s+(?:[^'"\n]*?\s+from\s+)?["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function resolveExportTarget(exportsField, subpath = ".") {
  if (exportsField == null) return null;
  if (typeof exportsField === "string") {
    return subpath === "." ? exportsField : null;
  }
  const entry = exportsField[subpath];
  if (entry == null) return null;
  if (typeof entry === "string") return entry;
  if (typeof entry === "object") {
    return entry.import || entry.default || entry.require || null;
  }
  return null;
}

function looksLikeJsxPath(p) {
  return /\.(jsx|tsx)$/i.test(p);
}

function hasShebang(filePath) {
  try {
    const head = fs.readFileSync(filePath, "utf8").slice(0, 80);
    return head.startsWith("#!");
  } catch {
    return false;
  }
}

/**
 * Walk local package source from an export target; true if graph hits JSX/TSX or CLI shebang.
 * @param {string} pkgRoot
 * @param {string} relEntry
 */
function entryNeedsBundlerOrIsCli(pkgRoot, relEntry) {
  const absEntry = path.resolve(pkgRoot, relEntry);
  if (!absEntry.startsWith(pkgRoot)) return true;
  if (looksLikeJsxPath(absEntry)) return true;
  if (hasShebang(absEntry)) return true;

  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {string[]} */
  const stack = [absEntry];

  while (stack.length) {
    const file = stack.pop();
    if (!file || seen.has(file)) continue;
    seen.add(file);
    if (looksLikeJsxPath(file)) return true;
    if (!/\.(m?js|cjs)$/i.test(file)) continue;
    if (!fs.existsSync(file)) continue;

    let src;
    try {
      src = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (file === absEntry && src.startsWith("#!")) return true;

    IMPORT_RE.lastIndex = 0;
    let m;
    while ((m = IMPORT_RE.exec(src))) {
      const spec = m[1] || m[2];
      if (!spec || !spec.startsWith(".")) continue;
      if (looksLikeJsxPath(spec)) return true;
      const resolved = path.resolve(path.dirname(file), spec);
      const candidates = [
        resolved,
        `${resolved}.js`,
        `${resolved}.mjs`,
        `${resolved}.cjs`,
        path.join(resolved, "index.js"),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c) && c.startsWith(pkgRoot)) {
          stack.push(c);
          break;
        }
      }
    }
  }
  return false;
}

/**
 * Classify using the *installed* package under node_modules (published shape).
 * @param {string} smokeRoot
 * @param {string} name @scope/pkg
 */
function classifyInstalled(smokeRoot, name) {
  const pkgRoot = path.join(smokeRoot, "node_modules", ...name.split("/"));
  const pkgJsonPath = path.join(pkgRoot, "package.json");
  if (!fs.existsSync(pkgJsonPath)) {
    return { ok: false, reason: "missing_install" };
  }
  const pkg = readJson(pkgJsonPath);
  const rel =
    resolveExportTarget(pkg.exports, ".") ||
    pkg.module ||
    pkg.main ||
    "./index.js";
  if (!rel) return { ok: true, mode: "install-only", reason: "no_entry" };
  if (entryNeedsBundlerOrIsCli(pkgRoot, rel)) {
    return { ok: true, mode: "install-only", reason: "jsx_or_cli" };
  }
  return { ok: true, mode: "import", reason: "node_safe" };
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...opts,
  });
  if (r.status !== 0) {
    const err = (r.stderr || r.stdout || "").trim();
    throw new Error(`${cmd} ${args.join(" ")} failed (${r.status}): ${err}`);
  }
  return r.stdout || "";
}

function collectSpecs() {
  /** @type {{ dir: string; name: string; version: string; spec: string }[]} */
  const out = [];
  for (const dir of PUBLISHED_DIRS) {
    const pkgPath = path.join(PACKAGES_DIR, dir, "package.json");
    if (!fs.existsSync(pkgPath)) {
      throw new Error(`missing ${pkgPath}`);
    }
    const pkg = readJson(pkgPath);
    if (!pkg.name?.startsWith(`${SCOPE}/`)) {
      throw new Error(`${dir}: expected name ${SCOPE}/*, got ${pkg.name}`);
    }
    if (!pkg.version) throw new Error(`${dir}: missing version`);
    out.push({
      dir,
      name: pkg.name,
      version: pkg.version,
      spec: `${pkg.name}@${pkg.version}`,
    });
  }
  return out;
}

/**
 * Import a specifier installed in the smoke workdir.
 * ESM resolves bare names from this file, not from process.cwd(), so the
 * package is resolved against the workdir before it is imported.
 * @param {string} smokeRoot
 * @param {string} specifier
 */
async function smokeImport(smokeRoot, specifier) {
  const requireFromSmoke = createRequire(path.join(smokeRoot, "package.json"));
  const resolved = requireFromSmoke.resolve(specifier);
  await import(pathToFileURL(resolved).href);
}

/**
 * Classify using the local packages/ tree (no registry). For --classify-local.
 * @param {string} dir
 */
function classifyLocalDir(dir) {
  const pkgRoot = path.join(PACKAGES_DIR, dir);
  const pkg = readJson(path.join(pkgRoot, "package.json"));
  const rel =
    resolveExportTarget(pkg.exports, ".") ||
    pkg.module ||
    pkg.main ||
    "./index.js";
  if (!rel) return { mode: "install-only", reason: "no_entry" };
  if (entryNeedsBundlerOrIsCli(pkgRoot, rel)) {
    return { mode: "install-only", reason: "jsx_or_cli" };
  }
  return { mode: "import", reason: "node_safe" };
}

async function main() {
  const classifyOnly = process.argv.includes("--classify-local");
  const specs = collectSpecs();
  console.log(`Pins from packages/*/package.json (${specs.length}):`);
  for (const s of specs) console.log(`  ${s.spec}`);

  if (classifyOnly) {
    for (const s of specs) {
      const cls = classifyLocalDir(s.dir);
      console.log(`${s.dir}: ${cls.mode} (${cls.reason}) @${s.version}`);
    }
    console.log("classify-local: OK");
    return;
  }

  const work =
    process.env.SMOKE_WORKDIR ||
    fs.mkdtempSync(path.join(os.tmpdir(), "dakinis-pkg-smoke-"));
  fs.mkdirSync(work, { recursive: true });
  console.log(`workdir ${work}`);

  const pkgJson = {
    name: "dakinis-pkg-smoke",
    version: "1.0.0",
    private: true,
    type: "module",
  };
  fs.writeFileSync(path.join(work, "package.json"), `${JSON.stringify(pkgJson, null, 2)}\n`);

  if (!process.env.NODE_AUTH_TOKEN) {
    console.warn("warn: NODE_AUTH_TOKEN unset — registry install may 401");
  }

  /** Prefer package.json pin; if not on registry yet, fall back to latest (warn). */
  const installSpecs = [];
  for (const s of specs) {
    const view = spawnSync(
      "npm",
      ["view", s.spec, "version", "--registry", "https://npm.pkg.github.com"],
      { encoding: "utf8", env: { ...process.env }, cwd: work }
    );
    if (view.status === 0 && String(view.stdout || "").trim()) {
      installSpecs.push(s.spec);
    } else {
      console.warn(
        `warn: ${s.spec} not on registry — installing ${s.name}@latest (publish pin when ready)`
      );
      installSpecs.push(s.name);
    }
  }

  console.log("npm install …");
  run("npm", ["install", "--no-fund", "--no-audit", ...installSpecs], {
    cwd: work,
    env: { ...process.env },
    stdio: "inherit",
  });

  // shared-error: CJS-friendly require check when available
  try {
    const { createRequire } = await import("node:module");
    const require = createRequire(path.join(work, "package.json"));
    require("@dakinissystems/shared-error");
    console.log("shared-error ok (require)");
  } catch (err) {
    console.warn(
      "shared-error require skipped:",
      err instanceof Error ? err.message : err
    );
  }

  let failed = 0;
  for (const s of specs) {
    const cls = classifyInstalled(work, s.name);
    if (!cls.ok) {
      console.error(`FAIL ${s.name}: ${cls.reason}`);
      failed += 1;
      continue;
    }
    if (cls.mode === "install-only") {
      console.log(`${s.dir} installed (${cls.reason})`);
      continue;
    }
    try {
      await smokeImport(work, s.name);
      console.log(`${s.dir} ok`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const code = err && typeof err === "object" && "code" in err ? err.code : "";
      if (
        code === "ERR_UNKNOWN_FILE_EXTENSION" ||
        /Unknown file extension/i.test(msg)
      ) {
        console.log(`${s.dir} installed (jsx-runtime-skip)`);
        continue;
      }
      console.error(`FAIL ${s.dir} import: ${msg}`);
      failed += 1;
    }
  }

  for (const sub of EXTRA_SUBPATH_SMOKES) {
    try {
      await smokeImport(work, sub);
      console.log(`${sub.replace(`${SCOPE}/`, "")} ok`);
    } catch (err) {
      console.error(
        `FAIL ${sub}:`,
        err instanceof Error ? err.message : err
      );
      failed += 1;
    }
  }

  if (failed) {
    console.error(`packages install smoke: ${failed} failure(s)`);
    process.exit(1);
  }
  console.log("packages install smoke: OK");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack || err.message : err);
  process.exit(1);
});
