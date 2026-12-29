/** Prepara imágenes de runtime: `npm run runtimes -- node-22 python-3.13` */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const studio = new URL("../../", import.meta.url);
const { runtimes } = JSON.parse(readFileSync(new URL("catalog/runtimes.json", studio), "utf8"));
const ids = process.argv.slice(2);
if (!ids.length) {
  console.error("Uso: npm run runtimes -- <runtimeId...>");
  process.exit(1);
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
