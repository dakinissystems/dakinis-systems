# Estructura Dakinis + desarrollo activo — 2026-11-27

> **Naturaleza:** documento de **desarrollo activo** (inventario + restricciones arquitectónicas). 
> **No** es la arquitectura definitiva del ecosistema. 
> Conserva ~80–85 % del inventario; el foco del ciclo es **funcionalidad, integración y validación**. 
> Canónicos: STATUS · SYSTEMS · OPERATIONS · SECURITY · inventario-d.

**Worktree ops:** `D:\dakinis-systems-wt-ops` · **Orquestación:** `D:\dakinis-systems` · Org `dakinissystems` (~26 repos · 1 miembro)

**Estados:** `[impl]` · `[partial]` · `[tested]` · `[verified]` · `[prop]` · `[blocked]` — no usar un solo semáforo para “todo el servicio”.

---

## DESARROLLO ACTUAL

### 1. Objetivo del ciclo

Completar un **recorrido funcional** Dakinis One + Hub Mi día con datos reales, de forma que Copérnico opere sin intervención continua. 
**No** cobro Stripe real (B6 ⏸) hasta cerrar verificaciones y walkthrough.

**Foto 27 nov (tarde):** código DEV-002 + DEV-003 en `main` · login Hub `[verified]` · UX MD → spec funcional · siguiente = **DEV-005** (luego DEV-006, no antes).

### 2. Funcionalidades activas (fichas `tmp/DEV-*.md`)

| ID | Funcionalidad | Producto | Estado | Repo / PRs |
|----|---------------|----------|--------|------------|
| DEV-001 | Estabilización seguridad (revoke, RBAC API, tenant, audit, UNIQUE SQL) | Platform/One | In Progress · live ⬜ | auth/core/billing/search |
| DEV-002 | One operativo E2E (login→org→ubicación→staff→RBAC→ops→inventario→audit→onboarding) | One | **Code complete** | Core `#22`–`#25` · `a1e5b55` |
| DEV-003 | Hub Mi día ops center + widgets inventario/ops + deep links + invite→One | Hub↔One | **Code complete** | Hub `#7`–`#11` · Internal `#5`–`#6` |
| DEV-004 | Onboarding Landing→primera operación | One+Hub | Planned (tras go piloto) | core/hub/landing |
| DEV-005 | Walkthrough humano + métricas + comprensión Hub↔One | Piloto | **Go condicional** · smoke humano residual | `DEV-005-revalidacion-checklist.md` |
| DEV-006 | UX Functional Consistency | Hub+One | **In progress** | **006C live** Core `1ce1bda` · Internal `c9319f3` · Hub `ad8e77d` · 006B status=`open` · A/D/E/F diferidos | `DEV-006-ux-functional-consistency.md` |

### Responsabilidad documental (evitar duplicar UX)

| Documento | Contiene |
|-----------|----------|
| **Este MD** | Qué construimos · estados DEV · bloqueos · pruebas · siguiente tarea |
| `tmp/ux-dakinis-completo-2026-11-27.md` | Superficies · rutas · nav · contratos UX · madurez Scaffold→User Accepted |
| `tmp/DEV-*.md` | Comportamiento + aceptación de una ficha |

**UX de referencia:** `tmp/ux-dakinis-completo-2026-11-27.md`  
**Scope activo ciclo:** Hub Mi día + 2 widgets One.  
**Criterios aceptación ciclo:** DEV-003 (código) · **DEV-005** (usuario) · DEV-006 (siguiente ciclo).

### 3. Bloqueos

| Bloqueo | Impacto | Acción |
|---------|---------|--------|
| ~~Hub login IdP → Core exchange~~ | — | Core `#21` OK |
| ~~Hub `/api/hub/me/*` 401 / 502~~ | — | Hub `#7` · Internal `#5` · login OK |
| ~~Hub sin sesión browser~~ | — | Piloto entró y vio Mi día `[verified]` |
| Hub events/stream 503 | Canal live Notifications | No bloquea snapshot Mi día · P2 ES256 notifications |
| Cond live 1/3/5/7 | DEV-001 | Operador + SQL Billing (§11.9) |
| `apps/akoenet` **NOGIT** | Riesgo perder cambios | Remotes **antes** de editar |
| MCP Internal → localhost | list_workspaces | URL prod gateway si se usa MCP |
| Staging ⏸ | Rotación / ensayos | Solo si bloquea |
| Deploy Railway Hub/Core | Smoke deep links / Settings en prod | Confirmar deploy tras `#11`/`#25` |

### 4. Estado código funcional (foto desarrollo)

| Área | Qué hay | Gap |
|------|---------|-----|
| **Auth / JWT** | ES256 JWKS: Core `#21` · Hub `#7` · Internal `#5` `[tested]` | Notifications actor ES256 P2 |
| **Hub UX** | `#8`–`#11` · **nav ciclo** `#12` merged (`db4fa26`) solo Mi día + Cuenta | Deploy Railway + smoke deep links en DEV-005 |
| **Hub Mi día browser** | Login + día de hoy `[verified]` 2026-11-27 | Cards One + CTAs en walkthrough |
| **Internal Hub data** | `#6` `core-stock-alerts` desde `core_low_stock_count` | Valores reales dependen de datos One |
| **One / Core** | `#22` member≠Settings · `#23` onboarding cuenta Hub · `#24` sucursales CRUD · `#25` audit role/stock | Walkthrough DEV-005 |
| **Core local** | `main` @ `a1e5b55` limpio | — |
| **Auth tenant** | `dakinisPickTenantRef` ignora header con Bearer `[tested]` | Live cross-tenant ⬜ |

### 5. Pruebas (entorno)

