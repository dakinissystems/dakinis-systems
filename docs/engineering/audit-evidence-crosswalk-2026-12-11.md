# Crosswalk auditoría TEMP ↔ evidence (1:1 de punteros)

**Procedencia:** T-001 `TEMP-auditoria-paquete-2026-12-09.md`, T-004 hallazgos, T-006 rollup  
**Objetivo:** demostrar que las **pruebas citadas** tienen artefacto en `docs/evidence/` — **sin** copiar el TEMP íntegro  
**No sustituye** los archivos evidence originales (siguen en `docs/evidence/`).

| Tema / puerta | Evidence en disco (verificado 2026-12-11) | TEMP origen |
|---------------|-------------------------------------------|-------------|
| One jornada | `one-jornada-20261207.txt` | auditoria / STATUS |
| API keys legacy 0 | `api-keys-legacy-count-20261210.txt` | H1 / recomendaciones |
| Isolation Core export | `isolation-export-20261210.txt` | H5 / reco |
| Search A/B | `search-ab-isolation-20261210.txt` | reco |
| RBAC | `rbac-role-20261210.txt` | reco |
| Revoke cross | `auth-session-revoke-cross-20261210.txt` | reco |
| Revoke staging | `auth-session-revoke-staging-20261211.txt` | rollup |
| H2 chaos Redis | `auth-h2-chaos-redis-staging-20261211.txt` | rollup |
| H2 combo | `auth-h2-combo-redis-cross-staging-20261211.txt` | rollup PARTIAL |
| JWT staging / E2E | `secret-rotation-jwt-staging-20261211.txt`, `…-e2e-…` | rollup |
| Billing UNIQUE | `billing-webhook-unique-20261210.txt` | auditoria / H6 |
| Hosp concurrency | `hosp-order-concurrency-20261210.txt` | H4 |
| ADR-017 H2 policy | `adr-017-h2-policy-20261210.txt` | consolidación |
| Restore | `restore-20261210.md`, `restore-20261210-fresh.md` | H6 |
| Gateway routes | `gateway-routes-20261211.txt` | rollup |
| Audits paneles 11 dic | `audit-{railway,cloudflare,stripe,supabase,github}-20261211.txt`, `audit-supabase-free-limitation-…`, `audit-control-plane-monthly-…` | rollup |
| Puerta 8 sole op | `puerta8-sole-operator-20261211.txt` | rollup |

## Huecos explícitos del TEMP auditoria (históricos)

El TEMP del 9–10 dic listaba contradicciones (RPO fresco, segunda auditoría consolas, etc.). Varias se actualizaron el 10–11 dic vía evidence arriba. **No** reescribir STATUS desde este crosswalk: usar STATUS + evidence.

## Veredicto MIGRATE

**MIGRATED_AND_VERIFIED** = este crosswalk + existencia de archivos.  
Texto narrativo del paquete de auditoría / hallazgos = **ARCHIVED_ONLY**.
