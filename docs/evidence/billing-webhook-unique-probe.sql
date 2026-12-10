-- BILL-068 — ejecutar en la base viva (solo lectura).
-- Guardar salida en docs/evidence/billing-webhook-unique-YYYYMMDD.txt (sin datos de payload).

SELECT
  n.nspname AS schema,
  t.relname AS table,
  c.conname AS constraint_name,
  pg_get_constraintdef(c.oid) AS definition
FROM pg_constraint c
JOIN pg_class t ON t.oid = c.conrelid
JOIN pg_namespace n ON n.oid = t.relnamespace
WHERE n.nspname = 'billing'
  AND t.relname = 'stripe_webhook_events'
  AND c.contype IN ('u', 'p');

SELECT
  schemaname,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'billing'
  AND tablename = 'stripe_webhook_events'
  AND indexdef ILIKE '%stripe_event_id%';