| Qué | Entorno | Resultado |
|-----|---------|-----------|
| Circuit live/ready + request-id | Prod | `[verified]` 10/10 |
| B11 commercial smoke | Prod | `[verified]` 2026-11-27 |
| Auth revoke / Core rbac / audit / Search tenant / Billing UNIQUE | Local CI-style | `[tested]` |
| Hub login + Mi día | Prod UI | `[verified]` 2026-11-27 |
| Hub/Auth/Gateway health | Prod | `[verified]` preflight 2026-11-27 |
| Hub Mi día + widgets One visibles | Prod UI | `[verified]` 2026-11-27 (Inv 0 · Ops 2 · nav ciclo OK) |
| Hub→One SSO / Panel Copérnico | Prod UI | `[verified]` 21:23 · onboarding 2/5 · stock One=11 |
| Hub widgets vs One datos | Prod UI | **FAIL** I-4/I-5/I-8 — Hub Inv 0; Panel 11; Inventario Alertas «sin alertas» + **error carga** |
| Inventario Reintentar no-op | Prod UI | I-10 · Core `#26` · síntoma UI limpio 21:39 (sin banner sistema) |
| Panel 11 refs vs Hub Inv 0 | Prod UI | **I-11 confirmed** — Stock bajo mínimo; Hub widget no refleja |
| Primera venta Copérnico | Prod UI | **PASS** Comanda #1 Mozzarella 3,50 € · Salón 1 (21:43) |
| Mesa libre tras comanda | Prod UI | **I-13** · `#27` merged · modal enviados `#28` merged |
| Hub Inv 0 vs One stock live | Prod | **I-4/I-11** — Hub timeline `stock.low`; One lee `tenant_stock_items` → DEV-006C |
| Panel comandas_abiertas=0 | Prod | **I-5** parcial · Core `#29` (`status` vs `estado`) |
| One Settings gate / sucursales / invite | Prod UI | ⬜ smoke en DEV-005 |
| Cond live 1/3/5/7 | Prod | `[blocked]` operador |

### 6. Criterios de finalización del ciclo

Usuario real: entra en One · configura negocio · trabaja · ve atención en Hub · resuelve sin que el desarrollador intervenga continuamente. 
Seguridad: API **403** real (UI oculta ≠ control) · tenant no confiado desde el body · audit en ops sensibles.

### 7. Próximas tareas (orden)

1. **DEV-005** — ejecutar guion (incl. pregunta relación Hub↔One) + log intervenciones → go/no-go  
2. DEV-001 live residual (revoke / UNIQUE / cross-tenant) con operador  
3. DEV-004 Landing→primera operación **solo si** go del piloto  
4. **DEV-006** consistencia UX **después** de DEV-005 (no interrumpir walkthrough)  
5. P2 Notifications ES256 si el stream 503 molesta en el walkthrough  

**Backlog UX P0 (walkthrough):** Mi día datos reales · widgets · deep links · permisos · errores/stale · invite · comprensión Hub↔One.  
**P1 (post-005 / DEV-006):** taxonomía atención · contrato widgets · multi-tenant · onboarding · responsive · empty/error.  
**P2:** Agenda · Inbox · Actividad · search · assistant · widgets ≥2 productos · DES.

En paralelo mínimo: no perder worktrees · AkoeNet remotes · staging solo si bloquea.
### Plantilla DEV

```text
# DEV-XXX — Nombre
Producto / Dominio / Objetivo / Estado
Repo / Dependencias
Comportamiento esperado (usuario)
Backend (endpoints, validaciones, persistencia, permisos)
Frontend (pantallas, estados, errores)
Seguridad (tenant isolation, RBAC API, auditoría)
Tests (unit / integration / E2E)
Criterios de aceptación / Evidencias / Siguiente paso
```

### 8. UX de referencia (síntesis corta — detalle en UX MD)

**No duplicar** aquí el inventario completo. Spec funcional: `tmp/ux-dakinis-completo-2026-11-27.md`.

| Scope ciclo | Estado |
|-------------|--------|
| Hub Mi día + `core-stock-alerts` + `core-orders-pending` | Código complete · User ⬜ DEV-005 |
| Deep links `/app/inventario` · `/app/ventas` | ⬜ smoke prod |
| Nav Hub activa: Mi día · Admin · Miembros · Plan (parcial) | Backlog (Agenda/Actividad/…) ocultar o disabled |
| One App shell + Hospitality shell = **mismo dominio** | Regla UX MD §2.0 |
| Atención: severity Critical/Warning/Info ≠ status Open/… | Formalizar en DEV-006B |
| Widgets: loading · empty · error · last_update · action | Contrato UX MD §1.1c · DEV-006C |
| Matriz Owner/Manager/Staff | Propuesta UX MD §2.4 · DEV-006A |

**Criterio ≤5 s + walkthrough:** el piloto debe entender Hub = atención/coordinación · One = resolución operativa.

**Worktrees / árboles D:** §13.1–13.2 · UX MD §0.  
**Contradicciones vigilar:** STATUS ≥2 productos vs ciclo One-only · ARCHITECTURE vision ≠ target ciclo · sin `docs/hub/ux.md` canónico.

---

## Principio rector (restricciones — no negociar en cada feature)

> **Una plataforma. Varios productos. Una experiencia conectada.**

> **¿Puede un restaurante real usar Dakinis 30 días y pagar sin que intervengas?**

| Concepto | Significado |
|----------|-------------|
| Plataforma compartida | Auth, Billing, Internal, DES… por contrato |
| Producto independiente | Dominio, datos, UI, ciclo propios |
| Experiencia unificada | Hub + SSO + DES |

**Mantener:** Auth ≠ permisos producto ≠ entitlements Billing (tres checks en backend). 
**Mantener:** no reorg masiva de repos mientras se desarrolla. 
**Mantener:** One primero; resto según necesidad real. 
**No** desarrollar a la vez features nuevas en todos los secundarios.

---

## 1. Dirección estratégica

### 1.1 Modelo objetivo (capas = responsabilidades, no cadena obligatoria)

```text
DAKINIS SYSTEMS — plataforma compartida + productos independientes

1. EXPERIENCE & ACCESS
 Landing · Hub · SSO · DES

2. SHARED PLATFORM
 Auth · Billing · Internal API · Notifications
 AI Gateway · Search · Knowledge · Shared SDK/DES

3. INDEPENDENT PRODUCTS
 Dakinis One · LifeFlow · StreamAutomator
 AkoeNet · Dakinis Chat · Tabletop

4. DEVICE & DESKTOP
 Dakinis OS · Desktop · Device Agent · Nexus Browser

5. INFRASTRUCTURE & ENGINEERING
 Cloudflare · Railway · Supabase · Redis · Docker
 GitHub Actions · Sentry · Engineering standards
 (contratos · SDK · DES · testing · seguridad · versionado · telemetría)
```

One consume Billing/Auth por API; LifeFlow puede usar el mismo Auth **sin** compartir tablas financieras con One.

### 1.2 Orden de inversión (conclusión)

1. **Dakinis One** — producto usable y contratable 
2. **Platform** — identidad, Billing, seguridad, contratos 
3. **Hub** — experiencia que conecta productos 
4. **Engineering** — gobierno de ~26 repos 
5. **Secundarios** — sin comprometer 1–4 

La plataforma **no crece sola**: la demanda de productos consumidores manda.

---

## 2. Catálogo unificado de sistemas (foto 2026-11-27)

