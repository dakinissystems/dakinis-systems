/** URLs públicas por producto (enlaces en correos y OAuth return_to). */

const DEFAULTS = {
  auth: "https://auth.dakinissystems.com",
  core: "https://core.dakinissystems.com",
  lifeflow: "https://finance.dakinissystems.com",
  streamautomator: "https://streamautomator.com",
  akoenet: "https://akoenet.dakinissystems.com",
  tabletop: "https://tabletop.dakinissystems.com",
  hub: "https://hub.dakinissystems.com",
};

export function getProductFrontendUrl(productKey) {
  const key = String(productKey || "").trim().toLowerCase();
  const envMap = {
    auth: process.env.AUTH_PUBLIC_URL || process.env.FRONTEND_URL,
    core: process.env.CORE_WEB_URL || process.env.FRONTEND_URL_CORE,
    lifeflow: process.env.LIFEFLOW_WEB_URL || process.env.FINANZAS_WEB_URL,
    streamautomator: process.env.STREAMAUTOMATOR_WEB_URL || process.env.FRONTEND_URL,
    akoenet: process.env.AKOENET_FRONTEND_URL || process.env.FRONTEND_URL,
    tabletop: process.env.TABLETOP_WEB_URL || process.env.FRONTEND_URL,
    hub: process.env.HUB_WEB_URL,
  };
  const fromEnv = envMap[key];
  if (fromEnv) return String(fromEnv).trim().replace(/\/$/, "");
  return DEFAULTS[key] || DEFAULTS.hub;
}

function originOf(value) {
  try {
    const url = new URL(String(value || "").trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.username || url.password) return "";
    return url.origin;
  } catch {
    return "";
  }
}

function localDevOrigin(origin) {
  if (process.env.NODE_ENV === "production") return false;
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_PROJECT_ID) return false;
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1";
  } catch {
    return false;
  }
}

/** Solo el origen del producto, un extra explícito o localhost fuera de producción. */
export function resolveReturnToUrl(returnTo, productKey) {
  const fallback = getProductFrontendUrl(productKey);
  const asked = originOf(returnTo);
  if (!asked) return fallback;
  const allowed = new Set();
  const productOrigin = originOf(fallback);
  if (productOrigin) allowed.add(productOrigin);
  for (const item of String(process.env.AUTH_RETURN_TO_ORIGINS || "").split(",")) {
    const origin = originOf(item);
    if (origin) allowed.add(origin);
  }
  if (allowed.has(asked) || localDevOrigin(asked)) return asked;
  return fallback;
}
