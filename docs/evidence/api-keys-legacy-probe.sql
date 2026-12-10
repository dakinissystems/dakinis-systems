-- DEV-H1-LEGACY — conteo de claves legacy (solo lectura, sin secretos).
-- Ejecutar en Supabase. Guardar solo números en
-- docs/evidence/api-keys-legacy-count-YYYYMMDD.txt
-- Un schema que no exista fallará esa sentencia: omitirla.

SELECT 'dakinis_core_prod' AS schema,
  COUNT(*) FILTER (WHERE key_hash IS NOT NULL AND key_hash <> '' AND key_value LIKE 'hashed:%') AS hashed,
  COUNT(*) FILTER (WHERE key_hash IS NOT NULL AND key_hash <> '' AND key_value NOT LIKE 'hashed:%') AS hashed_partial,
  COUNT(*) FILTER (WHERE key_hash IS NULL OR key_hash = '') AS legacy_cleartext,
  COUNT(*) AS total
FROM dakinis_core_prod.tenant_api_keys;

SELECT 'dakinis_core_dev' AS schema,
  COUNT(*) FILTER (WHERE key_hash IS NOT NULL AND key_hash <> '' AND key_value LIKE 'hashed:%') AS hashed,
  COUNT(*) FILTER (WHERE key_hash IS NOT NULL AND key_hash <> '' AND key_value NOT LIKE 'hashed:%') AS hashed_partial,
  COUNT(*) FILTER (WHERE key_hash IS NULL OR key_hash = '') AS legacy_cleartext,
  COUNT(*) AS total
FROM dakinis_core_dev.tenant_api_keys;

SELECT 'dakinis_core' AS schema,
  COUNT(*) FILTER (WHERE key_hash IS NOT NULL AND key_hash <> '' AND key_value LIKE 'hashed:%') AS hashed,
  COUNT(*) FILTER (WHERE key_hash IS NOT NULL AND key_hash <> '' AND key_value NOT LIKE 'hashed:%') AS hashed_partial,
  COUNT(*) FILTER (WHERE key_hash IS NULL OR key_hash = '') AS legacy_cleartext,
  COUNT(*) AS total
FROM dakinis_core.tenant_api_keys;
