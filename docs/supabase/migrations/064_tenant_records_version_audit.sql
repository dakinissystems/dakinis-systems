-- 064_tenant_records_version_audit.sql
-- HOSP-066: versión + auditoría para tenant_records (pedidos/facturas JSON).
-- No migra el modelo fuera de tenant_records. Idempotente.

DO $$
DECLARE
  sch text;
  schemas text[] := ARRAY['dakinis_core', 'dakinis_core_prod', 'dakinis_core_dev'];
BEGIN
  FOREACH sch IN ARRAY schemas
  LOOP
    IF to_regclass(format('%I.tenant_records', sch)) IS NULL THEN
      RAISE NOTICE 'Schema % sin tenant_records; omitiendo.', sch;
      CONTINUE;
    END IF;

    EXECUTE format(
      'ALTER TABLE %I.tenant_records ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now()',
      sch
    );
    EXECUTE format(
      'ALTER TABLE %I.tenant_records ADD COLUMN IF NOT EXISTS version BIGINT NOT NULL DEFAULT 1',
      sch
    );

    EXECUTE format('
      CREATE TABLE IF NOT EXISTS %I.tenant_record_audit (
        id BIGSERIAL PRIMARY KEY,
        record_id TEXT NOT NULL,
        business_id TEXT NOT NULL,
        entity TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        action TEXT NOT NULL,
        previous_version BIGINT,
        new_version BIGINT,
        previous_payload JSONB,
        new_payload JSONB,
        request_id TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )', sch);

    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS idx_tenant_record_audit_record ON %I.tenant_record_audit(business_id, record_id, created_at DESC)',
      sch
    );

    BEGIN
      EXECUTE format('ALTER TABLE %I.tenant_record_audit ENABLE ROW LEVEL SECURITY', sch);
      EXECUTE format('ALTER TABLE %I.tenant_record_audit FORCE ROW LEVEL SECURITY', sch);
    EXCEPTION
      WHEN insufficient_privilege THEN
        RAISE NOTICE 'RLS skip %.tenant_record_audit', sch;
    END;

    EXECUTE format('DROP POLICY IF EXISTS dakinis_block_anon_authenticated ON %I.tenant_record_audit', sch);
    EXECUTE format($p$
      CREATE POLICY dakinis_block_anon_authenticated ON %I.tenant_record_audit
        FOR ALL TO anon, authenticated
        USING (false) WITH CHECK (false)
    $p$, sch);

    -- Append-only: no UPDATE/DELETE desde operaciones normales
    EXECUTE format($f$
      CREATE OR REPLACE FUNCTION %I.tenant_record_audit_append_only()
      RETURNS trigger LANGUAGE plpgsql AS $body$
      BEGIN
        RAISE EXCEPTION 'tenant_record_audit is append-only';
      END;
      $body$;
    $f$, sch);

    EXECUTE format('DROP TRIGGER IF EXISTS tenant_record_audit_no_mutation ON %I.tenant_record_audit', sch);
    EXECUTE format($t$
      CREATE TRIGGER tenant_record_audit_no_mutation
        BEFORE UPDATE OR DELETE ON %I.tenant_record_audit
        FOR EACH ROW
        EXECUTE FUNCTION %I.tenant_record_audit_append_only()
    $t$, sch, sch);
  END LOOP;
END $$;
