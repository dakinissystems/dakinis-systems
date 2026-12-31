import { createHash, createHmac, createPublicKey, timingSafeEqual, verify } from "node:crypto";
import { HttpError } from "./http.js";

const JWKS_TTL_MS = 10 * 60 * 1000;
const JWKS_RETRY_MS = 30 * 1000;

const sameText = (a, b) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/**
 * Valida los access token de platform/auth (HS256 con secreto compartido o ES256 por JWKS).
 * @param {ReturnType<import("../config.js").loadConfig>["auth"]} config
 */
export function createAuthenticator(config) {
  let keys = new Map();
  let fetchedAt = 0;

  async function publicKey(kid) {
    const age = Date.now() - fetchedAt;
    if (age > JWKS_TTL_MS || (!keys.has(kid) && age > JWKS_RETRY_MS)) {
      fetchedAt = Date.now();
      try {
        const res = await fetch(config.jwksUrl, { signal: AbortSignal.timeout(5000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const doc = await res.json();
        keys = new Map(
          doc.keys
            .filter((k) => k.kty === "EC" && k.crv === "P-256")
            .map((k) => [k.kid, createPublicKey({ key: k, format: "jwk" })]),
        );
      } catch (err) {
        console.error("[studio-api] JWKS no disponible:", err.message); // se conservan las claves previas
      }
    }
    return keys.get(kid);
  }

  async function validSignature(header, input, signature) {
    if (header.alg === "HS256" && config.jwtSecret) {
      const expected = createHmac("sha256", config.jwtSecret).update(input).digest();
      return expected.length === signature.length && timingSafeEqual(expected, signature);
    }
    if (header.alg === "ES256" && config.jwksUrl) {
      const key = await publicKey(header.kid);
      return Boolean(key) && verify("sha256", Buffer.from(input), { key, dsaEncoding: "ieee-p1363" }, signature);
    }
    return false;
  }

  /** @param {string} token @returns {Promise<{id:string, role:string, email:string|null, exp:number|null, token:string, alg:string|null}>} */
  return async function authenticate(token) {
    const denied = new HttpError(401, "unauthorized");
    if (!token || typeof token !== "string") throw denied;
    if (config.devToken && sameText(token, config.devToken)) {
      return { id: "dev", role: "dev", email: null, exp: null, token, alg: null };
    }

    const parts = token.split(".");
    if (parts.length !== 3) throw denied;
    let header;
    let claims;
    try {
      header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
      claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    } catch {
      throw denied;
    }
    if (!header || !claims) throw denied;
    if (!(await validSignature(header, `${parts[0]}.${parts[1]}`, Buffer.from(parts[2], "base64url")))) {
      throw denied;
    }
    const now = Date.now() / 1000;
    const audiences = [claims.aud].flat();
    if (
      typeof claims.exp !== "number" ||
      claims.exp <= now ||
      (claims.nbf !== undefined && !(claims.nbf <= now)) ||
      claims.iss !== config.issuer ||
      !audiences.includes(config.audience) ||
      typeof claims.sub !== "string" ||
      !claims.sub
    ) {
      throw denied;
    }
    return {
      id: `user:${claims.sub}`,
      role: String(claims.role || ""),
      email: typeof claims.email === "string" ? claims.email : null,
      exp: claims.exp,
      token,
      alg: header.alg,
    };
  };
}

/** @param {{role: string}} user @param {string[]} roles */
export const hasRole = (user, roles) => roles.includes("*") || roles.includes(user.role);

export function requireRole(user, roles, what) {
  if (!hasRole(user, roles)) throw new HttpError(403, "forbidden", `Tu rol no permite usar ${what}`);
}
