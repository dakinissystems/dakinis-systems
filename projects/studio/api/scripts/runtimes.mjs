/**
 * Prepara los runtimes: `npm run runtimes -- node-22 python-3.13` crea las imágenes Docker.
 * Con STUDIO_RUNTIME_BACKEND=railway construye las plantillas de Railway en su lugar.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const studio = new URL("../../", import.meta.url);
const { runtimes } = JSON.parse(readFileSync(new URL("catalog/runtimes.json", studio), "utf8"));
const ids = process.argv.slice(2);
if (!ids.length) {
  console.error("Uso: npm run runtimes -- <runtimeId...>");
  process.exit(1);
}
if (process.env.STUDIO_RUNTIME_BACKEND === "railway") {
  const { railwayAuth, runtimeTemplate } = await import("../src/services/railway-provider.js");
  const auth = railwayAuth(process.env.STUDIO_RAILWAY_TOKEN?.trim());
  await Promise.all(ids.map(async (id) => {
    const template = runtimeTemplate(runtimes.find((r) => r.id === id));
    if (!template) throw new Error(`${id}: sin sandboxSetup en el catálogo`);
    await template.build(auth);
    console.log(`${id}: plantilla lista`);
  }));
  process.exit(0);
}
for (const id of ids) {
  const runtime = runtimes.find((r) => r.id === id);
  if (!runtime?.image || (runtime.image.startsWith("dakinis/") && !runtime.context)) {
    console.error(`${id}: sin imagen disponible todavía`);
    process.exit(1);
  }
  const args = runtime.context ? ["build", "-t", runtime.image, runtime.context] : ["pull", runtime.image];
  const { status } = spawnSync("docker", args, { cwd: studio, stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
}
