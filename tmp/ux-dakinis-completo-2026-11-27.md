# Inventario UX Dakinis — especificación funcional (temporal)

> **Naturaleza:** MD temporal de **superficies + comportamientos**. Evoluciona de inventario de pantallas a especificación usable para desarrollar y validar.  
> **Fecha:** 2026-11-27  
> **Alcance:** árboles en `D:\` que corresponden a Dakinis Systems y productos.  
> **No** es la arquitectura definitiva ni el controlador de ciclo (eso es `tmp/estructura-dakinis-y-D-2026-11-27.md`).  
> Paths locales solo (sin URLs).

### Responsabilidad documental

| Documento | Contiene |
|-----------|----------|
| `estructura-…md` | Qué construimos · estados DEV · bloqueos · pruebas · siguiente tarea |
| **Este MD** | Superficies · rutas · navegación · funcionalidades · estado UX · contratos |
| `tmp/DEV-*.md` | Comportamiento de una ficha + criterios de aceptación |

### Escala de madurez por superficie (obligatoria)

| Estado | Significado |
|--------|-------------|
| Scaffold | Estructura inicial / placeholder |
| UI Implemented | Interfaz implementada |
| API Integrated | Conectada al backend |
| Functional | Operación completa de punta a punta |
| Tested | Pruebas satisfactorias (local/CI) |
| Production Verified | Comprobada en producción |
| User Accepted | Validada por usuarios (walkthrough) |

Una **ruta existente ≠ funcionalidad terminada**. Cada superficie clave declara Route / UI / API / Functional / Tested / Prod / User.

---

## 0. Mapa de árboles en D:

### 0.1 Worktrees git (multi-checkout del mismo repo)

**Orquestación** (`dakinis-systems`)

| Path | Branch | Rol UX / docs |
|------|--------|---------------|
| `D:\dakinis-systems` | `docs/b5-pricing-catalog` | SoT platform/apps/packages/docs |
| `D:\dakinis-systems-wt-ops` | `main` | Worktree ops · fichas DEV · este inventario UX |
| `D:\dakinis-systems-wt-theme` | `feat/k-publish-foundation` | Worktree tema / DES |

**Core**

| Path | Branch | Rol UX |
|------|--------|--------|
| `D:\dakinis-systems\platform\core` | `main` | One en mono (post `#22`–`#25`) |
| `D:\dakinis-core-wt-dev001` | `feat/dev-001-membership-authz` | Worktree DEV-001 (authz/RBAC) |

### 0.2 Clones / árboles adyacentes (no worktree orquestación)

| Árbol | Rol |
|-------|-----|
| `D:\dakinis-shared` | Checkout DES / shared-* paralelo |
| `D:\dakinis-streamautomator` | Checkout StreamAutomator |
| `D:\AkoNet` | Checkout AkoeNet (también `apps/akoenet` NOGIT) |
| `D:\Dakinis AI Studio` | AI Studio (pipeline + UI) |
| `D:\Dakinis-Engineering-Hub` | Meta engineering (registry, sessions) |
| `D:\Dakinis Vault` | Vault (apps/packages locales) |
| `D:\Simil Pokemon\mythos_regenesis` | MYTHOS: ReGenesis (juego / lab) |
| `D:\Genexus` | Solo PDFs formación · no producto |

Principio UX comercial (WHAT-IS-DAKINIS): **una plataforma · varios productos · experiencia conectada vía Hub + SSO + DES**.  
Golden Path: Landing → Auth/Registro → Hub (Mi día) → Dakinis One → valor → plan.  
Ecosistema (no día 1): LifeFlow · SA · AkoeNet · Tabletop · Messenger · NEXUS.

Criterio Hub (ciclo actual): en ≤5 s — qué pasa · qué requiere atención · qué puedo hacer ahora.  
Hub **coordina**; no compite con One / LifeFlow / StreamAutomator.  
Ciclo actual: Mi día + 2 widgets One; Agenda / Apps / Inbox / assistant = backlog.

### Glosario (ops-center)

