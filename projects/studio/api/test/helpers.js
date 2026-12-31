import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import WebSocket from "ws";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

export const SECRET = "test-secret";
export const ORIGIN = "http://localhost:5179";
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");

export function jwt(claims = {}, { secret = SECRET, alg = "HS256" } = {}) {
  const body = {
    sub: "u1", role: "admin", iss: "platform-auth", aud: "dakinis-platform",
    exp: Math.floor(Date.now() / 1000) + 600, ...claims,
  };
  const input = `${b64({ alg, typ: "JWT" })}.${b64(body)}`;
  return `${input}.${createHmac("sha256", secret).update(input).digest("base64url")}`;
}

export async function startApp(env = {}, dataDir = mkdtempSync(join(tmpdir(), "studio-test-")), overrides) {
  const config = loadConfig({
    JWT_SECRET: SECRET, STUDIO_DATA_DIR: dataDir, PORT: "0", STUDIO_DEV_TOKEN: "dev-token", ...env,
  });
  const app = createApp(config, overrides);
  await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
  const { port } = app.server.address();
  const api = async (method, path, body, { token = jwt(), headers } = {}) => {
    const res = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
  };
  return {
    api, port, dataDir,
    stop: () => app.close(),
    async cleanup() {
      await app.close();
      rmSync(dataDir, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

/** Cliente WS que guarda todo lo recibido y permite esperar un mensaje. */
export async function connect(port, { token = jwt(), origin = ORIGIN } = {}) {
  const ws = new WebSocket(`ws://127.0.0.1:${port}/studio/ws`, { origin });
  const inbox = [];
  const waiters = new Set();
  ws.on("message", (raw) => {
    inbox.push(JSON.parse(raw));
    for (const w of waiters) w();
  });
  const closed = new Promise((r) => ws.on("close", (code) => r(code)));
  await new Promise((resolve, reject) => ws.on("open", resolve).on("error", reject));
  const send = (m) => ws.send(JSON.stringify(m));
  const until = (match, ms = 15_000) =>
    new Promise((resolve, reject) => {
      const check = () => {
        const found = inbox.find(match);
        if (!found) return;
        clearTimeout(timer);
        waiters.delete(check);
        resolve(found);
      };
      const timer = setTimeout(() => {
        waiters.delete(check);
        reject(new Error(`sin mensaje; recibido: ${JSON.stringify(inbox).slice(-1500)}`));
      }, ms);
      waiters.add(check);
      check();
    });
  if (token) {
    send({ type: "auth", token });
    await until((m) => m.type === "ready");
  }
  return { ws, inbox, send, until, closed };
}
