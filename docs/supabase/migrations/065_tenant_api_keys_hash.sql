-- 065_tenant_api_keys_hash.sql
-- SEC-064: hash + prefijo. Las claves nuevas no se persisten en claro.
-- Las filas legacy mantienen key_value hasta rotación. Idempotente.

DO $$
DECLARE
  sch text;
  schemas text[] := ARRAY['dakinis_core', 'dakinis_core_prod', 'dakinis_core_dev'];
BEGIN
  FOREACH sch IN ARRAY schemas
  LOOP
    IF to_regclass(format('%I.tenant_api_keys', sch)) IS NULL THEN
      RAISE NOTICE 'Schema % sin tenant_api_keys; omitiendo.', sch;
      CONTINUE;
    END IF;

    EXECUTE format(
      'ALTER TABLE %I.tenant_api_keys ADD COLUMN IF NOT EXISTS key_hash TEXT',
      sch
    );
    EXECUTE format(
      'ALTER TABLE %I.tenant_api_keys ADD COLUMN IF NOT EXISTS key_prefix TEXT',
      sch
    );

    EXECUTE format(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_tenant_api_keys_hash ON %I.tenant_api_keys(key_hash) WHERE key_hash IS NOT NULL',
      sch
    );
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS idx_tenant_api_keys_prefix ON %I.tenant_api_keys(business_id, key_prefix) WHERE key_prefix IS NOT NULL',
      sch
    );
  END LOOP;
END $$;