| Término | Significado |
|---------|-------------|
| Platform | Auth, Billing, Internal, AI, Knowledge, Search, Notifications, DES — sin dominio de negocio |
| Product | Solución comercial (One, LifeFlow, SA, AkoeNet, Tabletop…) |
| App (launcher) | Herramienta / acceso rápido en Hub; **no** es un Product del ecosistema |
| Widget | Tile Mi día con dato real + deep link a resolución en el producto |
| Attention | Lista priorizada SoT en Internal; Hub solo presenta |
| Severity | Critical · Warning · Info — **no** confundir con estado del ítem |
| Attention status | Open · Acknowledged · Resolved · Snoozed · Expired — Hub filtra acción a open/ack (DEV-006B mínimo) |
| Deep link | Destino interno permitido + permiso en destino + contexto org/ubicación de sesión |
| Shell | Chrome reutilizable (HubShell, hospitality task dock); ≠ módulos de dominio |
| DES | Design Experience System; preferir `dakinis-shared` como canónico |

---

## 1. Experiencia unificada (capa transversal)

### 1.1 Hub — `platform/hub`

**Función:** centro de operaciones personal + lanzador + admin workspace.  
**Coordina; no compite** con One / LifeFlow / SA.

#### Nav: activo vs backlog (ciclo actual)

| Navegación | Estado ciclo | Regla UX |
|------------|--------------|----------|
| Mi día | **Activo** | Visible · enlazable |
| Agenda | Backlog | Ocultar o deshabilitar explícito · **sin** pantallas vacías |
| Actividad | Backlog | idem |
| Analítica | Backlog | idem |
| Informes | Backlog | idem |
| Aplicaciones | Backlog | Distinto de Productos; no confundir launcher con catálogo |
| Productos | Backlog / parcial launch | Launch SSO si existe; no vender como suite completa |
| Administración | **Activo** | Workspace admin |
| Miembros | **Activo** | Invites |
| Plan | **Parcial** | Ver plan; cobro live ⏸ B6 |

**Regla:** backlog no debe llevar a pantallas vacías. Conservar distinción **Aplicaciones ≠ Productos**.  
**Código:** Hub `#12` — `hub-nav-cycle.js` filtra sidebar a `cycle=active` (Mi día); Cuenta intacta; secciones Ecosistema/Apps siguen en scroll de Mi día.

#### Mi día (ops center `#9`–`#10`)

- Header: saludo + «día · centro de operaciones»
- Strip resumen (solo métricas con dato o vacío honesto)
- Atención: severidad Critical/Warning/Info + status Open/… (ver §1.1b)
- Widgets One: Inventario · Operaciones → deep links `/app/inventario`, `/app/ventas`
- Sidebar colapsable + tooltips + preferencia persistida

#### Rutas y madurez (Hub)

| Ruta / superficie | Route | UI | API | Functional | Tested | Prod | User |
|-------------------|-------|----|-----|------------|--------|------|------|
| `/` Mi día | Impl | Impl | Integrated | Partial | Tested | Verified login | ⬜ DEV-005 |
| Widgets stock/ops | Impl | Impl | Integrated | Partial | Tested | ⬜ smoke | ⬜ |
| Deep links One | Impl | Impl | — | Partial | — | ⬜ | ⬜ |
| `/invite/:token` + CTA One | Impl | Impl | Integrated | Functional | Tested | ⬜ | ⬜ |
| `/admin` members | Impl | Impl | Integrated | Functional | Tested | Partial | ⬜ |
| `/admin` plan | Impl | Impl | Partial | Partial | — | Partial | — |
| Agenda / Actividad / Inbox | Scaffold–UI | — | — | No | — | — | Backlog |

#### 1.1b Atención — severidad ≠ estado

**Severidad**

| Severity | Significado |
|----------|-------------|
| Critical | Requiere intervención urgente |
| Warning | Requiere atención |
| Info | Información útil; no necesariamente acción |

**Estado del ítem** (separado)

| Status | Significado |
|--------|-------------|
| Open | Pendiente |
| Acknowledged | Reconocido |
| Resolved | Resuelto |
| Snoozed | Pospuesto |
| Expired | Caducado |

«Correcto / sin pendientes» **no** es una severidad: es ausencia de ítems Open/Warning/Critical, o un Info de contexto (p.ej. calendario vacío).

**Contrato mínimo de un ítem de atención**

`id` · `source_product` · `tenant_id` · `location_id` · `severity` · `status` · `title` · `description` · `created_at` · `updated_at` · `expires_at` · `action_url` · `required_permission` · `last_data_update`

**Regla:** si hay acción, `action_url` apunta a resolución en el producto.  
**SoT:** Internal agrega; Hub presenta; **Core** es fuente de inventario/ops.

#### 1.1c Contrato de widgets (ciclo: 2 One)

| Widget | Deep link | Fuente |
|--------|-----------|--------|
| `core-stock-alerts` | `/app/inventario` | Core `stock.summary` COUNT live → Internal → Hub (DEV-006C) |
| `core-orders-pending` | `/app/ventas` | Core `order.summary` COUNT live → Internal → Hub (DEV-006C) |

