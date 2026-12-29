SET client_min_messages = warning;
-- Only for the disposable PostgreSQL instance created by test-controls.py.
BEGIN;
CREATE EXTENSION vector;
CREATE ROLE anon;
CREATE ROLE authenticated;
CREATE ROLE service_role BYPASSRLS;
\i /tmp/025_knowledge_schema.sql
\i /tmp/026_knowledge_rls_policies.sql

-- Grant table privileges so a missing GRANT cannot mask broken row policies.
GRANT USAGE ON SCHEMA knowledge TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON knowledge.documents TO anon, authenticated, service_role;

DO $$
BEGIN
  IF EXISTS (
    SELECT FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'knowledge' AND c.relkind = 'r'
      AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity OR NOT EXISTS (
        SELECT FROM pg_policy p WHERE p.polrelid = c.oid
          AND p.polname = 'dakinis_block_anon_authenticated'
          AND p.polcmd = '*' AND p.polroles @> ARRAY['anon'::regrole::oid, 'authenticated'::regrole::oid]
          AND pg_get_expr(p.polqual, c.oid) = 'false'
          AND pg_get_expr(p.polwithcheck, c.oid) = 'false'
      ))
  ) THEN RAISE EXCEPTION 'Knowledge RLS or deny policy missing'; END IF;
END $$;

SET LOCAL ROLE service_role;
INSERT INTO knowledge.documents (tenant_id, title) VALUES ('a','first'), ('b','second');
RESET ROLE;

DO $$
DECLARE client text;
BEGIN
  FOREACH client IN ARRAY ARRAY['anon','authenticated'] LOOP
    EXECUTE format('SET LOCAL ROLE %I', client);
    IF EXISTS (SELECT FROM knowledge.documents) THEN RAISE EXCEPTION '% read documents', client; END IF;
    UPDATE knowledge.documents SET title = 'changed';
    IF FOUND THEN RAISE EXCEPTION '% updated documents', client; END IF;
    DELETE FROM knowledge.documents;
    IF FOUND THEN RAISE EXCEPTION '% deleted documents', client; END IF;
    BEGIN
      INSERT INTO knowledge.documents (tenant_id,title) VALUES ('b','blocked');
      RAISE EXCEPTION '% inserted document', client;
    EXCEPTION WHEN insufficient_privilege THEN
      IF SQLERRM NOT LIKE '%row-level security%' THEN RAISE; END IF;
    END;
    RESET ROLE;
  END LOOP;
END $$;

SET LOCAL ROLE service_role;
DO $$
BEGIN
  IF (SELECT count(DISTINCT tenant_id) FROM knowledge.documents) <> 2 THEN
    RAISE EXCEPTION 'Expected privileged access to both tenants';
  END IF;
END $$;
ROLLBACK;