Una sola tabla (antes: fichas `tmp/systems/S-*.md` sueltas — **unificadas aquí**). 
Clasificación por nombres/descripciones; **no** auditoría de código completa. 
Ejes: Ciclo · Tech · Comercial (ver §6 madurez).

### 2.1 Plataforma y experiencia

| ID | Nombre | Repo / local | Ciclo | Tech | Comercial | Actual | Siguiente | Evidencia |
|----|--------|--------------|-------|------|-----------|--------|-----------|-----------|
| `dakinis-systems` | Orquestación | `dakinissystems/dakinis-systems` · `D:\dakinis-systems` (+ wt-ops/theme) | Active | Prod smokes | Internal | SoT orquestación · #98 | Promover drafts → `docs/` | residual · registry |
| `gateway` | Gateway | en systems · `infrastructure/gateway` | Active | Prod Verified | n/a | `api.dakinissystems.com` | — | OPERATIONS · smokes |
| `dakinis-auth` | Auth IdP | `…/dakinis-auth` · `platform/auth` | Active | Prod smoke `[verified]` · revoke live ⬜ | Internal | request-id · live/ready · revoke código #3+#4 | Live refresh→401 | `B-cond3` · DEV-001 |
| `dakinis-billing` | Billing | `…/dakinis-billing` · `platform/billing` | Active | CI+Prod smoke | Internal (0 pago) | UNIQUE código · request-id | SQL UNIQUE · B6 ⏸ | `B-cond5` · `B6` |
| `dakinis-internal-api` | Internal | `…/dakinis-internal-api` · `platform/internal` | Active | Prod smoke | Internal | dual-key #4 · actor ES256 #5 · stock widgets #6 | Calle Brava · rotación staging | `B-calle-brava` · DEV-003 |
| `dakinis-hub` | Hub | `…/dakinis-hub` · `platform/hub` | Active | Prod smoke · login `[verified]` | Pilot partial | Mi día ops `#9` · One widgets `#10` · invite→One `#11` · JWKS `#7` | Smoke deep links · DEV-005 | `B9` · DEV-003 |
| `dakinis-search` | Search | `…/dakinis-search` · `platform/search` | Active | CI 7/7 | Internal | tenant isolation | Worker · live cross-tenant | live COND-001 |
| `dakinis-ai` | AI Gateway | `…/dakinis-ai` · `platform/ai` | Active | Prod | Internal | chat/coach | Cuotas · SoT checkout | DATA-OWNERSHIP |
| `dakinis-knowledge` | Knowledge | `…/dakinis-knowledge` · `platform/knowledge` | Active | ? | Internal | API + workers | Ingest masivo | DATA-OWNERSHIP |
| `dakinis-notifications` | Notifications | `…/dakinis-notifications` · `platform/notifications` | Active | ? | Internal | BullMQ worker | Resend live | INTEGRATION-CONTRACTS |
| `dakinis-shared` | DES / shared | `…/dakinis-shared` · `D:\dakinis-shared` + `packages/` | Active | publish | n/a | 3 árboles · SoT TBD | Diff + canónico | PLATFORM-BOUNDARIES |
| `dakinis-landing` | Landing | `…/dakinis-landing` · `apps/landing` | Active | Prod | Public | dakinissystems.com | Golden Path ≤30s | STATUS |
| `github-profile` | Org `.github` | `…/.github` · `.github-org` | Active | n/a | n/a | Perfil org | README categorías | §8 |

### 2.2 Productos

| ID | Nombre | Repo / local | Ciclo | Tech | Comercial | Actual | Siguiente | Evidencia |
|----|--------|--------------|-------|------|-----------|--------|-----------|-----------|
| `dakinis-core` | **Dakinis One** | `…/dakinis-core` · `platform/core` | Active | Prod | Pilot gratis | `#21` ES256 · `#22`–`#25` Settings/invite/sucursales/audit | Walkthrough DEV-005 · live cond | `B1` `B2` `B10` · DEV-002 |
| `lifeflow` | LifeFlow | `…/lifeflow` · `apps/lifeflow` | Active | Prod | Internal | finance.* · SQLite | Selectivo · no PG sin datos | PORTFOLIO |
| `dakinis-streamautomator` | StreamAutomator | `…/dakinis-streamautomator` · `apps/` + `D:\…` | Active | Prod | Internal | SSO handoff · checkouts divergentes | Dependabot · sync | `B12` |
| `akoenet-client` | AkoeNet FE | `…/akoenet-client` · `apps/akoenet/Client` **NOGIT** | Active | ? | Internal | Capacitor/Tauri | Mapear remoto | PORTFOLIO |
| `akoenet-backend` | AkoeNet BE | `…/akoenet-backend` · `apps/akoenet/Server` **NOGIT** | Active | ? | Internal | vs `D:\AkoNet` otro remoto | Unificar remotes | PORTFOLIO |
| `dakinis-chat` | Dakinis Chat | `…/dakinis-chat` · `apps/messenger` | Review | ? | Internal | Solape AkoeNet | Diferenciar o aparcar | PORTFOLIO §7 |

### 2.3 Device / desktop

| ID | Nombre | Repo / local | Ciclo | Tech | Comercial | Actual | Siguiente | Evidencia |
|----|--------|--------------|-------|------|-----------|--------|-----------|-----------|
| `dakinis-os` | Dakinis OS | `…/dakinis-os` · `dakinis-os/` | Milestones | GHCR | n/a | Kinoite/BlueBuild · cosign | Layer Desktop/Agent | §7 device |
| `dakinis-desktop` | Desktop | `…/dakinis-desktop` · `dakinis-desktop/` | Milestones | Local | n/a | Tauri template | Productizar | §7 |
| `dakinis-device-agent` | Device Agent | `…/dakinis-device-agent` | Milestones | Local | n/a | IPC 0.1 | Ampliar contrato | INTEGRATION-CONTRACTS |
| `NEXUS-Browser` | Nexus Browser | `…/NEXUS-Browser` · `apps/nexus-browser` | Freeze | Scaffold | n/a | Congelado | Definir rol vs Desktop | PORTFOLIO |

### 2.4 Labs / creativo + adyacentes `D:\`