**Madurez Mi día widgets One (2026-11-28):** API Integrated → Functional (código) · Tested (unit) · Prod ⬜ smoke · User ⬜  

**Obligatorios en UI**

1. `last_data_update` visible o accesible — Hub card «Actualizado …» cuando hay summary  
2. Estado **loading**  
3. Estado **empty** (sin fingir OK)  
4. Estado **error / servicio no disponible** (Internal/Notifications caídos ≠ “todo bien”) — DEV-006D  
5. **Acción de resolución** (deep link)

**Deep links:** solo destinos internos allowlist · comprobar permiso en destino · org/ubicación desde sesión autorizada (no query confiable).  
**Ubicación:** cambiar sucursal en One no debe dejar Hub mostrando datos de otra.

### 1.2 Landing — `apps/landing`

**Función:** captación y narrativa de productos.

**Rutas:** `/` hero+story · `/productos` · `/productos/dakinis-one|streamautomator|akoenet` · `/servicios` · SEM `/empieza|/deja-excel|/prueba-gratis` · `/hub` redirect · legales ES/EN.  
**Catálogo brand:** One · LifeFlow (Finanzas) · StreamAutomator · AkoeNet · Tabletop (roadmap).  
**Madurez:** prod (polish screenshot Hub / narrativa abiertos).

### 1.3 DES / shared UX — `packages/*` + `D:\dakinis-shared`

| Paquete | UX aporta |
|---------|-----------|
| shared-brand | Productos, temas, tokens, SSO helpers |
| shared-ux | Hub sections, widgets, attention, timeline, i18n · AiMessage/Suggestion/Thinking/Sources/Action |
| shared-layouts | HubShell · AppShell · DashboardTemplate |
| shared-des / design-system | Tokens, motion, patterns · spacing 4–64 · dark/light/high-contrast · Lucide |
| shared-icons / illustrations / charts / loading | Activos visuales · empty states |
| experience-system / design-audit | Auditoría CI y experiencia |

**Acentos producto:** Core/Hub cyan `#2dd4bf` · LifeFlow green `#22c55e` · Tabletop gold `#c9a227` · AkoeNet violet `#7c3aed` · SA blue `#3b82f6`.  
Consumidores: Hub, Core, Landing, LifeFlow (parcial), SA (parcial), Tabletop.  
**Madurez:** foundations/patterns/layouts = impl; charts/algunos components = partial. Core preview `/__des*`.

### 1.4 Auth (IdP) — `platform/auth`

**UX visible:** pantallas de producto (login/OTP/passkey/password-reset); Auth es API `/auth/*`, no SPA grande.  
**Funciones:** register/login password · email OTP · passkeys · refresh/logout · sessions · change/reset · SSO handoff Hub/productos.  
**No es:** permisos de negocio ni planes. **Madurez:** prod.

### 1.5 Billing — `platform/billing`

**UX:** Checkout / Customer Portal (Stripe) · Hub `/admin` plan · Core `/precios` · `/success` · status page servicio.  
**Funciones:** subscribe · manage plan · invoices/usage API · degrade/restore por plan.  
**No cobro live** hasta B6. **Madurez:** partial (gateway live; E2E checkout pendiente).

### 1.6 Internal — `platform/internal`

**Sin UI de usuario final.** Facades Hub: dashboard, attention, widgets, workspaces, invites; proxies Search/Billing/Notifications; rutas worker AkoeNet Assistant.  
Stock alerts → `core-stock-alerts`. **Madurez:** partial.

### 1.7 Notifications / Search / AI / Knowledge

| Sistema | UX usuario | Función | Madurez |
|---------|------------|---------|---------|
| Notifications | Inbox Hub · campanas producto (p.ej. LifeFlow) | Email (Resend) · in-app · push adapters; SSE Hub 503 P2 | partial |
| Search | ⌘K Hub / palettes producto (si cableado) | Índices tenant / pgvector; degrada si falta índice | partial |
| AI | Copilot One · coach LifeFlow · Global AI Hub | `/v1/chat` · `/v1/lifeflow/coach` · RAG vía Knowledge | prod tech; quotas/tools gated |
| Knowledge | Hub Knowledge/Help · help productos | Browse/search docs tenant · ingest/OCR/embeddings ops | partial (ingest masivo open) |

---

## 2. Dakinis One (Core) — `platform/core`

