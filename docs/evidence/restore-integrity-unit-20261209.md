# Restore integrity (OPS-069) — unit / tooling

| Campo | Valor |
|-------|--------|
| dateUtc | 2026-12-09 |
| systemsCommit | 84604bb5 (working tree dirty; tooling added locally) |
| scope | unit + scripts — **not** a live dump→ephemeral restore |

## Qué se cerró en código

- `scripts/lib/restore-integrity.mjs` — evaluación KEY=value post-restore
- `scripts/lib/restore-integrity.sql` — mismas queries para psql / CI
- `scripts/restore-postgres-test.mjs` — paso 3/3 usa integridad (schemas, tablas, UNIQUE Stripe)
- `scripts/restore-postgres-test.ps1` — mismo gate tras el restore
- `.github/workflows/restore-postgres-test.yml` — falla el job si la integridad no pasa
- `scripts/test/restore-integrity.test.js` — regresión del evaluador

## Gate aún abierto

Correr con `BACKUP_DATABASE_URL` (o `railway run … node scripts/restore-postgres-test.mjs`), guardar ficha `docs/evidence/restore-YYYYMMDD.md` con:

- duración, tamaño del dump, lista de schemas
- `stripe_unique=1`
- commit de systems / Core referenciado
- resultado `RESTORE_TEST_PASSED`

Sin ese artefacto vivo, la puerta 6 / OPS-069 sigue **UNVERIFIED**.
