# Dakinis — Estado actual

> **Fuente canónica de estado** · actualizar al cerrar hitos · **16 dic 2026** (header; hechos de tablas por fecha de evidence)  
> Sistemas → [`SYSTEMS.md`](./SYSTEMS.md) · Roadmap → [`ROADMAP.md`](./ROADMAP.md) · Narrativa → [`company/WHAT-IS-DAKINIS.md`](./company/WHAT-IS-DAKINIS.md) · Ops → [`OPERATIONS.md`](./OPERATIONS.md) · Seguridad → [`SECURITY.md`](./SECURITY.md)  
> Deuda deliberada (clientes capa C · Billing Live B6 · scaffolds) → [`TECH-DEBT.md`](./TECH-DEBT.md) · contratos vocabulario → [`contracts/README.md`](./contracts/README.md)  
> **STRUCT S1–S14 cerrado** (16 dic 2026 · SoT/mirrors/links/banners/catalog) ≠ cierre de producto. System Health / Search·Knowledge·Notif = **LATER**.  
> Link check PASS: [`evidence/catalog-links-20261216-021917Z.txt`](./evidence/catalog-links-20261216-021917Z.txt) · cierre → [`evidence/struct-s1-s14-close-20261216.txt`](./evidence/struct-s1-s14-close-20261216.txt).  
> **Producto activo P0:** Dakinis One (piloto Copérnico · capa C humana).  
> **No cerrar en código:** validación humana piloto (**TECH-DEBT#C1**) ni Billing E2E Live (**TECH-DEBT#B1**).

**Leyenda madurez:** 🟢 Production · 🟡 Beta · 🟠 MVP · ⚪ Experimental

### Backlog de implementación (agente) — **cerrado 6 dic 2026**

Cierra el backlog de **implementación del agente** (PRs shippables sin abrir superficie ni desaparcar política). **No** significa que el hardening de seguridad, la puerta del 2º negocio ni el piloto comercial estén cerrados.

Último ítem de ese backlog: smoke nómina [`scripts/smoke-payroll.ps1`](../scripts/smoke-payroll.ps1) · systems [#106](https://github.com/dakinissystems/dakinis-systems/pull/106) · Core bool/DATE [#82](https://github.com/dakinissystems/dakinis-core/pull/82)/[#83](https://github.com/dakinissystems/dakinis-core/pull/83).

| Queda fuera de ese backlog | Clase | Nota |
|----------------------------|-------|------|
| Billing E2E Live (B6) | ⏸ **DEFERRED** | Hasta cliente verdadero — no es “próximo foco” · [`engineering/billing-b6-deferred-2026-12-11.md`](./engineering/billing-b6-deferred-2026-12-11.md) |
| Puerta 8 condiciones + evidencia viva | 🔒 seguridad | Código/ops parcial; no confundir con backlog agente |
| System Health (Hub) / SSE platform / Glovo·Uber | ⏸ **LATER / DEFERRED** | No inventar dashboards ni endpoints en este ciclo · [`engineering/hub-system-health-deferred-2026-12-11.md`](./engineering/hub-system-health-deferred-2026-12-11.md) |
| Resend live · Search worker · SA API lockfile | 🔧 ops | Env / `read:packages` |
| LifeFlow / Tabletop cutover PG | 📦 migración | Bajo demanda |
| Hub UI API keys · Rules Engine · restock | 🚫 no superficie | API keys Core ✅; UI no |

---

## Lectura de estado (no confundir planos)

| Plano | Estado verificable | Criterio de aceptación |
|-------|--------------------|------------------------|
| **Plataforma técnica** | CONFIRMED parcialmente | Servicios en gateway con health; migraciones listadas abajo aplicadas donde se indica; smokes citados en evidence/scripts publicados |
| **Preparación comercial** | NO LISTO para cobro | Piloto gratis sin cliente de pago; **Billing E2E Live (B6) = DEFERRED** hasta desbloqueo explícito |
| **Piloto One** | EN CURSO (capa humana) | Copérnico: invite/demo hechos; validación feedback/autonomía ⬜ |

| Área | Hechos comprobables | Bloqueo comercial / siguiente |
|------|---------------------|-------------------------------|
| Billing | Servicio + webhooks en código; modo test | B6 **DEFERRED** — no Stripe Live comercial en este ciclo |
| Hub | Mi día / SSE producto | System Health unificado = **LATER / DEFERRED** (no nuevos dashboards/endpoints ahora) |
| Core | Shell/TPV, CRM, migraciones 055–062 según tabla | Validación de jornada real del piloto (pendiente) |
| AI | Servicio desplegado | Cuotas workspace · tool-calling gated |
| Ops / Security | MFA CF ✅ · Railway prod Online ✅ · secrets fuera de docs ✅ | staging ⏸ |

> **Estimación histórica (no oficial):** el 8 dic 2026 se usaron barras orientativas ~90% técnico / ~55% comercial. Sustituidas aquí por estados verificables. No usar esos % como KPI.

**Piloto:** 🟡 Heladería Copérnico (gratis) · **0 de pago**  
**Golden Path:** Landing → Auth → Hub → One → valor → Billing (alineado con [`SYSTEMS.md`](./SYSTEMS.md) · [`ROADMAP.md`](./ROADMAP.md) · ver WHAT-IS-DAKINIS).

---

## Core / Hospitality

| Ítem | Estado |
|------|--------|
| Shell por tareas + TPV | 🟢 en `main` · redeployed |
| Delivery Channel Bus + Registry + idempotencia | 🟢 (Glovo/Uber = stubs partner) |
| Caja: float + arqueo día en servidor (`cash_day`); UI puede cachear en localStorage | 🟢 · turnos/movimientos ⬜ · no diseñar turnos sobre la caché |
| i18n: sin claves `ns.key` en UI | 🟢 |
| Docs arquitectura por dominios | 🟢 en `main` |
| CRM API v1 + migración `057` | 🟢 SQL prod ✅ · API en prod |
| Migraciones `055` / `056` / `057` / `058` | ✅ aplicadas en Supabase prod |
| Migración `059` hospitality (floor/menu/delivery) | ✅ aplicada en Supabase el 12 nov 2026 |
| Migración `060` fiscal VERI*FACTU base | ✅ SQL en Supabase el 12 nov 2026. Core `1c67ec5` en Railway desde las 19:03 CET. No es un SIF certificado. Falta recorrer Config → Fiscal ([runbook](./RUNBOOKS/fiscal-verifactu.md)) |
| Migración `061` nómina | ✅ SQL en Supabase (9 nov 2026) · motor genérico, sin tarifas de país · [runbook](./RUNBOOKS/payroll.md) · API Core [#10](https://github.com/dakinissystems/dakinis-core/pull/10) · bool/DATE PG [#82](https://github.com/dakinissystems/dakinis-core/pull/82)/[#83](https://github.com/dakinissystems/dakinis-core/pull/83) · contrato [#92](https://github.com/dakinissystems/dakinis-systems/pull/92) · smoke mutante [`scripts/smoke-payroll.ps1`](../scripts/smoke-payroll.ps1) |
| Migración `062` audit append-only | ✅ SQL en Supabase el 12 nov 2026. `UPDATE` y `DELETE` en `meta.audit_logs` fallan por trigger. El rol de la aplicación no está comprobado |
| System Health unificado (Hub) | ⏸ **LATER / DEFERRED** — no desarrollar endpoints/dashboards en este ciclo; no afirmar implementación parcial sin código verificado |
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
| Billing E2E live (Stripe) | ⏸ **DEFERRED** B6 — no tocar hasta desbloqueo comercial explícito |
| Onboarding B10 (checklist + CSV carta) | ✅ Core [#15](https://github.com/dakinissystems/dakinis-core/pull/15) · [#16](https://github.com/dakinissystems/dakinis-core/pull/16) |
| Invite + demo browser Copérnico | ✅ browser |
| One capas A/B (SQLite + live controlado) | ✅ cut test Core · smoke [`scripts/smoke-one-jornada.ps1`](../scripts/smoke-one-jornada.ps1) · [`evidence/one-jornada-20261207.txt`](./evidence/one-jornada-20261207.txt) |
| Validación piloto Copérnico (feedback + autonomía) | ⬜ pendiente · capa C humana · invite/demo ya hechos |
| Redeploy SA API (`getPlatform` + security) | ✅ Railway |
| MFA Cloudflare (perfil) | ✅ 2026-11-27 |
| Auth / request-id / live-ready / cond3 | ✅ Auth [#1](https://github.com/dakinissystems/dakinis-auth/pull/1)–[#4](https://github.com/dakinissystems/dakinis-auth/pull/4) · Railway 🟢 |
| Billing / Internal / Hub request-id | ✅ Billing [#4](https://github.com/dakinissystems/dakinis-billing/pull/4) · Internal [#3](https://github.com/dakinissystems/dakinis-internal-api/pull/3) · Hub [#6](https://github.com/dakinissystems/dakinis-hub/pull/6) |
| Circuit health smoke (prod) | ✅ `scripts/smoke-circuit-health.ps1` 10/10 |
| Cond 4 dual-key · Cond 6 restore | ✅ Internal [#4](https://github.com/dakinissystems/dakinis-internal-api/pull/4) |
| Cond 5 UNIQUE | ✅ código+tests · [`evidence/`](./evidence/README.md) |
| Hub Mi día | ✅ tests + SSE live · Hub/Internal PRs |
| Residual puerta 2º negocio | ✅ código/ops · B6 sigue **DEFERRED** |
| Nómina smoke mutante | ✅ `scripts/smoke-payroll.ps1` · [#106](https://github.com/dakinissystems/dakinis-systems/pull/106) |

---

## Servicios (resumen)

URLs → [`OPERATIONS.md`](./OPERATIONS.md) · mapa → [`SYSTEMS.md`](./SYSTEMS.md).

| Servicio | Madurez | Pendiente clave (no = deuda código) |
|----------|---------|--------------------------------------|
| Gateway | 🟢 | — |
| Auth | 🟢 | — |
| Hub | 🟡 | Widgets Core+LifeFlow **PASS** · System Health unificado **LATER/DEFERRED** · screenshot landing |
| Billing | 🟡 | Modo test ✅ · **Live** ⏸ B6 **DEFERRED** |
| Notifications | 🟠 | Resend live · worker (**ops/env**) |
| Search | 🟠 | Worker deploy · pgvector (**ops / diseño**) |
| Knowledge | 🟠 | Ingest masivo (bajo demanda) |
| AI | 🟢 | Costes / workspace |
| Internal API | 🟡 | — |
| Core | 🟡 | Validación de jornada real del piloto (pendiente) · contrato exec [ADR-018](./adr/ADR-018-execution-context.md) (**Proposed**, no Accepted) |
| LifeFlow | 🟡 | Cutover SQLite→PG (**migración** abierta) · sync parcial ✅ · E2E **UNVERIFIED** |
| AkoeNet | 🟡 | Assistant scaffolds ≠ live (no expandir) · webhook clip + widget live en código local (**UNVERIFIED** prod) |
| StreamAutomator | 🟡 | Lockfile API ⏸ `read:packages` (**ops**) · retry failed + EventSub live + LIVE Helix/Kick en código local (**UNVERIFIED** prod) |
| Stream Studio | ⚪ | Local Bridge + obs-websocket en `apps/stream-studio` · **no** hay motor ni binario · ≠ Dakinis Studio (IDE) · [`products/creator-ecosystem/`](./products/creator-ecosystem/README.md) |
| Tabletop | 🟠 | SQLite → Supabase (**migración**) |
| Landing | 🟢 | Screenshot Hub real |

**Supabase prod:** ver flags en [`supabase/migrations/RUN-ORDER.md`](./supabase/migrations/RUN-ORDER.md). `055`/`056`/`057` ✅ (ago 2026) · `058` ✅ (20 sep 2026).

---

## Definición de Done (abreviado)

### Billing E2E Live — ⏸ DEFERRED (B6)

No es trabajo activo hasta cliente verdadero. Checklist cuando se desbloquee:

- [ ] Checkout Stripe + webhook prod **200**
- [ ] `billing.subscriptions` + plan en Core
- [ ] Degrade / restore OK
- [ ] Portal Hub `/admin`

Modo test / dry-run: ✅ Billing [#5](https://github.com/dakinissystems/dakinis-billing/pull/5).

### Piloto Copérnico / One validación

- [x] Workspace + menú seed + admin carta/floor/inventory
- [x] Invite staff + demo browser
- [x] Capa A SQLite (hospitality cut test) · capa B live controlado OneVal (`ord_3eac545243d140fc` · [`evidence/one-jornada-20261207.txt`](./evidence/one-jornada-20261207.txt))
- [ ] Feedback formal del owner + prueba de autonomía (capa C · humana)
- [ ] Jornada operativa en piloto real sin asistencia técnica constante

### Hub SSO / Mi día

- [x] SSO productos · Mi día operativo (`stub=false` en smoke)
- [x] Widgets datos reales Core + LifeFlow (**PASS** · no reabrir como tarea)
- [x] SSE producto Hub
- [x] Contexto P0: rol / organización / venture / ubicación (código ✅ · smoke [`scripts/smoke-hub-context.ps1`](../scripts/smoke-hub-context.ps1) · evidencia viva al correr)
- [ ] Overview / Activity = fuera del foco P0 actual (backlog posterior)

Smokes → [`OPERATIONS.md`](./OPERATIONS.md).

---

## Riesgos (top)

| ID | Riesgo | Mitigación |
|----|--------|------------|
| R1 | Staging ❌ desestimado (05-dic) | No reabrir como hito; smoke en prod + evidencia |
| R3 | Billing sin cliente real | B6 **DEFERRED** · validar piloto antes de Live |
| R4 | Bus factor (1 dev) | Hire Q4 |
| R9 | Stripe webhook mal config | [`RUNBOOKS/incidents.md`](./RUNBOOKS/incidents.md) |

---

## Próximo foco (P0 — ejecución)

**Decisión:** proceder P0 · **no** añadir funcionalidades grandes al roadmap.

1. **Dakinis One** — validar SQLite → live controlado → piloto (jornada real). No compras ni ración todavía.  
2. **Seguridad de plataforma** — evidencia puerta 2º negocio; JWT workspace AkoeNet / miembros / tenant Search donde falte.  
3. **Hub** — contexto rol/org/venture/ubicación. **No** rehacer Mi día ni widgets Core/LifeFlow.  
4. **StreamAutomator** — Overlay Manager guiado · lockfile API cuando exista `read:packages`. **No** Rules Engine.  
5. **Billing test + ciclo de vida de datos** — Live ⏸ B6 **DEFERRED**. Requisitos → § *Ciclo de vida de los datos* abajo.

**Después de P0 (valor):** compras/rentabilidad One · Creator Workflow SA · Decision Simulator LifeFlow.

**No son próximos activos:** Billing Live · staging · widgets Hub · más módulos.

Narrativa → [`company/WHAT-IS-DAKINIS.md`](./company/WHAT-IS-DAKINIS.md) · Messaging → [`company/MESSAGING.md`](./company/MESSAGING.md).

## Puerta antes del segundo negocio (11 nov 2026)

Condiciones de aceptación. Escribirlas no las cierra. Cada una necesita estado de código, despliegue y verificación en [`RUNBOOKS/infra-desarrollador.md`](./RUNBOOKS/infra-desarrollador.md). La prueba, cuando se haga, se guarda en [`evidence/`](./evidence/README.md). Hoy esa carpeta no tiene resultados. Dueño: el operador. Suplente de las condiciones 4, 6 y 8: sin nombrar.

| # | Condición | Qué la bloquea |
|---|---|---|
| 1 | Una empresa no lee datos de otra | Pruebas con dos tenants, también en búsqueda, exportación y workers |
| 2 | Un rol sin el permiso no ejecuta la operación | Código: Search index/query/delete acotan tenant al JWT actor · AkoeNet workspace reenvía `X-Dakinis-Actor` (Internal + Search query). Falta evidencia viva. Revisar residual `AKOENET_MEMBER_KEY` naming en runbook |
| 3 | Una sesión se puede revocar | Sesiones revocables en Auth. El access token dura `JWT_ACCESS_TTL` (15 min si no se define) y sigue válido hasta `exp`. El MFA de usuario no bloquea esta puerta |
| 4 | Un secreto comprometido se puede invalidar | Inventario y dos rotaciones ensayadas: `JWT_SECRET` y `DAKINIS_INTERNAL_SERVICE_KEY` |
| 5 | Un reintento no duplica un cobro | `UNIQUE` visto en la base viva, más eventos repetidos, desordenados y a medias |
| 6 | La base se recupera en un entorno aislado | Restauración contra el RPO y el RTO del runbook, con evidencia |
| 7 | Una acción administrativa queda registrada | Audit log de la aplicación (Auth, Core, Billing) y revisión mensual del audit log nativo de Railway, Cloudflare, Supabase, Stripe y GitHub |
| 8 | Una incidencia P0 tiene procedimiento | Niveles P0–P3, el plazo de 72 h si hay datos personales, y un suplente nombrado |

Orden para cerrarlas, cuando haya evidencia: 3, 4, 5, 8, 7, 6, 1, 2. La 8 va antes de la 6. Escribir el orden no cierra ninguna.

### Ciclo de vida de los datos (extensión de la puerta)

Extensión funcional de las ocho condiciones. **No** abren un producto nuevo. Pruebas → [`evidence/`](./evidence/README.md).

| # | Requisito | Qué implica | Estado (6 dic 2026) |
|---|-----------|-------------|---------------------|
| 1 | **Reautenticación** | Step-up antes de exportar, eliminar org o crear/revocar API keys | ✅ Auth reauth · Core API keys · Hub/Internal delete-org · AkoeNet export/erase |
| 2 | **Portabilidad** | Exportar datos de cuenta y organizaciones (sin filtrar otro tenant) | 🟡 AkoeNet ✅ · Auth `/auth/me/export` · Internal/Hub workspace export · Core `GET /tenant/lifecycle/export` · smoke [`scripts/smoke-lifecycle.ps1`](../scripts/smoke-lifecycle.ps1) · evidencia aislamiento ⬜ |
| 3 | **Eliminación** | Borrado cuenta/org; conservar lo que factura/ley obligan | 🟡 soft-delete org ✅ · Auth `DELETE /auth/me` · Core `POST /tenant/lifecycle/wipe` (product delete manifest; fiscal/payroll retained) |
| 4 | **Auditoría** | Quién, qué org, cuándo, resultado | 🟡 `meta.log_audit` + Core `tenant_audit_logs` en export/wipe · append-only `062` ✅ · evidencia rol app ⬜ |
| 5 | **Permisos** | Un admin de un tenant no exporta/borra otro | 🔒 puerta cond. 1–2 · cerrar evidencia |

---

*Foto comercial: 3 oct 2026. Puerta 11 nov 2026. Nómina smoke 6 dic 2026. One jornada live (capa B) 7 dic 2026. Backlog implementación agente cerrado ≠ hardening/piloto.*  
*Pregunta guía: ¿Puede un restaurante real usar Dakinis 30 días y pagar sin que intervengas?*