| ID | Nombre | Repo / local | Ciclo | Tech | Comercial | Actual | Siguiente | Evidencia |
|----|--------|--------------|-------|------|-----------|--------|-----------|-----------|
| `dakinis-tabletop` | Tabletop | `…/dakinis-tabletop` · `apps/tabletop` | Low | ? | n/a | ≠ `D:\DND` Flask | Prioridad baja | PORTFOLIO |
| `mythos-regenesis` | MYTHOS | mythos · `D:\Simil Pokemon\…` | Milestones | Local | n/a | v0.2.1-room | Prueba 2 especies | AI Studio |
| `DAKINIS-SETTLEMENT-DIRECTIVE` | Settlement | `…/DAKINIS-SETTLEMENT-DIRECTIVE` · `apps/settlement-directive` | Playtest | Local | n/a | 7DTD overhaul | Playtests | PORTFOLIO |
| `DAKINIS-ASHEN-PATH` | Ashen Path | `…/DAKINIS-ASHEN-PATH` · `apps/ashen-path` | Playtest | Local | n/a | 0.28.x · sin coop | Playtest SP | PORTFOLIO |
| `eclipse` | ECLIPSE | `D:\ECLIPSE Ecos de la libertad` | Playtest | Local | n/a | combate 7.9 | Playtest humano | PORTFOLIO |
| `aesir-of-the-nile` | Aesir | `D:\aesir-of-the-nile` | Milestones | Local | n/a | Godot 4.6 | Loot/anim/EN | PORTFOLIO |
| `dakinis-vault` | Vault | `D:\Dakinis Vault` | Scaffold | Local | n/a | crypto-first | Threat model→motor | inventario-d |
| `dakinis-ai-studio` | AI Studio | `D:\Dakinis AI Studio` | P1 UI | Local | n/a | P0 pipeline OK | UI React | MYTHOS |
| `dakinis-engineering-hub` | Engineering Hub | `D:\Dakinis-Engineering-Hub` | Meta | n/a | n/a | docs/sessions | Registry tras YAML | ENGINEERING-ROADMAP |

### 2.5 Hallazgos

1. **Ya hay plataforma** — no inventar repo “Dakinis Platform”. 
2. **~26 repos / 1 persona** → active / paused / freeze estricto. 
3. **Solape** Chat ↔ AkoeNet. 
4. **OS + Desktop + Agent** = familia IPC; Nexus satélite. 
5. **`dakinis-systems` = orquestador**, no vertedero de código de productos. 

**Modelo:** Polyrepo + orquestación central.

---

## 3. `dakinis-systems` como composición

Objetivo (evolutivo; no mover todo el código ya):

```text
dakinis-systems/
├── architecture/ # o docs/architecture/
├── docs/{architecture,engineering,operations,products,security,governance}/
├── infrastructure/{cloudflare,gateway,docker,railway,monitoring}/
├── ecosystem/
│ ├── registry/ # YAML canónico
│ ├── manifests/
│ └── contracts/ # o link docs/contracts/
├── scripts/{inventory,validation,health,deployment}/
├── .github/workflows/
├── README.md
└── dakinis-systems.code-workspace
```

**No** debe contener copias independientes “fuente” de Core/Auth/… — debe **conocerlos, conectar, probar y coordinar versiones**.

### 3.1 Registry inicial (ejemplo — completar con auditoría)

```yaml
ecosystem:
 name: Dakinis Systems
 architecture: polyrepo
components:
 - id: dakinis-core
 type: product
 category: business
 repository: dakinissystems/dakinis-core
 deployment: railway
 status: active
 dependencies: [dakinis-auth, dakinis-billing, dakinis-shared]
 - id: dakinis-auth
 type: platform-service
 repository: dakinissystems/dakinis-auth
 status: active
 - id: dakinis-billing
 type: platform-service
 repository: dakinissystems/dakinis-billing
 status: active
 - id: dakinis-hub
 type: experience
 repository: dakinissystems/dakinis-hub
 status: active
 - id: dakinis-shared
 type: shared-packages
 repository: dakinissystems/dakinis-shared
 status: active
 # … completar los ~26
```

Informes derivados: repos · servicios · dependencias · deploys · madurez · drift.

### 3.2 Correspondencia GitHub ↔ local (registro, no renombrar aún)

| GitHub | Local tipico | Estado check 27 nov | Acción |
|--------|--------------|---------------------|--------|
| `dakinis-chat` | `apps/messenger` | remoto = `dakinis-chat` ✅ | Alias en registry |
| `NEXUS-Browser` | `apps/nexus-browser` | remoto = `NEXUS-Browser` ✅ | Normalizar ID |
| `dakinis-tabletop` | `apps/tabletop` | canónico | Confirmar |
| `DAKINIS-ASHEN-PATH` | `apps/ashen-path` | canónico | Confirmar |
| `DAKINIS-SETTLEMENT-DIRECTIVE` | `apps/settlement-directive` | — | Confirmar |
| `akoenet-client` / `akoenet-backend` | `apps/akoenet/{Client,Server}` | **apps sin `.git`** | Verificar vs checkouts / `D:\AkoNet` |
| `dakinis-shared` | `packages/` + `D:\dakinis-shared` | 3 árboles | SoT §3.3 |
| `dakinis-core` | `platform/core` | repo propio | — |
| `lifeflow` | `apps/lifeflow` | repo propio | — |

### 3.3 DES — precisión (preferencia actual)

Ante README público que nombra **`dakinis-shared`** como paquetes compartidos:

**Preferido (minimizar cambio):** `dakinis-shared` = **código canónico**, salvo auditoría que demuestre que `packages/` está más consolidado.

```text
dakinis-shared → Package Registry → Core / Hub / LifeFlow / …
```

- Una fuente · productos consumen **versiones publicadas**. 
- **Sin** sync bidireccional. 
- `platform/shared` y el otro árbol → archive o referencia tras **diff** de commits/paquetes. 
- Decisión final solo tras comparar los tres árboles.

*(Mejora ops: hasta el diff, tratar `packages/` del worktree activo como “working copy hacia shared” y documentar en cada PR de DES cuál es el push target.)*

---

## 4. Plataforma realmente compartida (límites)

### 4.1 Identidad unificada · permisos por producto

```text
Dakinis Auth (subject id · sesiones)
 ├── One: roles restaurante
 ├── LifeFlow: roles personales/org
 ├── AkoeNet: roles comunidad
 └── SA: roles workspace
```

Misma persona ≠ mismos permisos. 
**No** forzar Org→Venture→Location de One en LifeFlow. 
IDs de persona comunes + relaciones explícitas producto↔espacio.

**Seguridad (corrección):** el servidor **valida** identidad y **deriva** el contexto de acceso (tenant/membresía) de esa validación. 
**No** confiar en `tenant_id` / `role` arbitrarios enviados por el frontend como única fuente. 
JWT puede *transportar* claims; la autorización efectiva se confirma en backend (y en workers/exports/search). 
Cond 2: **403 API es el control**; ocultar UI es UX, no seguridad.