**Para:** empresas / locales / hospitality.  
**Función:** CRM, ventas, inventario, restaurante, WhatsApp, settings, billing summary.

### 2.0 Relación App shell ↔ Hospitality shell

| Capa | Rol |
|------|-----|
| **App shell** (`/app/*`) | Navegación general del negocio |
| **Hospitality shell** (`?task=` + dock) | Entorno operativo de restaurante (sala/cocina/…) |
| **Dominio** | Ambos consumen **los mismos** módulos y reglas (un Inventario, no dos CRUDs) |

**Nombres a unificar (evitar confusión usuario):** Ventas ↔ Pedidos ↔ Operaciones (widget Hub) ↔ Caja — documentar sinónimos en UI/copy; no inventar flujos paralelos.

**Tablet / táctil:** Alt+1…6 útil en desktop; **no** única navegación en sala/cocina — touch targets y dock visibles (criterio DEV-006F / P1).

### 2.1 App shell — rutas y madurez

| Ruta | Función | Route | UI | API | Functional | Tested | Prod | User |
|------|---------|-------|----|-----|------------|--------|------|------|
| `/app/dashboard` | Tablero / onboarding | Impl | Impl | Integrated | Partial | Tested | Partial | ⬜ |
| `/app/crm` | Clientes | Impl | Impl | Integrated | Partial | — | Partial | ⬜ |
| `/app/ventas` | Ventas / pedidos (widget Operaciones) | Impl | Impl | Integrated | Partial→Func | Tested | ⬜ smoke | ⬜ |
| `/app/inventario` | Stock (widget Inventario) | Impl | Impl | Integrated | Partial→Func | Tested | ⬜ smoke | ⬜ |
| `/app/reportes` | Informes | Impl | Impl | Partial | Partial | — | — | — |
| `/app/whatsapp/*` | Conversaciones / templates / AI | Impl | Impl | Partial | Partial | — | — | — |
| `/app/settings` | Admin/owner/manager only `#22` | Impl | Impl | Integrated | Functional | Tested | ⬜ | ⬜ |

### 2.2 Hospitality shell

| Task | Módulo | Misma regla de dominio que |
|------|--------|----------------------------|
| sala / floor | Mesas / comandas | ops / ventas |
| cocina / kitchen | Cocina | ops |
| inventario / stock | Inventario (+ sub) | `/app/inventario` |
| delivery | Delivery ops/config | ops (stubs canales) |
| caja | TPV / cash-close | ventas / cobro |
| config | Carta, fiscal | settings subset |

Deep-links: `?task=…&sub=…`  
SLO docs: abrir mesa &lt;2s · cobrar &lt;15s · escaneo &lt;1s · cerrar caja &lt;30s.

### 2.3 Settings (admin)

- Onboarding B10 (empresa · empleados→Hub · carta · inventario · venta)  
- Datos negocio · billing · portal · marketplace · **sucursales CRUD `#24`**  
- Equipo: CTA Hub Miembros + alta local pruebas  
- Restaurant block si hospitality  

### 2.4 Matriz de experiencia por rol (propuesta → formalizar DEV-006A)

| Funcionalidad | Owner | Manager | Staff |
|---------------|-------|---------|-------|
| Mi día (Hub) | Sí | Sí | Sí |
| Inventario | Total | Asignado | Consulta / op autorizada |
| Settings | Sí | Según permisos | **No** (UI+API) |
| Equipo / invites | Sí | Según permisos | No |
| Caja | Total | Según permisos | Según asignación |
| Reportes | Total | Según permisos | Según permisos |
| Ventas / ops | Total | Según permisos | Según asignación |

UI oculta ≠ autorización. **API 403** es la fuente de verdad.  
**Pendiente:** selector org/ubicación multi-tenant (gap ya listado; P1 post DEV-005).

### 2.5 Marketing / legal / portal / verticales

`/` · `/precios` · `/success` · `/portal/:slug` · legales · verticales `/sistema/*` · `/__des*` · Ctrl+K.

### 2.6 Seguridad UX reciente

- Member no ve Settings · Audit: cash-close · user create/role · stock adjust (`#25`)  

**Madurez global One:** partial→prod ops (shell/TPV/CRM shipped; piloto Copérnico).

---

## 3. LifeFlow — `apps/lifeflow` (prod finance.dakinissystems.com)

**Para:** personas / freelancers · life OS financiero.  
**Auth:** `/login*` · `/auth/hub-sso` · `/onboarding` · `/legal/:docKey`.

