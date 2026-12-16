# Dakinis — Roadmap canónico

> **Fuente de planificación** (NOW / NEXT / LATER / DEFERRED) · estado verificable → [`STATUS.md`](./STATUS.md) · mapa → [`SYSTEMS.md`](./SYSTEMS.md) · contribución docs → [`CONTRIBUTING.md`](./CONTRIBUTING.md)  
> Deuda deliberada (clientes · Billing Live · scaffolds) → [`TECH-DEBT.md`](./TECH-DEBT.md)  
> Actualizar al reordenar prioridades · **11 dic 2026** (F6-A) · puntero TECH-DEBT **16 dic 2026**

**Regla:** este archivo no sustituye a STATUS. Aquí va la dirección; en STATUS van hechos comprobables (IMPLEMENTED / DEPLOYED / VERIFIED).

---

## NOW

Prioridad activa del ciclo: **piloto Dakinis One** (Copérnico · capa C humana).

| Ítem | Nota |
|------|------|
| Validación piloto Copérnico (feedback + autonomía) | Capa humana · invite/demo ya hechos (STATUS) · **TECH-DEBT#C1** — no cerrar en código/agente |
| Golden Path operativo | Landing → Auth → Hub → One → valor → Billing (**test** only) · Live = **TECH-DEBT#B1** DEFERRED |
| Evidencia / smokes del circuito P0 | Sin abrir superficie nueva ni desaparcar política · F0: `scripts/smoke-f0-coherence.ps1` |

---

## NEXT

Tras valor demostrable en el piloto (no confundir con DEFERRED):

| Ítem | Nota |
|------|------|
| Compras / rentabilidad One | Post-P0 valor (STATUS) |
| Creator Workflow (StreamAutomator) | Post-P0 valor |
| Decision Simulator (LifeFlow) | Post-P0 valor · cutover PG sigue migración |
| Ops menores citados en STATUS | Resend live · Search worker · SA lockfile (`read:packages`) — cuando haya env |

---

## LATER

| Ítem | Nota |
|------|------|
| System Health unificado (Hub) | **También DEFERRED** este ciclo — ver abajo; no endpoints/dashboards ahora |
| SSE / pulse de plataforma | Distinto del SSE de producto Hub (ya existe) |
| Glovo / Uber partner real | Stubs hoy |
| LifeFlow / Tabletop cutover PostgreSQL completo | Migración bajo demanda |
| Ingest masivo Knowledge | Bajo demanda |
| UI Hub API keys · Rules Engine · restock | Sin nueva superficie |

---

## DEFERRED

Política explícita — **no** son el próximo foco ni se documentan como shipped:

| Ítem | Estado | Referencia |
|------|--------|------------|
| **Billing E2E Live (B6)** | ⏸ DEFERRED | [`STATUS.md`](./STATUS.md) · [`engineering/billing-b6-deferred-2026-12-11.md`](./engineering/billing-b6-deferred-2026-12-11.md) |
| **System Health (Hub)** | ⏸ LATER / DEFERRED | [`STATUS.md`](./STATUS.md) · [`engineering/hub-system-health-deferred-2026-12-11.md`](./engineering/hub-system-health-deferred-2026-12-11.md) |
| Staging como hito | ⏸ | STATUS · no reabrir como bloqueo P0 |
| ADR-018 Accepted | Proposed ≠ Accepted | [`adr/ADR-018-execution-context.md`](./adr/ADR-018-execution-context.md) |

**System Health:** no afirmar implementación, despliegue ni publicación. WIP local en otros repos ≠ estado canónico.

**B6:** no Stripe Live comercial hasta cliente real + desbloqueo explícito.

---

## Fuera del roadmap de producto (contención)

| Ítem | Estado |
|------|--------|
| Material temporal de normalización | Sin borrado ni reorganización sin autorización explícita |
| Archivo privado | Congelado · sin cambios de política en este ciclo |

Notas de política DEFERRED:
[B6](./engineering/billing-b6-deferred-2026-12-11.md) ·
[System Health](./engineering/hub-system-health-deferred-2026-12-11.md).