### 4.2 Billing compartido · planes independientes

```text
Billing: catalog · subscriptions · Stripe · invoices · metering · entitlements
 → One / LifeFlow / SA / AkoeNet (planes distintos)
```

Tres checks en cada operación sensible (**en backend**):

1. ¿Autenticado? 
2. ¿Permiso del producto? 
3. ¿Entitlement de suscripción?

Billing **no** posee todos los permisos funcionales.

### 4.3 Search

Índices por dominio · filtros tenant · búsqueda global Hub **opcional y autorizada**. 
No una sola DB de búsqueda sin límites.

### 4.4 Notifications

Servicio central **entrega**; el dominio dueño del evento decide significado, destinatarios y preferencias.

### 4.5 Catálogo de servicio (dimensiones)

Responsabilidad · API/contrato · datos poseídos · tenancy · authn/authz · REST/eventos/colas · dependencias · fallos · observabilidad · escala · deploy/rollback.

---

## 5. Hub — núcleo de experiencia

No solo lanzador. Consola personal — **en este ciclo solo Mi día + 2 widgets One**. 
Criterio UX: en ≤5 s responder *qué pasa · qué requiere atención · qué puedo hacer ahora*.

| Prioridad | Módulo | Estado ciclo |
|-----------|--------|--------------|
| **Hecho** | Mi día ops center | Hub `#9` · jerarquía + alertas por severidad `[tested]` |
| **Hecho** | Widget inventario | Hub `#10` · Internal `#6` · deep-link `/app/inventario` |
| **Hecho** | Widget operaciones | Hub `#10` · deep-link `/app/ventas` |
| **Hecho** | Invite → One | Hub `#11` CTA tras accept |
| Smoke | Deep links + cards en prod | DEV-005 |
| Backlog | Workspace · Apps · Actividad · Inbox · Account | Después del recorrido One |
| Más adelante | Agenda · Search global · Assistant · 6 productos | No en este ciclo |

**Prioridad:** Mi día + One — no seis integraciones. Estado: código `[tested]` · login browser `[verified]` · smoke walkthrough ⬜.

---

## 6. Madurez en tres ejes

| Eje | Escala |
|-----|--------|
| Ciclo de vida | Planned → Active → Paused → Deprecated |
| Verificación técnica | Local → CI → Staging → Production verified |
| Validación comercial | Internal → Pilot → Customer validated → Paying |

Semáforo único 🟢🟡 = insuficiente. Toda celda con **evidencia + fecha**.

Público README: distinguir **Shared Identity/Billing/Search/Experience** *disponible* vs *planificado* — no vender madurez comercial por smoke de plataforma.

---

## 7. Portfolio — decisiones

| Proyecto | Decisión |
|----------|----------|
| Dakinis One | Desarrollo **principal** |
| Hub | Desarrollo compartido (experience) |
| Auth · Billing · Core · Internal | Prioridad plataforma |
| DES | Consolidación SoT |
| LifeFlow / SA | Mantenimiento + evolución selectiva |
| AkoeNet | Mantener + **diferenciar** vs Chat |
| **Dakinis Chat** | Resolver solape con AkoeNet (aparcado o capa messaging compartida) |
| OS | Hitos |
| Desktop + Agent | Integración gradual con OS |
| Nexus Browser | Congelar features hasta estrategia |
| Tabletop | Prioridad baja |
| MYTHOS / Settlement / Ashen | Hitos / playtest · cupo 15% |

### Chat vs AkoeNet

| Producto | Diferenciador propuesto (a validar) |
|----------|-------------------------------------|
| AkoeNet | Comunidades · servidores · voz · bots · grupos |
| Dakinis Chat | Mensajería personal / DM entre identidades Dakinis |

Si Chat solo reproduce AkoeNet → aparcar o absorber. 
Opcional: contratos messaging compartidos + frontends distintos — **no** dos roadmaps sin razón comercial.

### Device family

OS (imagen) · Desktop (shell) · Agent (IPC) · Nexus (independiente, integra si hay justificación). 
Registro de compatibilidad: versión imagen / shell / IPC / motor · IPC versionado · permisos mínimos · firmas · updates · recovery. 
**No** bloquear lanzamiento comercial de One.

### README público — categorías sugeridas

| Categoría | Elementos |
|-----------|-----------|
| Business | One, LifeFlow |
| Creators & Communities | SA, AkoeNet |
| Shared Platform | Hub, Auth, Billing, AI, Search, Notifications, Knowledge, DES |
| Desktop & Emerging | OS, Desktop, Nexus |
| Labs & Games | MYTHOS, Tabletop, Settlement, Ashen |

---

## 8. Validación comercial One (paralelo)

Captación → alta → configuración → uso real → seguimiento → conversión. 

KPIs: onboarding time · activación · uso semanal · ops completadas · intervenciones · incidencias · retención · conversión. 

No módulos grandes hasta circuito suficientemente probado. Seguridad = puerta de lanzamiento; piloto **en paralelo**.

---

## 9. Gobierno GitHub (1 operador)

| Área | Mejora |
|------|--------|
| Branch protection | `main` protegido |
| PR | Obligatorios + CI verde (sin 2º reviewer artificial hasta haber equipo) |
| Actions | Workflows reutilizables |
| CODEOWNERS | Por componente |
| Dependabot / secret & code scanning | Activo |
| Releases / Environments | Staging ≠ prod |
| Packages | Publicación versionada DES |
| Permissions | Mínimo necesario |

**Engineering Hub:** módulo *Repository & Architecture Registry* (lectura/diagnóstico) **después** del YAML registry — no otro sistema enorme antes.

---

## 10. Roadmap de desarrollo (reescrito)

Arquitectura/repos **no** bloquean features que ya se pueden implementar. 
Dividir:

| Trabajo | Prioridad en desarrollo |
|---------|-------------------------|
| No perder código (worktrees, AkoeNet NOGIT) | **P0** |
| Auth revoke · RBAC API · tenant isolation · audit · UNIQUE SQL | **P0** |
| Flujo funcional One E2E | **P0** |
| Hub↔One (Mi día + 2 widgets) | **P1** |
| Staging mínimo | **P1** |
| Unificar DES | Cuando afecte al desarrollo |
| Chat vs AkoeNet | **P2** (salvo dependencia) |
| Registry auto 26 repos / arquitectura definitiva | **P2–P3** |

### Primero — estabilización (DEV-001)