**Pilares nav:** Hoy `/` · Futuro `/planificacion/mi-plan` · Metas · Escenarios `/lifeflow` (premium) · Patrimonio · Perfil `/config`.

| Área | Pantallas |
|------|-----------|
| Finanzas | movimientos · presupuesto · patrimonio · portfolio · resumen mes/año · suscripciones |
| Planificación | calendario · metas · obligaciones · mi-plan · logros · mudanza · planificador · insights |
| También | `/nomina` · importar · categorías · banco · ⌘K · coach AI panels |
| Score / coach | dashboard + tips · financial health |

**Funciones:** gasto · presupuestos · patrimonio · metas · obligaciones · nóminas · escenarios/simulaciones · import · banca · score.  
**DES:** AppShell `product="lifeflow"` · acento verde. **Madurez:** prod (SQLite→PG partial).

---

## 4. StreamAutomator — `D:\dakinis-streamautomator` (+ `apps/streamautomator`)

**Para:** creadores · automatización de stream.  
**Marketing:** `/` · `/pricing`. **Auth:** `/login` · `/auth/hub-sso|/callback`.

| Capa | Rutas / UX |
|------|------------|
| App | `/dashboard` · `/schedule` · `/templates` · `/media` · `/messages` · `/todos` · `/stream-ideas` · `/suggestions` · `/stream-timeline` · `/bits` · `/settings` · `/profile` |
| Creator | `/director` · `/automation` · `/creator/analytics` · `/creator/campaigns` |
| Admin | `/admin` (overview · users · support · notifications · platforms · payments · alerts) |
| Público | `/streamer/:username` · embeds · OBS overlays `/overlay/:type|roulette|poll` · `/akoenet/connect` · legal/FAQ |

**Funciones:** programar streams · templates · media · Discord/social auto · director/rules · campaigns · analytics · página pública · overlays OBS · Twitch bits.  
**DES:** acento azul SA. **Madurez:** partial/beta.

---

## 5. AkoeNet — `D:\AkoNet` (+ `apps/akoenet` NOGIT)

**Para:** comunidades · chat + desktop workspace.  
**Rutas:** `/` Home · `/messages` · `/server/:serverId` · `/workspace` · `/workspace/:addonId` (+ AddonRoutes dinámicas) · `/admin` · auth/register/invite · Twitch callback · `/download` · `/status` · legal.  
**Shells:** Tauri / Capacitor · dock · command-palette · activity-center · ServerSidebar · DirectMessagesSidebar · LandingMarketingNav · VoiceSidebarUserControls · useDesktopLayout.

**Funciones:** servers/channels · DMs · invites · admin · downloads desktop/mobile · Assistant modules (Guardian/Welcome/AI/Streamer/Knowledge/Automation — scaffolds ≠ todos live) · media mini-player.  
**DES:** acento violeta · addons alineados con `projects/workspace` catalog.  
**Riesgo ops:** Client/Server locales sin remoto git unificado (P0). **Madurez:** partial/beta.

---

## 6. Dakinis Chat (Messenger) — `apps/messenger`

**Estado:** alpha RC ~0.1.1 · review / solape AkoeNet · no security-approved.  
**UX:** BottomNav Chats · Contactos · Social · Ajustes; conversation list+pane; presence/Pulse/Buzz; Connect QR; groups; calls overlay; QuickSwitcher; privacy/moderation.  
**Funciones:** 1:1/group · presence · Pulse · Buzz · media/stickers/voice · calls (allowlist) · Spotify/YouTube activity · push.  
**DES:** docs propias `07-ux-ui` / `08-design-system` · Auth IdP shared.  
**Decisión portfolio:** diferenciar o aparcar (no dos roadmaps).

---

## 7. Tabletop — `apps/tabletop`

**Estado:** MVP / roadmap brand · prioridad comercial baja.  
**UX (tab shell BottomNav):** Ficha · Combate · Hechizos · Arsenal · Más → campaña · dados · sesión · inventario · combos · compendio · creation wizard · auth/legal.  
**Funciones:** fichas D&D-ish SRD · combate · spells · gear · dados · campaña · PDF export · Hub SSO.  
**DES:** acento oro. **Madurez:** partial/MVP (SQLite→Supabase open).

---

## 8. Device family + Workspace + NEXUS

