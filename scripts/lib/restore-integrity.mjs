/**
 * OPS-069 — comprobaciones de integridad tras restore aislado.
 * No toca producción: se ejecuta contra la base efímera ya restaurada.
 */

/** Schemas de aplicación que esperamos ver en un dump completo (subconjunto blando). */
export const RESTORE_EXPECTED_SCHEMAS = [
  "billing",
  "meta",
  "audit",
  "ai",
  "hub",
  "knowledge",
];

/** Al menos uno de estos schemas de Core debe existir. */
export const RESTORE_CORE_SCHEMA_CANDIDATES = ["core", "dakinis_core_prod", "dakinis_core_dev", "public"];

/**
 * SQL multi-statement pensado para `psql -tAc` / `-f`.
 * Emite líneas KEY=value para parsear sin JSON.
 */
export const RESTORE_INTEGRITY_SQL = `
SELECT 'schema_count=' || count(*)::text
FROM information_schema.schemata
WHERE schema_name NOT IN ('pg_catalog','information_schema','pg_toast')
  AND schema_name NOT LIKE 'pg_temp%'
  AND schema_name NOT LIKE 'pg_toast_temp%';

SELECT 'has_billing=' || CASE WHEN EXISTS (
  SELECT 1 FROM information_schema.schemata WHERE schema_name = 'billing'
) THEN '1' ELSE '0' END;

SELECT 'has_core_like=' || CASE WHEN EXISTS (
  SELECT 1 FROM information_schema.schemata
  WHERE schema_name IN ('core','dakinis_core_prod','dakinis_core_dev','public')
) THEN '1' ELSE '0' END;

SELECT 'app_table_count=' || count(*)::text
FROM information_schema.tables
WHERE table_type = 'BASE TABLE'
  AND table_schema NOT IN ('pg_catalog','information_schema');

SELECT 'stripe_unique=' || CASE WHEN EXISTS (
  SELECT 1
  FROM pg_constraint c
  JOIN pg_class t ON t.oid = c.conrelid
  JOIN pg_namespace n ON n.oid = t.relnamespace
  WHERE n.nspname = 'billing'
    AND t.relname = 'stripe_webhook_events'
    AND c.contype = 'u'
    AND pg_get_constraintdef(c.oid) ILIKE '%stripe_event_id%'
) OR EXISTS (
  SELECT 1
  FROM pg_indexes
  WHERE schemaname = 'billing'
    AND tablename = 'stripe_webhook_events'
    AND indexdef ILIKE '%UNIQUE%'
    AND indexdef ILIKE '%stripe_event_id%'
) THEN '1' ELSE '0' END;

SELECT 'schemas=' || coalesce(string_agg(schema_name, ',' ORDER BY schema_name), '')
FROM information_schema.schemata
WHERE schema_name NOT IN ('pg_catalog','information_schema','pg_toast')
  AND schema_name NOT LIKE 'pg_temp%'
  AND schema_name NOT LIKE 'pg_toast_temp%';
`.trim();

/**
 * @param {string} psqlText salida de psql (-tAc o similar)
 * @returns {{ ok: boolean, checks: Record<string, string>, failures: string[] }}
 */
export function evaluateRestoreIntegrityOutput(psqlText) {
  const checks = {};
  for (const line of String(psqlText || "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || !trimmed.includes("=")) continue;
    const eq = trimmed.indexOf("=");
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (key) checks[key] = value;
  }

  const failures = [];
  const schemaCount = Number.parseInt(checks.schema_count || "0", 10);
  if (!Number.isFinite(schemaCount) || schemaCount < 2) {
    failures.push("schema_count<2");
  }
  if (checks.has_billing !== "1") {
    failures.push("missing_billing_schema");
  }
  if (checks.has_core_like !== "1") {
    failures.push("missing_core_like_schema");
  }
  const tables = Number.parseInt(checks.app_table_count || "0", 10);
  if (!Number.isFinite(tables) || tables < 1) {
    failures.push("app_table_count<1");
  }
  // stripe_unique es soft si billing no tenía la tabla en el dump; hard si billing existe.
  if (checks.has_billing === "1" && checks.stripe_unique === "0") {
    failures.push("billing_stripe_event_id_unique_missing");
  }

  const present = new Set(
    String(checks.schemas || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  const missingExpected = RESTORE_EXPECTED_SCHEMAS.filter((s) => !present.has(s));
  // Soft: anotar, no fallar el restore si el dump es parcial (p.ej. solo Core).
  if (missingExpected.length) {
    checks.missing_expected_schemas = missingExpected.join(",");
  }

  return { ok: failures.length === 0, checks, failures };
}