- [x] Revoke / RBAC / audit / Search / UNIQUE — código + tests locales `[tested]` 
- [ ] Revocación Auth **live** (refresh→401) 
- [ ] RBAC **API** 403 + browser (member Settings gate UI `#22` ☑; 403 API ya `[tested]`) 
- [ ] Aislamiento tenants live (API + Search) 
- [ ] Auditoría ops sensibles **live** (código role/stock `#25` ☑) 
- [ ] SQL UNIQUE webhooks live 

### Segundo — Dakinis One (DEV-002) — código cerrado

- [x] Acceso / hospitality / inventario / onboarding B10 
- [x] RBAC UI member (`#22`) 
- [x] Invite path Hub + onboarding cuenta workspace (`#23` + Hub `#11`) 
- [x] Sucursales CRUD (`#24`) 
- [x] Audit role/stock (`#25`) 
- [ ] Smoke browser en walkthrough DEV-005 

### Tercero — Hub (DEV-003) — código cerrado

- [x] Login browser + ES256 JWKS (`#7`) 
- [x] Sidebar / ops center (`#8` `#9`) 
- [x] Widgets Inventario + Operaciones + deep links (`#10` + Internal `#6`) 
- [x] Invite → One (`#11`) 
- [ ] Smoke deep links en prod (DEV-005) 
**No** ahora: agenda global, assistant, search global, 6 productos.

### Cuarto — validación real (DEV-005) — **ahora**

Walkthrough otra persona · autonomía restaurante · incidencias · intervenciones · conversión (sin cobro live aún). 
Guion: `tmp/DEV-005-walkthrough-piloto.md` · Log: `tmp/DEV-005-intervenciones-log.md`.

### En paralelo mínimo

Worktrees seguros · proteger repos críticos · remotes AkoeNet · staging solo si hace falta.

### Cola ops (foto 27 nov tarde)

Smoke 10/10 · Hub login `[verified]` · DEV-002/003 código 🟢 · DEV-005 ready · cond 1/3/5/7 live ⬜ · B6/staging ⏸ · Notifications stream 503 P2

---

## 11. Apéndice — gobierno / límites (referencia, no bloqueo diario)

STATUS / SYSTEMS / OPERATIONS / SECURITY siguen canónicos. 
Usar como **restricciones** al desarrollar; el trabajo diario está en **DESARROLLO ACTUAL** y §10.

### 11.1 Architecture (maestro)

**Principios `[prop]`:** (1) plataforma + productos + experiencia conectada · (2) criterio restaurante 30 días + pago · (3) polyrepo + orquestador · (4) identidad compartida / permisos por producto · (5) Billing compartido / planes por producto · (6) plataforma crece por demanda.

| Capa | Responsabilidad | Hoy |
|------|-----------------|-----|
| Experience & Access | Entrada, SSO, DES | Landing `[impl]` · Hub `[partial]` · Auth SSO `[impl]` · DES `[partial]` 3 árboles |
| Shared Platform | Capacidades por contrato | Auth·Billing·Internal·AI·Search·Knowledge·Notifications `[impl]` madurez mixta |
| Independent Products | Dominio propio | One · LifeFlow · SA · AkoeNet · Chat · Tabletop |
| Device & Desktop | Cliente local | OS·Desktop·Agent·Nexus `[partial]` |
| Infra & Engineering | Deploy / obs | CF·Railway·Supabase·Redis·GHA·Sentry |

**Flujos C4 `[prop]`:** login+tenant Hub · operación One (venta/stock→Mi día) · suscripción checkout→webhook→entitlement. 
**Hub:** Mi día ops + widgets One `[tested]` · login browser `[verified]` · Workspace/Apps/Inbox backlog · smoke walkthrough ⬜. 
**Promoción canónica:** un PR docs cuando DES + Chat/AkoeNet + suplente estén decididos.

### 11.2 Platform boundaries

**Regla:** un dueño de dominio; resto por contrato; no tablas compartidas entre productos.

| Servicio | Hace | No hace | Datos / notas |
|----------|------|---------|---------------|
| Auth `[impl]` | Identidad, JWT, refresh/revoke, SSO handoff | Permisos de negocio · planes | `dakinis_auth.*` |
| Billing `[impl]` / entitlements `[partial]` | Catálogo, checkout, webhooks, idempotencia | RBAC producto · UX TPV | `billing.*` · checks: authn→permiso→entitlement |
| Internal `[impl]` | S2S, Hub attention, admin workspaces, dual-key | UI · IdP usuario | `DAKINIS_INTERNAL_SERVICE_KEY` (+ PREVIOUS) |
| Hub `[partial]`→`[tested]` Mi día | Experiencia, ops center, widgets One, invites | Lógica dominio One/SA | Smoke DEV-005 |
| Core / One `[impl]` | Hospitality, TPV, inventario, CRM, sucursales, audit role/stock | Auth IdP · cobro Stripe | Walkthrough DEV-005 |
| Search | Índices + tenant filter | DB de cada producto | |
| Knowledge | Docs/embeddings | Memoria chat producto | |
| AI | Gateway chat/coach | Políticas de negocio | |
| Notifications | Entrega | Quién recibe (dueño = dominio evento) | |
| DES `[prop]` | Código canónico preferido `dakinis-shared` | Sync bidireccional | Productos consumen versiones publicadas |

### 11.3 Product portfolio

| Categoría | Productos | Política |
|-----------|-----------|----------|
| Negocio principal | **Dakinis One** | Máxima · piloto Copérnico |
| Experiencia | Hub · Landing | Mi día primero |
| Plataforma | Auth, Billing, Internal, DES, AI, Search, Knowledge, Notifications | Solo por necesidad |
| Independientes | LifeFlow, SA, AkoeNet | Selectivo · máx. 1–2 activos |
| Revisar solape | Chat vs AkoeNet | Diferenciar o aparcar Chat |
| Device | OS, Desktop, Agent, Nexus | Hitos · no bloquea One |
| Labs | MYTHOS, Tabletop, Settlement, Ashen, Eclipse… | ~15% |
| Experimentos | Firenze, Beatrellis, fitness… | Congelar |

**Piloto One:** Captación→Alta→Config→Uso→Seguimiento→Conversión. KPIs: onboarding, activación, uso semanal, ops, intervenciones, incidencias, retención, conversión. Hoy: gratis · 0 pago · B6 ⏸. 
**Chat vs AkoeNet:** AkoeNet=comunidades/bots/voz · Chat=DM personal (hipótesis) — confirmar o aparcar. 
**Esfuerzo:** One 60 · indep. 20 · juegos 15 · exp. 5.

### 11.4 Data ownership

