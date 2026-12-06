# Dakinis — Estado actual

> **Fuente canónica de estado** · actualizar al cerrar hitos · **6 dic 2026**  
> Sistemas → [`SYSTEMS.md`](./SYSTEMS.md) · Narrativa → [`company/WHAT-IS-DAKINIS.md`](./company/WHAT-IS-DAKINIS.md) · Ops → [`OPERATIONS.md`](./OPERATIONS.md) · Seguridad → [`SECURITY.md`](./SECURITY.md)

**Leyenda madurez:** 🟢 Production · 🟡 Beta · 🟠 MVP · ⚪ Experimental

### Deuda de código (agente) — **cerrada 6 dic 2026**

No queda backlog shippable de producto/código sin abrir superficie ni desaparcar política. Último ítem: smoke nómina [`scripts/smoke-payroll.ps1`](../scripts/smoke-payroll.ps1) · systems [#106](https://github.com/dakinissystems/dakinis-systems/pull/106) · Core bool/DATE [#82](https://github.com/dakinissystems/dakinis-core/pull/82)/[#83](https://github.com/dakinissystems/dakinis-core/pull/83) · evidencia `tmp/B-payroll-smoke-mutante-20261206.md`.

| Queda | Clase | Nota |
|-------|-------|------|
| Billing E2E Live (B6) | ⏸ aparcado | Hasta cliente verdadero |
| System Health / SSE platform / Glovo·Uber | ⬜ diseño / stubs | No inventar dashboards |
| Resend live · Search worker · SA API lockfile | 🔧 ops | Env / `read:packages` — código ya existe o está bloqueado por secreto |
| LifeFlow / Tabletop cutover PG | 📦 migración | Bajo demanda, no bug abierto |
| Hub UI API keys · Rules Engine · restock | 🚫 no superficie | API keys Core ✅; UI no |

---

## Dual score (no confundir)

| Métrica | Score | Pregunta |
|---------|-------|----------|
| **Technical Readiness** | ~90% | ¿La plataforma está levantada y coherente? |
| **Commercial Readiness** | ~55% | ¿Un negocio real opera 30 días y puede pagar sin ti? |

```
Technical   █████████░  90%
Commercial  █████░░░░░  55%
```

| Área técnica | Score | Bloqueador comercial |
|--------------|-------|----------------------|
| Billing | 80% tech | E2E live + cliente de pago |
| Hub | 90% tech | Attention operable · narrativa Landing |
| Core | 92% tech | Piloto Copérnico feedback · multi-location demo |
| AI | 95% tech | Cuotas workspace · tool-calling gated |
| Ops / Security | 99% / 8 | Secrets fuera de docs ✅ · MFA CF ✅ · Railway prod Online ✅ · staging ⏸ |

**Piloto:** 🟡 Heladería Copérnico (gratis) · **0 de pago**  
**Golden Path:** Landing → Hub → Dakinis One → valor → Billing (ver WHAT-IS-DAKINIS).

---

## Core / Hospitality

| Ítem | Estado |
|------|--------|
| Shell por tareas + TPV | 🟢 en `main` · redeployed |
| Delivery Channel Bus + Registry + idempotencia | 🟢 (Glovo/Uber = stubs partner) |
| Caja: dinero inicio de día (localStorage) | 🟢 |
| i18n: sin claves `ns.key` en UI | 🟢 |
| Docs arquitectura por dominios | 🟢 en `main` |
| CRM API v1 + migración `057` | 🟢 SQL prod ✅ · API en prod |
| Migraciones `055` / `056` / `057` / `058` | ✅ aplicadas en Supabase prod |
| Migración `059` hospitality (floor/menu/delivery) | ✅ aplicada en Supabase el 12 nov 2026 |
| Migración `060` fiscal VERI*FACTU base | ✅ SQL en Supabase el 12 nov 2026. Core `1c67ec5` en Railway desde las 19:03 CET. No es un SIF certificado. Falta recorrer Config → Fiscal ([runbook](./RUNBOOKS/fiscal-verifactu.md)) |
| Migración `061` nómina | ✅ SQL en Supabase (9 nov 2026) · motor genérico, sin tarifas de país · [runbook](./RUNBOOKS/payroll.md) · API Core [#10](https://github.com/dakinissystems/dakinis-core/pull/10) · bool/DATE PG [#82](https://github.com/dakinissystems/dakinis-core/pull/82)/[#83](https://github.com/dakinissystems/dakinis-core/pull/83) · contrato [#92](https://github.com/dakinissystems/dakinis-systems/pull/92) · smoke mutante [`scripts/smoke-payroll.ps1`](../scripts/smoke-payroll.ps1) |
| Migración `062` audit append-only | ✅ SQL en Supabase el 12 nov 2026. `UPDATE` y `DELETE` en `meta.audit_logs` fallan por trigger. El rol de la aplicación no está comprobado |
| System Health unificado | ⬜ diseño (no código pendiente) |
| SSE/WS pulse | ⬜ roadmap (Hub product SSE ✅; pulse plataforma no) |
| Glovo/Uber API partner real | ⬜ stubs (fuera de circuito) |

Changelog → [`architecture/changelog/hospitality-2026-08.md`](./architecture/changelog/hospitality-2026-08.md).

**Shipped:** Core `feat/restaurant-stock-ops-alerts` → `main` (ago 2026). Docs de arquitectura ya están en `main`. El restore de Postgres ignora extensiones solo de Supabase (PR 61).

---

## Pendientes accionables

| Ítem | Estado |
|------|--------|
| Merge / redeploy Core hospitality + CRM | ✅ |
| Migraciones `055`/`056`/`057`/`058` Supabase prod | ✅ |
| Merge docs ADRs / STATUS → `main` (PR) | ✅ |
| Org → Venture → Location (ADR-016 / mig 058) | ✅ SQL prod · código Hub/Internal pushed · seed Calle Brava ⬜ |
| Dominios CF + Google Workspace (Calle Brava / Ármala) | ❌ no contratado · **verificar disponibilidad primero** → [`RUNBOOKS/google-workspace-domains.md`](./RUNBOOKS/google-workspace-domains.md) |
| Billing E2E live (Stripe) | ⏸ **deuda** B6 — no tocar hasta desaparcar cobro |
| Onboarding B10 (checklist + CSV carta) | ✅ Core [#15](https://github.com/dakinissystems/dakinis-core/pull/15) · [#16](https://github.com/dakinissystems/dakinis-core/pull/16) |
| Invite piloto + demo Copérnico | ✅ browser (`tmp/B1-browser-copernico-evidencia.md`) |
| Redeploy SA API (`getPlatform` + security) | ✅ Railway |
| MFA Cloudflare (perfil) | ✅ 2026-11-27 · `tmp/B-mfa-cloudflare-checklist.md` |
| Auth / request-id / live-ready / cond3 | ✅ Auth [#1](https://github.com/dakinissystems/dakinis-auth/pull/1)–[#4](https://github.com/dakinissystems/dakinis-auth/pull/4) · Railway 🟢 |
| Billing / Internal / Hub request-id | ✅ Billing [#4](https://github.com/dakinissystems/dakinis-billing/pull/4) · Internal [#3](https://github.com/dakinissystems/dakinis-internal-api/pull/3) · Hub [#6](https://github.com/dakinissystems/dakinis-hub/pull/6) |
| Circuit health smoke (prod) | ✅ `scripts/smoke-circuit-health.ps1` 10/10 |
| Cond 4 dual-key · Cond 6 restore | ✅ Internal [#4](https://github.com/dakinissystems/dakinis-internal-api/pull/4) · `tmp/B-cond6-restore-checklist.md` |
| Cond 5 UNIQUE | ✅ código+tests · evidencia `tmp/B-cond5-webhook-unique-evidencia.md` |
| Hub Mi día | ✅ tests + SSE live · `tmp/B-hub-sse-live-evidencia.md` |
| Residual puerta 2º negocio | ✅ código/ops · tablero `tmp/B-residual-board.md` · B6 sigue aparcado |
| Nómina smoke mutante | ✅ `scripts/smoke-payroll.ps1` · [#106](https://github.com/dakinissystems/dakinis-systems/pull/106) |

---

## Servicios (resumen)

URLs → [`OPERATIONS.md`](./OPERATIONS.md) · mapa → [`SYSTEMS.md`](./SYSTEMS.md).

| Servicio | Madurez | Pendiente clave (no = deuda código) |
|----------|---------|--------------------------------------|
| Gateway | 🟢 | — |
| Auth | 🟢 | — |
| Hub | 🟡 | Widgets datos reales · screenshot landing (producto) |
| Billing | 🟡 | **E2E live** ⏸ B6 |
| Notifications | 🟠 | Resend live · worker (**ops/env**) |
| Search | 🟠 | Worker deploy · pgvector (**ops / diseño**) |
| Knowledge | 🟠 | Ingest masivo (bajo demanda) |
| AI | 🟢 | Costes / workspace |
| Internal API | 🟡 | — |
| Core | 🟡 | Feedback piloto · System Health (**diseño**) |
| LifeFlow | 🟢 | Cutover SQLite→PG (**migración**, sync parcial ✅) |
| AkoeNet | 🟡 | Assistant scaffolds ≠ live (no expandir) |
| StreamAutomator | 🟡 | Lockfile API ⏸ `read:packages` (**ops**) |
| Tabletop | 🟠 | SQLite → Supabase (**migración**) |
| Landing | 🟢 | Screenshot Hub real |

**Supabase prod:** ver flags en [`supabase/migrations/RUN-ORDER.md`](./supabase/migrations/RUN-ORDER.md). `055`/`056`/`057` ✅ (ago 2026) · `058` ✅ (20 sep 2026).

---

## Definición de Done (abreviado)

### Billing E2E Live

- [ ] Checkout Stripe + webhook prod **200**
- [ ] `billing.subscriptions` + plan en Core
- [ ] Degrade / restore OK
- [ ] Portal Hub `/admin`

### Piloto Copérnico

- [x] Workspace + menú seed + admin carta/floor/inventory
- [ ] Invite staff + demo reunión + feedback

### Hub SSO / Mi día

- [x] SSO productos · Mi día operativo (`stub=false` en smoke)
- [ ] Widgets con datos reales ≥2 productos

Smokes → [`OPERATIONS.md`](./OPERATIONS.md).

---

## Riesgos (top)

| ID | Riesgo | Mitigación |
|----|--------|------------|
| R1 | Sin staging | Espejo Railway Q3 |
| R3 | Billing sin cliente real | E2E + piloto |
| R4 | Bus factor (1 dev) | Hire Q4 |
| R9 | Stripe webhook mal config | [`RUNBOOKS/incidents.md`](./RUNBOOKS/incidents.md) |

---

## Próximo foco (comercial)

1. Copérnico E2E: invite staff + operación + feedback  
2. Billing E2E live (checkout → webhook → plan)  
3. Hub Mi día con datos/acciones reales (≥2 productos)  
4. Landing: Golden Path + «Qué es Dakinis» en ≤30 s  
5. Staging mínimo + smoke E2E, con el orden de [`RUNBOOKS/infra-desarrollador.md`](./RUNBOOKS/infra-desarrollador.md)

Narrativa → [`company/WHAT-IS-DAKINIS.md`](./company/WHAT-IS-DAKINIS.md) · Messaging → [`company/MESSAGING.md`](./company/MESSAGING.md).

## Puerta antes del segundo negocio (11 nov 2026)

Condiciones de aceptación. Escribirlas no las cierra. Cada una necesita estado de código, despliegue y verificación en [`RUNBOOKS/infra-desarrollador.md`](./RUNBOOKS/infra-desarrollador.md). La prueba, cuando se haga, se guarda en [`evidence/`](./evidence/README.md). Hoy esa carpeta no tiene resultados. Dueño: el operador. Suplente de las condiciones 4, 6 y 8: sin nombrar.

| # | Condición | Qué la bloquea |
|---|---|---|
| 1 | Una empresa no lee datos de otra | Pruebas con dos tenants, también en búsqueda, exportación y workers |
| 2 | Un rol sin el permiso no ejecuta la operación | Falta la evidencia. Quien tiene `AKOENET_MEMBER_KEY` todavía puede nombrar a otro miembro. El alta de Search sigue aceptando el tenant de la clave de servicio. Las llamadas de workspace de AkoeNet no reenvían el JWT y en producción responden 401. El runbook tiene la revisión posterior |
| 3 | Una sesión se puede revocar | Sesiones revocables en Auth. El access token dura `JWT_ACCESS_TTL` (15 min si no se define) y sigue válido hasta `exp`. El MFA de usuario no bloquea esta puerta |
| 4 | Un secreto comprometido se puede invalidar | Inventario y dos rotaciones ensayadas: `JWT_SECRET` y `DAKINIS_INTERNAL_SERVICE_KEY` |
| 5 | Un reintento no duplica un cobro | `UNIQUE` visto en la base viva, más eventos repetidos, desordenados y a medias |
| 6 | La base se recupera en un entorno aislado | Restauración contra el RPO y el RTO del runbook, con evidencia |
| 7 | Una acción administrativa queda registrada | Audit log de la aplicación (Auth, Core, Billing) y revisión mensual del audit log nativo de Railway, Cloudflare, Supabase, Stripe y GitHub |
| 8 | Una incidencia P0 tiene procedimiento | Niveles P0–P3, el plazo de 72 h si hay datos personales, y un suplente nombrado |

Orden para cerrarlas, cuando haya evidencia: 3, 4, 5, 8, 7, 6, 1, 2. La 8 va antes de la 6. Escribir el orden no cierra ninguna.

Antes del segundo negocio, y fuera de estas ocho: reautenticación para exportar, borrar una organización o crear una clave API; exportación y borrado de la cuenta (RGPD), distinguiendo lo que la factura obliga a conservar.

---

*Foto comercial: 3 oct 2026. Puerta de seguridad 11 nov 2026. Nómina 061 + smoke mutante 6 dic 2026. Deuda de código agente cerrada 6 dic 2026.*  
*Pregunta guía: ¿Puede un restaurante real usar Dakinis 30 días y pagar sin que intervengas?*