| Proyecto | Path | UX / funciones | Madurez |
|----------|------|----------------|---------|
| Dakinis OS | `dakinis-os` | Imagen atómica Fedora/Kinoite (BlueBuild); chrome = Plasma; OOBE vía Desktop | partial Alpha 0.3 |
| Desktop | `dakinis-desktop` | Shell Tauri «Hub on desktop»: OOBE welcome→account→privacy→ready; CTAs Abrir Hub · Estado dispositivo · Privacidad | planned/scaffold |
| Device Agent | `dakinis-device-agent` | Invisible; IPC `health.ping` · `sysinfo.summary` · `privacy.get|set` | partial v0.1 |
| Workspace | `projects/workspace` | 26 addons sobre Desktop Runtime: Core (palette, activity, dashboard, marketplace, settings) · Productivity · Developer · Stream · Media · Entertainment · System; dock/launcher | planned/scaffold (AkoeNet hospeda subset) |
| NEXUS Browser | `apps/nexus-browser` | Tabs/windows · bookmarks/history/downloads · profiles+private · filters/DoH · PiP · `aether://app/` · workspaces; tiers Free/Plus/Enterprise; sync opcional Auth/Hub/AI | partial Windows internal beta / features freeze |

No bloquean One comercial.

---

## 9. Labs / adyacentes / juegos

| Proyecto | Path | UX / funciones | Madurez |
|----------|------|----------------|---------|
| Vault | `D:\Dakinis Vault` | Unlock/lock · workspaces · credential CRUD · Google CSV import preview · audit/HIBP · TOTP · encrypted export | partial MVP crypto; no secrets reales aún |
| AI Studio | `D:\Dakinis AI Studio` | P0 CLI/API pipeline sprites; **P1 React web no built** (library, frame preview, FPS editor planned) → ZIP `mythos/{id}_idle|attack.png` | pipeline impl; UI planned |
| MYTHOS: ReGenesis | `D:\Simil Pokemon\mythos_regenesis` | Title · world · combat · códice · tienda · opciones/ayuda · bug report · plaza online `?online=1`; WASD/arrows · Z confirm · X menu · C códice | partial ~0.2.1-room |
| Settlement Directive | `apps/settlement-directive` | 7DTD colony overhaul · Colony UI modules | alpha/lab |
| Ashen Path | `apps/ashen-path` | 7DTD class/abilities | parked |
| Fitness Platform | `apps/fitness-platform` | Demo trainer/client SPA+admin (App.tsx) | demo SaaS |
| Studio / media-player | `projects/studio` + media | Scaffolds / skins | lab |
| Engineering Hub | `D:\Dakinis-Engineering-Hub` | Docs architecture/decisions/registry/tasks/sessions · **sin app UI** | process/docs |

---

## 10. Principios UX transversales + criterios comunes

1. **Mi día primero** — apps al final / backlog del Hub.  
2. **Severidad ≠ estado** — Critical/Warning/Info · Open/…/Expired.  
3. **Apps ≠ productos**.  
4. **Deep links** allowlist + permiso + contexto sesión.  
5. **RBAC** UI oculta + **403 API**.  
6. **Onboarding B10** derivados de datos + Hub invite.  
7. **DES** SoT `dakinis-shared`.  
8. **i18n** idioma · fechas · moneda · números (no claves crudas).  
9. **Hub coordina** — no duplica One/SA/LF.  
10. **Golden Path** — ecosistema no día 1.  
11. **Ruta ≠ done** — escala Scaffold→User Accepted.  
12. **Error honesto** — loading/empty/error; nunca falso OK.  
13. **Un dominio, dos shells** — App ≠ Hospitality chrome; mismas reglas.  
14. **Touch** — sala/cocina usables sin solo Alt+n.

### Criterios de aceptación transversales (P1 / DEV-006)

| Área | Criterio |
|------|----------|
| Responsive | Desktop / tablet / móvil según tarea (hospitality = tablet-first) |
| Accessibility | Teclado · foco · contraste · lectores |
| i18n | Locale completo, no solo strings |
| Error states | Recuperables + mensaje claro + no datos stale fingidos |
| Performance | Feedback inmediato; SLOs hospitality medibles |

Scaffolds AI / Knowledge / Search / Workspace **no** se presentan como disponibles al 100 %.

---

## 11. Matriz producto × superficies UX (resumen)