| Dominio | Dueño | Store | Consumidores |
|---------|-------|-------|--------------|
| Identidad/sesión | Auth | `dakinis_auth` | Todos (JWT) |
| Suscripción/cobro | Billing | `billing` | Core/Hub entitlements |
| Hospitality/One | Core | `core` / tenant | Hub, AI |
| Hub attention (fuente de verdad) | **Internal** (Hub solo presenta) | facades / meta | Hub UI |
| Búsqueda | Search | índices | Hub/productos |
| Knowledge | Knowledge | `knowledge` | AI/Hub |
| Notificaciones | Notifications | **persistencia durable + cola** (Redis ≠ única fuente de verdad) | Productos emiten |
| LifeFlow | LifeFlow | SQLite/PG propio | Hub deep-link |
| SA | StreamAutomator | SA DB | Hub SSO |
| AkoeNet | AkoeNet BE | AkoeNet DB | Client |

Aislamiento: identidad validada en servidor → contexto tenant/membresía **derivado** (no “JWT filtra” como garantía única) · cond 1 live ⬜ · workers/export/search mismos controles. Audit: `tenant_audit_logs` mig 062. 
**No:** DATABASE_URL cruzado · search global sin authz · Billing dueño de RBAC · confiar en tenant/role del body del cliente.

### 11.5 Integration contracts

**Presentes:** gateway rutas · `docs/contracts/payroll.json` · `desktop-agent-ipc.json` v0.1 · OpenAPI por servicio (completar).

| ID | Entre | Mínimo |
|----|-------|--------|
| AUTH-JWT | Auth→todos | identidad: `sub`, `sid`, TTL · **autorización efectiva** se confirma en cada producto (no tratar claims tenant/role como única verdad) |
| AUTH-SSO-HANDOFF | Hub→producto | código one-time / redeem |
| BILLING-ENTITLEMENT | Billing→productos | plan, status, flags |
| BILLING-WEBHOOK | Stripe→Billing | UNIQUE event id |
| HUB-ATTENTION | Internal→Hub | Mi día items + actions |
| HUB-WIDGET | Producto→Hub | registro + permisos + degradación |
| SEARCH-QUERY | Cliente→Search | tenant from JWT |
| NOTIFY-EMIT | Producto→Notifications | event + política destinatarios |

Smokes borde: `smoke-circuit-health.ps1` · `smoke-commercial-circuit.ps1` · tests cond Auth/Billing/Search/Core. 
Breaking = major + dual-run (p. ej. `*_PREVIOUS`).

### 11.6 Engineering roadmap

**Canónico de trabajo = §10 + DESARROLLO ACTUAL.** 
Hecho reciente: smokes · Hub/One código DEV-002/003 · login Hub `[verified]` · MFA · inventario. 
Operador: **DEV-005 walkthrough** · live conditions 1/3/5/7 · suplente. 
Merge: PRs de feature ya en main; docs/ops cuando toque lote.

### 11.7 Repository registry (resumen)

`architecture: polyrepo` · org `dakinissystems` · ~26 repos · 1 miembro. 
Catálogo detallado = **§2**. Riesgos P0: `apps/akoenet` NOGIT · DES 3 árboles · SA checkouts divergentes · Chat `review`. 
YAML máquina: mantener `tmp/B-repository-registry-draft.yaml` solo para automatización futura; la lectura humana es §2 + esta sección.

### 11.8 Antes de reunificar código — inspeccionar

| Componente | Qué verificar |
|------------|---------------|
| core | Dominios, API, tenancy |
| auth | SSO, JWT, revoke, user relations |
| billing | Planes, webhooks, entitlements |
| hub | Widgets, integraciones |
| shared | Paquetes, versiones, duplicados |
| chat ↔ AkoeNet | Intención vs solape |
| OS/Desktop/Agent | Contratos IPC |

### 11.9 Ocho condiciones + runbook live (contenido)

Circuito smoke prod **10/10** post Auth #4.

| # | Condición | Código | Verificado | Siguiente |
|---|-----------|--------|------------|-----------|
| 1 | Tenant A ≠ B | Core/Search/Internal | 🟡 Search tests 7/7 | Live cross-tenant |
| 2 | Rol sin permiso | Core rbac + B2 | 🟡 rbac 4/4 | Browser rol |
| 3 | Sesión revocable | Auth revoke | 🟢 #3+#4 · Railway 🟢 | Live refresh→401 |
| 4 | Secreto invalidable | dual-key PREVIOUS | 🟡 Internal #4 | Rotación staging ⏸ |
| 5 | Webhook no duplica | UNIQUE + tests 4/4 | 🟡 mig 004 | SQL vivo |
| 6 | Restore backup | restore script | 🟢 dump local | staging/RPO |
| 7 | Audit admin | mig 062 + tests | 🟡 audit 2/2 | Live audit row |
| 8 | P0 + suplente | incidents P0–P3 | 🟡 docs · suplente ⬜ | Nombrar suplente |

**Live (sin cobro, sin secretos en evidencias):**

1. **COND-001:** dato en tenant A · user B consulta · esperado denegado. 
2. **COND-002:** member Copérnico · ruta admin → 403 / UI oculta. 
3. **COND-003:** login → revoke familia → reusar refresh → **401**. 
4. **COND-005:** `SELECT indexname, indexdef FROM pg_indexes WHERE schemaname='billing' AND tablename='stripe_webhook_events';` — UNIQUE en `stripe_event_id`. 
5. **COND-007:** cash-close · `SELECT action, tenant_id, user_id, created_at FROM tenant_audit_logs ORDER BY created_at DESC LIMIT 5;` 
6. **COND-008:** nombrar suplente (contacto + fecha). 
7. **B9:** Hub login → Mi día stock→inventario · pedido→pedidos.

Staging ⏸ · B6 cobro ⏸.

**Script asistente (público + SQL para pegar):** `scripts/ops-live-pass-sheet.ps1` 
**Bloqueo agente ahora:** Hub sin sesión · MCP Internal apunta a `127.0.0.1:3100` (no prod) · sin SQL billing desde aquí.

---

## 12. Árbol de carpetas local (`D:\dakinis-systems`)

Omitidos: `node_modules`, `.git`, `dist`, caches.

### 12.1 Raíz

