# Restore aislado fresco — 2026-12-10 (OPS-069-FRESH)

| Campo | Valor |
|-------|--------|
| dateUtc | 2026-12-10T16:03Z |
| operator | agent + Docker Desktop + Railway login |
| backup | `backups/postgres/dakinis-restore-test-2026-12-10T16-03-19.sql.gz` (516243 bytes, **mismo día**) |
| fuente | `DATABASE_URL` via `railway run` · servicio **Core Back** · proyecto `awake-inspiration` / production |
| destino | contenedor efímero `dakinis-postgres-restore-test` · imagen `pgvector/pgvector:pg17` |
| script | `scripts/restore-postgres-test.mjs` (fix `-tAc`→`-tA` en integrity) |

## Resultado

- pg_dump + restore: **PASSED** (DDL warnings Supabase/publication esperables en imagen vanilla)
- Schemas: **21** (`ai`, `akoenet`, `audit`, `auth`, `billing`, `core`, `dakinis_auth`, `dakinis_core`, `dakinis_core_dev`, `dakinis_core_prod`, `extensions`, `hub`, `knowledge`, `legacy_akoenet`, `lifeflow`, `media`, `meta`, `public`, `storage`, `stream`, `streamautomator`)
- Integrity OPS-069 (re-run manual tras fix `-tA`):
  - `schema_count=21`
  - `has_billing=1`
  - `has_core_like=1`
  - `app_table_count=443`
  - `stripe_unique=1`

## Alcance

Dump **fresco del 10 dic 2026** desde pooler Supabase (session :5432). Cierra el hueco RPO del día respecto al ensayo histórico jul-22 (`restore-20261210.md`).

## Nota

El primer `node scripts/restore-postgres-test.mjs` restauró bien pero falló el gate integrity por `-tAc` en Windows; SQL integrity sobre el mismo contenedor PASS. Script corregido para la próxima corrida end-to-end.