| Producto | Entrada | Núcleo UX | Admin | Madurez |
|----------|---------|-----------|-------|---------|
| Hub | Login IdP | Mi día ops + widgets | Workspace members/plan | partial (~90% tech; widgets ≥2 productos open) |
| One | SSO / login | App + Hospitality + WhatsApp | Settings gated | partial→prod ops |
| Landing | Público | Productos + CTA + SEM | — | prod |
| LifeFlow | SSO Hub | Hoy/Futuro/Metas/Escenarios/Patrimonio | Config | prod (PG partial) |
| StreamAutomator | SSO Hub | Schedule / director / overlays | Admin panels | partial/beta |
| AkoeNet | Auth + invite | Servers/DMs/workspace addons | Admin | partial/beta + NOGIT |
| Messenger | Auth IdP | Chats/Contactos/Social/Pulse | Ajustes | alpha RC · review |
| Tabletop | Hub SSO | Ficha/Combate/Hechizos/Arsenal | — | MVP |
| Auth | API + pantallas producto | Identity/SSO | Sessions | prod |
| Billing | Checkout/Portal | Plan · entitlements | Hub plan | partial |
| NEXUS | Local browser | Browse privacy-first | Profiles | Windows beta / freeze |
| Desktop/OS/Agent | OOBE / Plasma | Hub desktop · privacy IPC | — | Alpha / scaffold |
| Workspace | Addon catalog | 26 addons / dock | Marketplace | scaffold |
| Vault | Unlock local | Credentials / TOTP / HIBP | — | MVP crypto |
| AI Studio | CLI/API | Sprite pipeline | P1 UI planned | pipeline only |
| MYTHOS | Title/world | Combat · códice · plaza | — | prototype 0.2.1 |

### Duplicados / higiene de árboles

| Preferir | También en D: | Nota |
|----------|---------------|------|
| `dakinis-systems` | **wt-ops** (`main`) · **wt-theme** (`feat/k-publish-foundation`) | Worktrees git del mismo repo; menos apps en worktrees |
| `platform/core` (`main`) | **`dakinis-core-wt-dev001`** (`feat/dev-001-membership-authz`) | Worktree Core DEV-001 |
| `apps/streamautomator` | `dakinis-streamautomator` | Dos historias (clones) |
| `apps/akoenet` | `AkoNet` | Remotes distintos |
| `packages` / shared | `dakinis-shared` | DES canónico remoto |
| Hub `src/` | Hub `web/` | `web/` marcado obsolete; nav más rica aún ahí |

---

## 12. Fuentes MD consultadas (paths)

**Master:** `docs\SYSTEMS.md` · `STATUS.md` · `ARCHITECTURE.md` · `OPERATIONS.md` · `inventario-d.md`  
**Company:** `docs\company\WHAT-IS-DAKINIS.md` · `MESSAGING.md` · `STRATEGY.md` · `sales\PRODUCT_PHILOSOPHY.md`  
**Core UX:** `docs\platform\core.md` · `docs\domains\hospitality\ux.md` · `docs\domains\crm\overview.md` · `docs\architecture\command-palette.md` · ADR-012/014/015/016  
**Platform READMEs:** `platform\hub|auth|billing|internal|ai|search|knowledge|notifications\README.md` · ADR-004/005/008/011  
**DES:** `D:\dakinis-shared\README.md` · `experience-system\README.md` · packages shared-*  
**Productos:** LifeFlow `docs\PRODUCTO.md` · `FINANZAS.md` · ADR-006; SA `docs\USER-GUIDE.md` · `GUIA-USUARIOS.md`; Messenger `docs\07|08|15*.md`; Tabletop README · ADR-007; Landing TEMP; AkoeNet `docs\AKOENET-ASSISTANT.md` · `GUIA_PUBLICA.md` · `ESTRUCTURA_*.md`  
**Client:** `docs\adr\client-os\*` · `.tmp-readmes\TEMP-dakinis-client-ux.md` · desktop-agent-ipc  
**NEXUS:** `apps\nexus-browser\docs\PRODUCT.md` · `CURRENT-STATUS.md` · `ROADMAP.md` · `PRIVACY.md`  
**Vault/Studio/MYTHOS:** Vault `docs\*` · AI Studio `docs\ROADMAP.md` · `SPEC-FUNCIONAL-TECNICA.md` · MYTHOS `PRODUCT-SCOPE.md` · `CONTROLES.md` · `VISION.md` · `ESTILO-VISUAL.md`  
**Ops ciclo:** `tmp\estructura-…md` · `DEV-002|003|004|005*.md` · `DEV-005-intervenciones-log.md` · `B9-hub-midia-browser-checklist.md` · `docs\RUNBOOKS\circuito-comercial.md` · ADR-001 · ADR-008 · `PLAYBOOK-NETWORKING.md` · `company\sales\DEMO.md` · `.github-org\profile\README.md` · workspace `CAPABILITIES|DESKTOP-RUNTIME|ARCHITECTURE.md`  