```text
D:\dakinis-systems/
├── .github/workflows/
├── .github-org/profile/assets/
├── apps/ # §12.2
├── backups/postgres/
├── dakinis-desktop/{public,src,src-tauri}/
├── dakinis-device-agent/src/server/
├── dakinis-os/{files,modules,recipes}/
├── docs/ # §12.5
├── infrastructure/ # §12.6
├── packages/ # DES working tree — SoT TBD vs dakinis-shared
├── platform/ # §12.3 checkouts de servicios
├── projects/ # §12.7
├── scripts/{lib,platform-scaffold}/
├── tools/{dakinis-mcp,dakinis-scout}/
└── README.md · *.code-workspace
```

### 12.2 `apps/`

```text
apps/
├── akoenet/{Client,Server}/ # sin .git en apps — mapear a akoenet-*
├── ashen-path/{DakinisAshenPath,tools}/
├── dnd-7dtd/
├── fitness-platform/{admin,api,shared,web}/
├── landing/{public,scripts,src}/
├── lifeflow/{api,docs,packages,scripts,web}/
├── messenger/ # = dakinis-chat
├── nexus-browser/ # = NEXUS-Browser
│ ├── apps/{desktop,mobile,web}/
│ ├── engines/{cef,geckoview,webkit}/
│ ├── packages/ · services/
├── settlement-directive/{DakinisColonyOverhaul,Mods,…}/
├── streamautomator/{apps/{api,web},docs}/
└── tabletop/{api,web,docs}/
```

### 12.3 `platform/`

```text
platform/
├── ai/{prompts,src/{agents,rag,routes,workers},tests}/
├── auth/{sql,src,test}/
├── billing/{src,test}/
├── core/{api,web,shared,packages/payroll,data}/
├── hub/{src,test,web}/
├── internal/{src,packages,test}/
├── knowledge/{api,workers/{ingest,embeddings,ocr,…}}/
├── notifications/src/
├── search/{src,test}/
├── services/media/
└── shared/packages/ # ⚠ no-SoT candidato
```

### 12.4 `packages/` (DES tree)

`shared-brand|des|foundation|layouts|ux|…` · `sdk-*` · `domain` · `payroll` · `akoenet-*`

### 12.5–12.7 Docs / infra / projects

`docs/{adr,architecture,company,contracts,domains,evidence,RUNBOOKS,supabase,…}` · STATUS/SYSTEMS/OPERATIONS/SECURITY 

`infrastructure/{cloudflare,docker/{nginx,postgres},gateway/routes,railway}` 

`projects/workspace/{addons×26,desktop,packages,services}` · media-player · studio · experiments · archive 

---

## 13. Worktrees git + workspaces `D:\`

### 13.1 Worktrees registrados (`git worktree list`, 2026-11-27)

**Repo orquestación** (`dakinissystems/dakinis-systems`)

| Path | Branch | HEAD (corto) | Rol |
|------|--------|--------------|-----|
| `D:\dakinis-systems` | `docs/b5-pricing-catalog` | `d91dd56b` | Checkout principal orquestación |
| `D:\dakinis-systems-wt-ops` | `main` | `56a22ae5` | Worktree ops · fichas DEV · este MD |
| `D:\dakinis-systems-wt-theme` | `feat/k-publish-foundation` | `c7d2e89f` | Worktree tema / DES publish |

**Repo Core** (`platform/core` / twin)

| Path | Branch | HEAD (corto) | Rol |
|------|--------|--------------|-----|
| `D:\dakinis-systems\platform\core` | `main` | `a1e5b55` | Core en mono · post-merge `#22`–`#25` |
| `D:\dakinis-core-wt-dev001` | `feat/dev-001-membership-authz` | `a36d817` | Worktree DEV-001 seguridad |

Otros repos en `D:\` (checkout único, no multi-worktree hoy): hub · internal · auth · lifeflow · `dakinis-shared` · `dakinis-streamautomator` · `AkoNet` — todos en `main`.

### 13.2 Workspaces / clones relacionados (no worktree del mismo repo)

| Ruta | Incluir | Nota |
|------|---------|------|
| `dakinis-systems-wt-ops` / `-wt-theme` | Sí | Worktrees orquestación (§13.1) |
| `dakinis-core-wt-dev001` | Sí | Worktree Core DEV-001 |
| `dakinis-shared` | Sí | Candidato SoT DES (clone) |
| `dakinis-streamautomator` | Sí | Comparar con `apps/` (clone) |
| `AkoNet` | Cuidado | Remoto `ChristianDVillar/Akoenet` ≠ org |
| Vault / AI Studio / Engineering Hub | Sí | Secundarios / meta |
| MYTHOS / Eclipse / Aesir / … | Cupo 15% | Labs |
| Steam / Schedule / Nexexora / cursos | No | Fuera de circuito |

---

## 14. Evidencias ops (`tmp/B*`)

Catálogo de sistemas = **§2 de este archivo** (unificado; no hay `tmp/systems/` sueltos).

Circuito / puerta: `B1` Copérnico · `B2` roles · `B6` cobro ⏸ · `B9` Mi día · `B10` onboarding · `B11` smoke · `B12` SA · `B-cond2/3/5/6/7/8` · `B-ocho` · `B-live-runbook` · `B-railway-*` · `B-mfa` · `B-calle-brava` · `B-residual-board` · `B-tmp-coverage-audit`

Auth cond3+CI: #3+#4 en main · Railway 🟢

---

## 15. Notas técnicas (correcciones)

1. Inventario §2: columnas Repo/local mezclan GitHub y disco — usar §3.2 para correspondencia. 
2. Auth: smoke prod ≠ revoke live verificado. 
3. AkoeNet NOGIT = P0 de **seguridad de cambios**, no de feature. 
4. DES: no tocar hasta diff. 
5. Hub: backlog futuro (agenda/assistant/search) fuera del ciclo; Mi día+One widgets ya en main. 
6. Cond 2: exigir **403 API**; UI oculta secundaria (`#22` member Settings). 
7. Congelar Chat/Nexus features hasta decisión (P2).

---

## 16. Conclusión / meta del ciclo

El riesgo mayor **no** es arquitectura insuficiente: es no **validar en persona** el recorrido ya implementado.

**Hecho en código (27 nov):** Hub Mi día ops + widgets One · invite→One · One Settings gate · sucursales · audit role/stock · login ES256 end-to-end. 
**Falta:** walkthrough humano (DEV-005) + live DEV-001 residual + go/no-go antes de DEV-004 / cobro.

**Meta:** usuario entra en One, configura, trabaja, consulta desde Hub, resuelve sin intervención continua. 
Eso informa mejor las siguientes mejoras técnicas y comerciales que otro inventario.

**Merge:** PRs del ciclo ya en `main` (`#22`–`#25` Core · `#7`–`#11` Hub · `#5`–`#6` Internal).