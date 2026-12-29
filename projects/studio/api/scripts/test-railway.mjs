/** Prueba de integración contra Railway real. Crea máquinas de pago y las destruye al terminar. */
import { spawnSync } from "node:child_process";

const { status } = spawnSync(process.execPath, ["--test", "test/runtime/sandbox.test.js"], {
  stdio: "inherit", env: { ...process.env, STUDIO_TEST_RAILWAY: "1" },
});
process.exit(status ?? 1);
