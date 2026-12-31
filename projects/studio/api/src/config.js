import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DEFAULT_ORIGINS = [
  "http://localhost:5179",
  "http://127.0.0.1:5179",
  "https://localhost", // Capacitor Android
  "capacitor://localhost", // Capacitor iOS
];

const list = (value) =>
  String(value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function readDevToken(dataDir) {
  const file = join(dataDir, "dev-token");
  if (existsSync(file)) return readFileSync(file, "utf8").trim();
  mkdirSync(dataDir, { recursive: true });
  const token = randomBytes(24).toString("hex");
  writeFileSync(file, token, { mode: 0o600 });
  return token;
}

/** @param {NodeJS.ProcessEnv} env */
export function loadConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  const dataDir = resolve(env.STUDIO_DATA_DIR || join(__dirname, "../data"));
  const jwtSecret = String(env.JWT_SECRET || "").trim();
  const jwksUrl = String(env.JWT_JWKS_URL || "").trim();

  if (production && !jwtSecret && !jwksUrl) {
    throw new Error("JWT_SECRET o JWT_JWKS_URL es obligatorio en producción");
  }

  // En producción ejecutar contenedores o desplegar requiere concederlo a propósito.
  const roles = (value) => (value === undefined && !production ? ["*"] : list(value));

  return {
    production,
    port: env.PORT === undefined || env.PORT === "" ? 4090 : Number(env.PORT),
    host: env.HOST || (production ? "0.0.0.0" : "127.0.0.1"),
    service: "dakinis-studio-api",
    version: "0.2.0",
    catalogRoot: join(__dirname, "../../catalog"),
    dataDir,
    corsOrigins: env.CORS_ORIGINS ? list(env.CORS_ORIGINS) : DEFAULT_ORIGINS,
    maxSessionsPerUser: Number(env.STUDIO_MAX_SESSIONS) || 10,
    auth: {
      jwtSecret,
      jwksUrl,
      issuer: env.JWT_ISSUER || "platform-auth",
      audience: env.JWT_AUDIENCE || "dakinis-platform",
      devToken: production ? "" : env.STUDIO_DEV_TOKEN || readDevToken(dataDir),
    },
    runtime: {
      backend: oneOf("STUDIO_RUNTIME_BACKEND", env.STUDIO_RUNTIME_BACKEND || "docker", ["docker", "railway"]),
      railway: {
        token: String(env.STUDIO_RAILWAY_TOKEN || "").trim(),
        // Sin actividad del usuario se corta el agente, y el sandbox se duerme poco después.
        idleMs: (Number(env.STUDIO_IDLE_MINUTES) || 30) * 60_000,
        sleepAfterIdleMinutes: 2,
        backupMs: (Number(env.STUDIO_BACKUP_MINUTES) || 30) * 60_000,
        backupMaxBytes: (Number(env.STUDIO_BACKUP_MAX_MB) || 512) * 1024 * 1024,
        // 0: nunca se destruye solo. Un sandbox destruido pierde los archivos del workspace.
        destroyAfterIdleMinutes: Number(env.STUDIO_RAILWAY_DESTROY_MINUTES) || 0,
      },
      roles: roles(env.STUDIO_RUNTIME_ROLES),
      socketPath:
        env.DOCKER_SOCKET ||
        (process.platform === "win32" ? "//./pipe/docker_engine" : "/var/run/docker.sock"),
      // Ruta del directorio de datos vista por el daemon (si el API corre en un contenedor).
      hostDataDir: env.STUDIO_HOST_DATA_DIR || dataDir,
      network: env.STUDIO_DOCKER_NETWORK || "dakinis-studio",
      // "none": sin red. "open": internet y también la red del host; requiere firewall (ver README).
      egress: oneOf("STUDIO_RUNTIME_EGRESS", env.STUDIO_RUNTIME_EGRESS || (production ? "none" : "open"), ["none", "open"]),
      // Runtime OCI alternativo con más aislamiento, p. ej. "runsc" (gVisor).
      ociRuntime: env.STUDIO_OCI_RUNTIME || "",
      gitCaFile: env.STUDIO_GIT_CA_FILE || "",
      memoryBytes: (Number(env.STUDIO_RUNTIME_MEMORY_MB) || 2048) * 1024 * 1024,
      cpus: Number(env.STUDIO_RUNTIME_CPUS) || 2,
      maxTerminals: Number(env.STUDIO_MAX_TERMINALS) || 5,
    },
    ai: {
      url: String(env.DAKINIS_AI_URL || "").replace(/\/+$/, ""),
      serviceKey: String(env.DAKINIS_AI_SERVICE_KEY || "").trim(),
    },
    deploy: {
      roles: roles(env.STUDIO_DEPLOY_ROLES),
      token: String(env.RAILWAY_API_TOKEN || "").trim(),
      url: env.RAILWAY_API_URL || "https://backboard.railway.com/graphql/v2",
      targets: parseTargets(env.STUDIO_DEPLOY_TARGETS),
    },
  };
}

function oneOf(name, value, allowed) {
  if (!allowed.includes(value)) throw new Error(`${name} debe ser uno de: ${allowed.join(", ")}`);
  return value;
}

function parseTargets(raw) {
  if (!raw) return [];
  const targets = JSON.parse(raw);
  for (const t of targets) {
    if (!t.id || !t.name || !t.projectId || !t.serviceId || !t.environmentId) {
      throw new Error(
        "STUDIO_DEPLOY_TARGETS: cada servicio necesita id, name, projectId, serviceId y environmentId",
      );
    }
  }
  return targets;
}

/** @param {{ catalogRoot: string }} config @param {string} name */
export function loadCatalogJson(config, name) {
  return JSON.parse(readFileSync(join(config.catalogRoot, name), "utf8"));
}