**Código nav:** HubDashboardSidebar · Core AppRouter · LifeFlow AppShell · SA App.js · AkoeNet Client App.jsx / AddonRoutes · brand products.json · shared-ux hub-dashboard · Messenger BottomNav · Tabletop BottomNav  
**Eng Hub:** `D:\Dakinis-Engineering-Hub\README.md`

---

## 13. Contradicciones / gaps documentales (scan MD)

| Tema | Hecho | Riesgo |
|------|-------|--------|
| Widgets ≥2 productos | `STATUS.md` / `inventario-d.md` / circuito-comercial piden widgets de ≥2 productos; DEV-003 + este ciclo = **2 widgets One only** | Mal priorizar SA/LF antes de cerrar smoke One |
| Visión Hub vs ciclo | `ARCHITECTURE.md` mindmap: Admin + Centros IA/Integraciones + muchas apps SSO / inspiración M365–Zoho | Confundir visión largo plazo con UX target del ciclo |
| Severity formal | Narrativa crítico/atención/info/correcto en código + este MD; **sin taxonomía DES** (tokens/colores, escalación, empty≠critical) | Contrato UX Hub frágil |
| Apps ≠ productos | Brand «Dakinis Apps», carpeta `apps/`, nav Hub Aplicaciones vs Productos, API `apps` + `enabledProducts` | Lenguaje fangoso; glosario arriba es la regla del ciclo |
| No hay `docs/hub/ux.md` | Principios repartidos (ADR-008, MESSAGING, estructura §8, este inventario); hospitality sí tiene UX MD | Falta canónico Hub en árbol docs |
| DES SoT | Preferir `dakinis-shared`; packages = mirror; muchos README stubs | Reglas concentradas en `experience-system/README.md` |

Densidad docs UX: `dakinis-systems/docs` + `tmp` alta · `dakinis-shared` DES · Engineering Hub casi sin UX producto.

---

## 14. Backlog UX / funcional (priorización)

### P0 — Para el walkthrough (DEV-005)

- [ ] Validar Mi día con datos reales  
- [ ] Comprobar widgets inventario y operaciones  
- [ ] Validar deep links  
- [ ] Comprobar permisos por usuario  
- [ ] Revisar errores y datos desactualizados  
- [ ] Comprobar invitación y primer acceso  
- [ ] **El piloto entiende la relación One ↔ Hub** (Hub coordina; One opera)

### P1 — Después de DEV-005 (alimenta DEV-006)

- [ ] Taxonomía severidad + status en DES/patterns  
- [ ] Contratos widgets (loading/empty/error/last_update/acción)  
- [ ] Selector multi-tenant / ubicación  
- [ ] Completar onboarding (DEV-004)  
- [ ] Responsive tablet hospitality  
- [ ] Estados vacíos/errores consistentes  
- [ ] Matriz roles formal DEV-006A  

### P2 — Evolución

- [ ] Agenda · Inbox · Actividad · Búsqueda global · Asistente  
- [ ] Widgets otros productos (≥2 en STATUS)  
- [ ] Evolución DES  

### Gaps técnicos residuales

Invite→Core · audit UI admin · Notifications SSE 503 · DES unificar árboles · AkoeNet remotes · Chat vs Akoe · `docs/hub/ux.md` canónico · alinear STATUS con One-only ciclo.

---

## 15. Criterio de evaluación Hub + experiencia unificada

**≤5 s en Mi día**

1. ¿Qué está pasando?  
2. ¿Qué requiere mi atención?  
3. ¿Qué puedo hacer ahora?  

**Walkthrough también evalúa:** ¿el usuario entiende que Hub muestra atención y One es donde se resuelve?  
Conservar ~70–80 % identidad visual oscura + sidebar.  
In-cycle: Mi día + widgets One. Backlog nav: ocultar/deshabilitar, no pantallas vacías.

### Prioridad por producto (orientación, no todo ahora)

| Producto | Foco | Modo |
|----------|------|------|
| Hub | Mi día · alertas accionables · widgets fiables · nav sin vacíos · contexto | **Ciclo actual** |
| One | Hospitality · inventario · caja · ops · onboarding · permisos · tablet | **Ciclo actual** |
| LifeFlow | Hoy / Futuro / Escenarios · obligaciones claras | Selectivo |
| StreamAutomator | Calendario · estado automatizaciones | Mantenimiento |
| AkoeNet | Servers / messages / workspace · ≠ Chat | Mantenimiento |
