import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const app = createApp(config);

app.server.listen(config.port, config.host, () => {
  console.info(`[studio-api] http://${config.host}:${config.port} · datos en ${config.dataDir}`);
  if (config.auth.devToken) console.info(`[studio-api] token de desarrollo: ${config.auth.devToken}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => app.close().then(() => process.exit(0)));
}
