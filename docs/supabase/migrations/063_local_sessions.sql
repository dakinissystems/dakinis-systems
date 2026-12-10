-- 063_local_sessions.sql
-- SEC-063: sesión local de Core (login de negocio). Gate: aplicar antes del logout que depende de ella.
-- Idempotente. Solo schemas Core que ya tengan `business`.

DO $$
DECLARE
  sch text;
  schemas text[] := ARRAY['dakinis_core', 'dakinis_core_prod', 'dakinis_core_dev'];
BEGIN
  FOREACH sch IN ARRAY schemas
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = sch) THEN
      RAISE NOTICE 'Schema % no existe; omitiendo local_sessions.', sch;
      CONTINUE;
    END IF;

    IF to_regclass(format('%I.business', sch)) IS NULL THEN
      RAISE NOTICE 'Schema % sin tabla business; omitiendo local_sessions.', sch;
      CONTINUE;
    END IF;

    EXECUTE format('
      CREATE TABLE IF NOT EXISTS %I.local_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        revoked_at TEXT
      )', sch);

    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS idx_local_sessions_user ON %I.local_sessions(user_id)',
      sch
    );

    BEGIN
      EXECUTE format('ALTER TABLE %I.local_sessions ENABLE ROW LEVEL SECURITY', sch);
      EXECUTE format('ALTER TABLE %I.local_sessions FORCE ROW LEVEL SECURITY', sch);
    EXCEPTION
      WHEN insufficient_privilege THEN
        RAISE NOTICE 'RLS skip %.local_sessions', sch;
    END;

    EXECUTE format('DROP POLICY IF EXISTS dakinis_block_anon_authenticated ON %I.local_sessions', sch);
    EXECUTE format($p$
      CREATE POLICY dakinis_block_anon_authenticated ON %I.local_sessions
        FOR ALL TO anon, authenticated
        USING (false) WITH CHECK (false)
    $p$, sch);
  END LOOP;
END $$;
