# Snapshot consolidación H1–H8 (histórico 9–10 dic 2026)

**Procedencia:** `docs/TEMP-consolidacion-h4-h8-2026-12-09.md` (T-002) + clasificación en `TEMP-hallazgos-inspeccion-2026-12-09.md` (T-004)  
**Clase:** snapshot histórico Impl/Deploy/Verify/Accept — **no** reabrir como backlog nuevo sin STATUS  
**Originales:** intactos + archive ZIP docs-TEMP  

## Marco (conservar)

| Dimensión | Significado |
|-----------|-------------|
| Implementation | Código y/o migración existen |
| Deployment | En el entorno correspondiente |
| Verification | Prueba técnica reproducible |
| Acceptance | Comportamiento de puerta demostrado |

Unit test ≠ Acceptance de puerta multi-tenant / dump fresco.

## Foto de clasificación (10 dic 2026 — histórica)

| Hallazgo | Clasificación en TEMP | Residual / nota |
|----------|----------------------|-----------------|
| H1 API keys | MITIGATED — prod clear | Revisar otros schemas si se usan |
| H2 Redis fail-open | Política ADR-017 + evidencia | Combo Redis-down cross-product parcial |
| H3 `local_sessions` | CLOSED (mig 063) | — |
| H4 Pedidos / versionado | MITIGATED — live conflict PASS | Diseño: **no** abandonar `tenant_records`; versionado ya tratado en ciclo 064 — no reinterpretar SQL propuesto del TEMP como trabajo abierto sin verificar schema actual |
| H5 Tenant isolation | Parcial | A/B live + workers |
| H6 Stripe UNIQUE | Parcial / UNIQUE vivo | Replay/concurrencia según evidence |
| H6 Restore | CLOSED fresco (OPS-069) según TEMP | Contrastar con SECURITY/STATUS si RPO cambia |
| H7 Provenance | CLOSED Core + flota parcial | Search/etc. aparte |
| H8 Copérnico | Pendiente jornada real | PILOT-071 |

## Decisión de diseño citada (histórica)

«No hace falta abandonar `tenant_records` para arreglar los pedidos.» — registrada en TEMP consolidación.  
Cualquier cambio de modelo futuro = **Decision/ADR nueva**, no Accepted por este snapshot.

## Relación ADR-018

Execution context = **Proposed**. El TEMP puede mencionar adopción parcial de audit fmt; eso **no** acepta ADR-018 entero.
