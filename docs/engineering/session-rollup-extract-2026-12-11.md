# Extracto de rollup de sesión (11 dic 2026)

**Procedencia:** `docs/TEMP-session-rollup-2026-12-11.md` (T-006) · FASE 5B.2  
**Clase:** índice de trabajo / evidencia — **no** Accepted ADR · **no** sustituye STATUS  
**Original:** intacto + ZIP `docs/archive/2026-12-11/bundles/dakinis-systems-docs-TEMP.zip`  
**Narrativa completa (~100 KB):** **ARCHIVED_ONLY** (no volcada aquí)

## Evidencias citadas (existen en `docs/evidence/`)

| Artefacto | ID / tema |
|-----------|-----------|
| `secret-rotation-jwt-staging-20261211.txt` | JWT staging |
| `secret-rotation-jwt-e2e-staging-20261211.txt` | DEV-JWT-E2E |
| `auth-session-revoke-staging-20261211.txt` | Revoke Auth staging |
| `auth-h2-chaos-redis-staging-20261211.txt` | H2 chaos Redis |
| `auth-h2-combo-redis-cross-staging-20261211.txt` | DEV-H2-COMBO PARTIAL |
| `gateway-routes-20261211.txt` | DEV-GW-ROUTES |
| `audit-*-20261211.txt` + `audit-control-plane-monthly-20261211.txt` | Auditoría paneles |
| `puerta8-sole-operator-20261211.txt` | Puerta 8 operador único |
| `copernico-jornada-plantilla.md` | PILOT-071 plantilla (no PASS inventado) |

## IDs de sesión (estado según rollup — verificar en STATUS/código)

| ID | Lectura conservadora |
|----|----------------------|
| `DEV-CTX-1` / ADR-018 | Documento **Proposed** (no Accepted) |
| `DEV-H2-COMBO` | PARTIAL |
| `DEV-JWT-E2E` | Evidencia staging citada |
| `DEV-GW-ROUTES` | Evidencia citada |
| `HOSP-066-UI` / `HUB-401-UX` | Código citado en rollup; Accept = jornada humana |
| `OPS-HEALTH-1` | Rollup menciona Hub system-health — **STATUS oficial = LATER/DEFERRED**; no tratar como producto aceptado |
| `BILL-RECON` | Código/admin discrepancies citado; Live B6 = **DEFERRED** |
| `PILOT-071` | Plantilla lista; jornadas reales pendientes |

## KEEP relacionado

Scripts staging: `docs/focus-one-pilot/TEMP/*` (T-007…T-009).

## Seguridad

El TEMP original menciona nombres de variables (`JWT_SECRET`, `DATABASE_URL`, …) **sin valores**. Contiene narrativa ops staging. Ver § seguridad del informe readiness: archive bundles **no** deben publicarse en remoto público sin revisión.
