import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  RESTORE_INTEGRITY_SQL,
  evaluateRestoreIntegrityOutput,
} from "../lib/restore-integrity.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("SQL embebido y .sql de disco coinciden en claves de check", () => {
  const disk = readFileSync(join(root, "lib/restore-integrity.sql"), "utf8");
  for (const key of [
    "schema_count=",
    "has_billing=",
    "has_core_like=",
    "app_table_count=",
    "stripe_unique=",
    "schemas=",
  ]) {
    assert.match(RESTORE_INTEGRITY_SQL, new RegExp(key.replace("=", "\\=")));
    assert.match(disk, new RegExp(key.replace("=", "\\=")));
  }
});

test("salida sana pasa integridad", () => {
  const out = [
    "schema_count=12",
    "has_billing=1",
    "has_core_like=1",
    "app_table_count=80",
    "stripe_unique=1",
    "schemas=ai,audit,billing,core,hub,knowledge,meta,public",
  ].join("\n");
  const v = evaluateRestoreIntegrityOutput(out);
  assert.equal(v.ok, true);
  assert.equal(v.failures.length, 0);
  assert.equal(v.checks.stripe_unique, "1");
});

test("sin billing falla", () => {
  const v = evaluateRestoreIntegrityOutput(
    ["schema_count=3", "has_billing=0", "has_core_like=1", "app_table_count=10", "stripe_unique=0"].join(
      "\n"
    )
  );
  assert.equal(v.ok, false);
  assert.ok(v.failures.includes("missing_billing_schema"));
});

test("billing sin UNIQUE de stripe_event_id falla", () => {
  const v = evaluateRestoreIntegrityOutput(
    [
      "schema_count=5",
      "has_billing=1",
      "has_core_like=1",
      "app_table_count=40",
      "stripe_unique=0",
      "schemas=billing,core",
    ].join("\n")
  );
  assert.equal(v.ok, false);
  assert.ok(v.failures.includes("billing_stripe_event_id_unique_missing"));
});
