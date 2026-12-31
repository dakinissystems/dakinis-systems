# Backlog de recomendaciones (extraído de TEMP — no Accepted)

**Procedencia:** `docs/TEMP-recomendaciones-mejora-implementacion-2026-12-11.md` (T-005) · migrado selectivamente 2026-12-11 (FASE 5B.1).  
**Clasificación:** propuestas de trabajo / Verify·Accept·Decision·Code — **no** sustituyen [`STATUS.md`](../STATUS.md) ni ADRs Accepted.  
**Original:** intacto + archivado en `docs/archive/2026-12-11/bundles/dakinis-systems-docs-TEMP.zip`.

## Regla de ciclo (vigente si STATUS no la contradice)

Ningún secundario abre feature nueva hasta validación operativa básica de One (PILOT-071) — alinear con STATUS/piloto.

## Tipos de trabajo (vocabulario)

| Tipo | Qué hacer | Qué no hacer |
|------|-----------|--------------|
| **Verify** | Smoke + evidencia en `docs/evidence/` | Reescribir IdP / nuevo proxy |
| **Accept** | UI/jornada usable (conflictos, Hub 401, roles) | Más módulos One sin puerta |
| **Decision** | ADR / limitación aceptada / suplente diferido | Inventar suplente o jornada |
| **Code** | Solo si Verify demuestra hueco | Gateway-como-negocio, 2º IdP, Billing Live, Rules Engine |

## Ya cerrado (punteros a evidence — no reabrir)

Referencias citadas en el TEMP (comprobar existencia en `docs/evidence/` antes de dar por cerrado en STATUS):

- Aislamiento Core/Search, RBAC, revoke, chaos Redis, rotación staging, restore, billing UNIQUE, audits, ADR-017 H2, API keys legacy 0, hosp concurrency — ver listado fechado en el TEMP original / archive.

## Matizaciones vigentes (historial → lectura STATUS)

| Tema | Cómo leerlo |
|------|-------------|
| Puerta 3 | Revoke y chaos Redis ensayados por separado; combo cross-product Redis-down puede seguir abierto |
| Puerta 4 | Staging ≠ producción |
| Puerta 7 | Revisión mensual ≠ auditoría exhaustiva; Supabase Free = limitación |
| Puerta 8 | Suplente humano diferido si operador único |
| Workers async | No cubiertos por ensayos HTTP A/B |

## Recomendaciones abiertas

El detalle por sistema permanece en el **archivo histórico** (evitar duplicar tablas largas aquí). Usar el ZIP + TEMP original para triaje. Promover a STATUS/ADR solo con aprobación explícita.
