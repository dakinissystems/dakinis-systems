-- OPS-069 — integridad post-restore (usar con psql -tAc)
-- Mantener alineado con scripts/lib/restore-integrity.mjs (RESTORE_INTEGRITY_SQL).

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
