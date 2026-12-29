-- Disposable restore only. Dumps omit ACLs, so temporarily grant access to
-- exercise the restored policies independently of object permissions.
BEGIN;
SET LOCAL statement_timeout = '90s';
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public') THEN
    RAISE EXCEPTION 'No public tables restored';
  END IF;
  IF (SELECT count(*) FROM knowledge.sources WHERE id IN
      ('pdf','wiki','documents','faq','policies','products','user-docs')) <> 7 THEN
    RAISE EXCEPTION 'Missing Knowledge reference data';
  END IF;
  IF EXISTS (
    SELECT FROM knowledge.documents d
    LEFT JOIN knowledge.collections c ON d.collection_id = c.id
    LEFT JOIN knowledge.sources s ON d.source_id = s.id
    WHERE (d.collection_id IS NOT NULL AND c.id IS NULL)
       OR (d.source_id IS NOT NULL AND s.id IS NULL)
  ) THEN RAISE EXCEPTION 'Orphaned Knowledge documents'; END IF;
  IF EXISTS (
    SELECT FROM pg_class t JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'knowledge' AND t.relkind = 'r'
      AND (NOT t.relrowsecurity OR NOT t.relforcerowsecurity OR NOT EXISTS (
        SELECT FROM pg_policy p WHERE p.polrelid = t.oid
          AND p.polname = 'dakinis_block_anon_authenticated'
          AND p.polcmd = '*' AND p.polroles @> ARRAY['anon'::regrole::oid, 'authenticated'::regrole::oid]
          AND pg_get_expr(p.polqual,t.oid) = 'false'
          AND pg_get_expr(p.polwithcheck,t.oid) = 'false'
      ))
  ) THEN RAISE EXCEPTION 'Restored Knowledge RLS incomplete'; END IF;
END $$;

GRANT USAGE ON SCHEMA knowledge TO anon, authenticated;
GRANT SELECT, INSERT ON knowledge.documents TO anon, authenticated;
INSERT INTO knowledge.documents (tenant_id, title) VALUES ('restore-check', 'rollback-only');
DO $$
DECLARE client text;
BEGIN
  FOREACH client IN ARRAY ARRAY['anon','authenticated'] LOOP
    EXECUTE format('SET LOCAL ROLE %I', client);
    IF EXISTS (SELECT FROM knowledge.documents) THEN
      RAISE EXCEPTION 'Unexpected restored document read by %', client;
    END IF;
    BEGIN
      INSERT INTO knowledge.documents (tenant_id,title) VALUES ('restore-check','blocked');
      RAISE EXCEPTION 'Unexpected restored document write by %', client;
    EXCEPTION WHEN insufficient_privilege THEN
      IF SQLERRM NOT LIKE '%row-level security%' THEN RAISE; END IF;
    END;
    RESET ROLE;
  END LOOP;
END $$;
ROLLBACK;
