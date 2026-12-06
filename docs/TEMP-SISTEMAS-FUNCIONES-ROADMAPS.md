# TEMP — Sistemas, funciones, productos, roadmaps y mejoras Dakinis

> **Temporal** · inventario completo orientado a revisión de producto · **2026-12-04**  
> **Actualización 2026-12-05:** §8. Las tablas de arriba se conservan como foto de esa fecha.  
> **Actualización 2026-12-06:** §9 higiene + OS Cosign · §10 feedback consolidación.  
> No sustituye [`STATUS.md`](./STATUS.md) · [`SYSTEMS.md`](./SYSTEMS.md) · [`RUNBOOKS/circuito-comercial.md`](./RUNBOOKS/circuito-comercial.md) · roadmaps por repo.  
> Complementa [`TEMP-ESTRUCTURA-UX-GTM.md`](./TEMP-ESTRUCTURA-UX-GTM.md).  
> Tras usar: archivar o fusionar hallazgos en STATUS / roadmaps vivos.  
> **Análisis funcional + auditoría código:** [`TEMP-OPORTUNIDADES-FUNCIONALES.md`](./TEMP-OPORTUNIDADES-FUNCIONALES.md) (no reorganiza este inventario; propone mejoras de producto).

**Leyenda madurez:** 🟢 Production · 🟡 Beta · 🟠 MVP · ⚪ Experimental · ⬜ No empezado

---

## 1. Vista del ecosistema

```text
Cloudflare → Gateway (api.dakinissystems.com)
                 │
    Auth · Hub · Landing
                 │
    ┌────────────┼────────────┬──────────────┐
    │            │            │              │
 Dakinis One  LifeFlow   StreamAutomator  AkoeNet
 (Core)                                   Tabletop
                 │
    Billing · Internal · AI · Search · Knowledge · Notifications
                 │
    DES (shared-*) · Browser · Vault · Studio · juegos
```

| Capa | Sistemas |
|------|----------|
| **Edge** | Cloudflare, Gateway |
| **Identidad / cobro** | Auth, Billing |
| **Experiencia** | Landing, Hub, DES |
| **Productos negocio** | Dakinis One (Core) |
| **Productos apps** | LifeFlow, StreamAutomator, AkoeNet, Tabletop |
| **Productos trust / tip** | Dakinis Browser, Dakinis Vault |
| **Platform services** | Internal, AI, Search, Knowledge, Notifications |
| **Dev / experimental** | Studio Mobile, AI Studio, Desktop/OS/Agent |
| **Juegos** | Mythos, Eclipse, Aesir, Settlement, Ashen, Cifras y Letras |

---

## 2. Catálogo de sistemas y funciones

### 2.1 Edge e identidad

| Sistema | Funciones principales | Madurez | Ruta / URL |
|---------|----------------------|---------|------------|
| **Gateway** | Routing, rate limits, prefijos `/auth` `/core` `/billing`… | 🟢 | `api.dakinissystems.com` |
| **Cloudflare** | DNS, WAF, MFA perfil | 🟢 | — |
| **Auth** | IdP, OAuth, JWT (`sub`/`tenantId`/`role`), verify, sesiones revocables | 🟢 | `auth.dakinissystems.com` |
| **Billing** | Stripe checkout, webhooks, subscriptions, portal Hub | 🟡 | `/billing/` · E2E live ⏸ |

### 2.2 Experiencia y orquestación

| Sistema | Funciones principales | Madurez |
|---------|----------------------|---------|
| **Landing** | Propuesta de valor, productos, CTA ecosistema | 🟢 · falta screenshot Hub / Golden Path nítido |
| **Hub** | Mi día, Attention, deep-links SSO, admin miembros, widgets | 🟡 · widgets Core+LifeFlow **PASS** · P0 = contexto org/ubicación |
| **Internal API** | Dashboard Hub, invites, eventos, assistant AkoeNet, dual-key | 🟡 |
| **DES** (`dakinis-shared`) | Brand, layouts, UX Hub, charts, icons, SDK | 🟢 (paquetes) · sync inconsistente entre clones |

### 2.3 Dakinis One (Core) — funciones por dominio

| Dominio | Funciones | Estado |
|---------|-----------|--------|
| **Core Platform** | Multi-tenant / business=local, permisos, config, Ctrl+K | 🟡 |
| **Hospitality shell** | Task Dock Alt+1…6: Sala, Cocina, Inventario, Delivery, Caja, Config | 🟢 |
| **Sala / floor** | Mesas, pedidos, deep-links `?task=` | 🟢 |
| **Cocina / KDS** | Vista cocina | Parcial / evolución |
| **Inventario** | Stock, alertas stock bajo → Hub | 🟢 |
| **Delivery** | Channel Bus, registry, idempotencia; Glovo/Uber **stubs** | 🟢 bus · ⬜ partners |
| **Caja / TPV** | Cobros · `cash_day` servidor (float/arqueo) · localStorage = caché UI | 🟢 · turnos/movimientos ⬜ |
| **CRM** | API v1, contactos/pipeline (mig 057) | 🟢 |
| **Onboarding** | Checklist + CSV carta | 🟢 |
| **Fiscal** | VERI\*FACTU base (060); **no** SIF certificado | 🟡 SQL+UI · revisión normativa |
| **Nómina** | Motor genérico (061), sin tarifas país | 🟢 API · smoke mutante ✅ `scripts/smoke-payroll.ps1` · Core #82/#83 · systems #106 |
| **Audit** | Append-only `meta.audit_logs` (062) | 🟡 |
| **Org model** | Org → Venture → Location (ADR-016 / 058) | 🟢 SQL · seed Calle Brava ⬜ |
| **System Health** | Dependencias agregadas | ⬜ diseño |
| **Realtime** | Pulse polling → SSE → WS | ⬜ roadmap |

Foto 2026-12-04. Inventario de cocina y el corte cerrado el 2026-12-05: §8 y §8.5. Estas filas no se reescriben.

### 2.4 LifeFlow — funciones

| Función | Estado |
|---------|--------|
| Auth JWT multi-usuario + demo | 🟢 |
| Cuentas EUR/ARS/USD | 🟢 |
| Movimientos por categoría | 🟢 |
| Radar proyección 7/30/90 · runway · alertas | 🟢 |
| Pilares Hoy · Futuro · Objetivos · Escenarios · Patrimonio | 🟢 (v6.8) |
| Coach / health score / riesgo | 🟢 |
| Modo mudanza ciudades ES | 🟢 |
| Planes Premium/Pro (copy) | 🟠 sin Stripe enforcement |
| Open banking / OCR nómina real | ⬜ stub / marketing |
| LifeFlow Cloud Engine API | ⬜ |

### 2.5 StreamAutomator — funciones

| Función | Estado |
|---------|--------|
| Calendario multi-plataforma (Twitch, X, IG, Discord) | 🟢 |
| Página pública + embed streamer | 🟢 |
| Overlays OBS / ruleta / quotes | 🟢 |
| Bots Nightbot `!todo` | 🟢 |
| Panel Bits | 🟢 |
| OAuth Google/Twitch | 🟢 |
| Licencias Trial/Mensual/… + Stripe | 🟢/🟡 |
| Admin usuarios | 🟢 |
| Auto-publish · YouTube/TikTok · analíticas · equipos | 🔄 planificado |
| Higiene Dependabot (críticas) | ⚠ deuda |

### 2.6 AkoeNet — funciones

| Función | Estado |
|---------|--------|
| Chat realtime (Socket.IO) | 🟡 |
| Servidores / miembros / roles | 🟡 |
| Cliente web + Capacitor + Tauri | 🟡 |
| SDK HTTP público | 🟠 |
| **Assistant modular** (Guardian, Welcome, AI, Streamer, Knowledge, Automation) | 🟠 scaffolds ≠ todos live |
| Orquestador + permisos + context Redis | 🟠 paquetes monorepo |

### 2.7 Tabletop

| Función | Estado |
|---------|--------|
| App mesa `api/` + `web/` | 🟠 |
| Persistencia Supabase | ⬜ (SQLite hoy) |

### 2.8 Dakinis Browser — funciones (Windows beta)

| Área | Funciones | Estado Packaged |
|------|-----------|-----------------|
| Navegación | Tabs, ventanas, omnibox, zoom, find, print, reader | ✓ |
| Datos | Favoritos, historial, sesión, descargas, import | ✓ |
| Perfiles | Personal / Work, privada | ✓ |
| Privacidad | Trackers/ads, HTTPS-first, GPC, Referer, WebRTC, 3P cookies, CMP, fingerprint, shield | ✓ |
| Listas | Builtin + EasyList opt-in confirm | ✓ · CDN tip ⬜ |
| Rendimiento | Eco/Balanced/Perf, suspend, discard, tasks, power | ✓ |
| Dakinis local | Workspaces etiqueta, Connect Local Preview, Ctrl+K | ✓ · **sin One** |
| Updates | Ed25519 · Dist `no_feed` hasta CDN | ✓ código · ⬜ publish |
| Keyring | Prototipo opt-in | ✓ · P=No |
| Distro | Setup.zip / pack:beta | ✓ · Authenticode ⬜ |
| Linux/macOS/móvil | — | ⬜ roadmap |

### 2.9 Dakinis Vault — funciones

| Función | Estado |
|---------|--------|
| Cifrado IndexedDB, unlock/lock, recovery | 🟢 MVP local |
| CRUD + espacios, import CSV Google, TOTP, audit, HIBP-style | 🟢 |
| Updates firmados anti-rollback | 🟢 |
| Passkeys / Steam Guard | ⬜ investigación |
| Auditoría independiente / dispositivo limpio | ⬜ **bloquea uso como bóveda principal** |

### 2.10 Platform services

| Sistema | Funciones | Madurez | Encender cuando… |
|---------|-----------|---------|-------------------|
| **AI** | `/v1/chat`, coach LifeFlow | 🟢 tech | Cuotas workspace + tool-calling gated |
| **Notifications** | Email / in-app, BullMQ | 🟠 | Un producto envía aviso real (Resend live) |
| **Search** | Índice / pgvector | 🟠 | Un producto consulta el índice |
| **Knowledge** | RAG tenant | 🟠 | Ingest masivo pedido por AI/Hub |

### 2.11 Dev tools / experimental

| Sistema | Funciones | Madurez |
|---------|-----------|---------|
| **Studio Mobile** | Editor CM6, 6 tabs, APK debug; cloud build/terminal ⬜ | ⚪ scaffold |
| **AI Studio** | Pipeline sprites Mythos P0 ✓ · UI React P1 ⬜ | ⚪ |
| **dakinis-desktop / os / device-agent** | Shells Tauri / OS | ⚪ |

### 2.12 Juegos (resumen)

| Proyecto | Siguiente (circuito) | No hacer |
|----------|----------------------|----------|
| Mythos | Prueba 2 Astra/Pyrix/Luphar | Especies/regiones/jefes |
| Eclipse | Playtest combate 7.9 otra persona | Sigilo / misión completa |
| Aesir | Ciclo explorar→botín→mejora | Catálogo grande |
| Settlement | ROADMAP DCRC | Ampliar vehículos antes de base |
| Ashen Path | Aparcar | Coop / contenido |
| Cifras y Letras | Mantener | Features nuevas |

---

## 3. Roadmaps por producto (condensados)

### 3.1 Circuito comercial (plataforma) — único frente hasta cobro

Fuente: [`RUNBOOKS/circuito-comercial.md`](./RUNBOOKS/circuito-comercial.md) · [`STATUS.md`](./STATUS.md)

| Orden | Ítem | Estado |
|------:|------|--------|
| 1 | Validar One (SQLite → live → piloto) | Invite/demo ✅ · feedback/autonomía ⬜ |
| 2 | Seguridad plataforma / evidencia puerta | Parcial · seguir cerrando |
| 3 | Hub contexto rol/org/ubicación | P0 · widgets Core/LifeFlow **no rehacer** |
| 4 | SA Overlay Manager · lockfile API (`read:packages`) | Overlay ✅ guía · lockfile ⏸ ops |
| 5 | Billing **test** + ciclo de vida datos (§11.1 oportunidades) | Test ✅ · Live ⏸ B6 |
| — | Staging | ❌ desestimado (no hito activo) |
| — | Billing E2E live | ⏸ hasta cliente verdadero |

**Esfuerzo mientras 0 clientes de pago:** One 60 % · apps 20 % · juegos 15 % · experimentos 5 %.

**STATUS “próximo foco”:** P0 One validar → seguridad/puerta → Hub contexto → SA overlay/lockfile → Billing test + ciclo vida. **No** Live · **no** staging · **no** widgets Hub.

---

### 3.2 Dakinis One / Hospitality — roadmap implícito STATUS

| Ítem | Prioridad docs | Estado |
|-------|----------------|--------|
| Glovo/Uber partner real | Producto | ⬜ stubs |
| System Health unificado | Media | ⬜ |
| SSE/WS pulse | Plataforma | ⬜ |
| Ctrl+K hits API real | Alta UX | ⬜ |
| Caja `cash_day` servidor (localStorage = caché) | Hecho base | 🟢 · turnos ⬜ |
| KDS / escandallo | Producto | ⬜ en esta foto · el escandallo (coste de insumo, de producción y margen del plato) quedó hecho el 2026-12-05 (§8). El KDS por estaciones sigue sin hacer |
| Nómina país / fiscal certificado | Fuera hasta cobrar | No abrir |
| Stripe 23 | Prohibido ahora | — |

---

### 3.3 LifeFlow — pendientes (TEMP producto)

Fuente: `apps/lifeflow/docs/PENDIENTES-PRODUCTO-TEMP.md` (parcialmente desfasado vs Auth/Hub reales).

| Track | Ítems roadmap-ish |
|-------|-------------------|
| Producto | Stripe Premium/Pro · enforcement límites Lite · pricing in-app |
| Cloud Engine | `POST /v1/score|coach|scenario` · API keys · rate limits |
| Marca | Nombre comercial / EUIPO (si se desliga de Dakinis) |
| Compliance | RGPD LifeFlow · PSD2 real (no stub) |
| Datos | SQLite → Postgres cuando haya datos reales |

---

### 3.4 StreamAutomator — roadmap README

**Hecho:** calendario, pública/embed, overlays, bots, Bits, OAuth, licencias, admin, uploads.

**Planificado:**

- Automatización publicación real  
- YouTube / TikTok  
- Analíticas  
- Plantillas · colaboración equipo  
- Programación avanzada / bulk  
- Media library · API pública  

**Deuda previa a crecer:** ~~Dependabot (críticas/altas)~~ → higiene web/API en `main` 2026-12-06 (§9). Lockfile API ⏸ ops (`read:packages`) — no es bug de producto. **Backlog de implementación del agente: cerrado 6 dic 2026** (STATUS) — ≠ hardening de seguridad ni piloto cerrados.

---

### 3.5 AkoeNet — roadmap público + Assistant

**Público (README):** OpenAPI estable · bot tokens · ejemplo Socket.IO · split backend privado.

**Assistant (AKOENET-ASSISTANT.md):** Guardian · Welcome · AI · Streamer↔SA · Knowledge · Automation — *scaffolds ≠ live*.

**Condición circuito:** no expandir Assistant hasta que la comunidad se use sin él.

---

### 3.6 Dakinis Browser — `apps/nexus-browser/docs/ROADMAP.md`

| Fase | Contenido | Estado 2026-12 |
|------|-----------|----------------|
| 0 Arquitectura | Repo, ADRs, CEF scaffold | ✅ |
| R0 Stabilization | Sandbox, pack UI, tests, keyring decisión | ✅ código · CDN público ⬜ |
| 1 Desktop Windows MVP | Navegación diaria | ✅ Packaged |
| 2 Privacy Core | Trackers, HTTPS-first, GPC, listas… | ✅ árbol · tip CDN ⬜ |
| 3 Performance | Suspend/discard/bench | ✅ |
| Local Preview | Connect / Workspaces / Trust local | ✅ · sin One |
| **Público Windows** | Feed HTTPS, instalador firmado, feedback | ⬜ bloquea |
| 1b Linux/macOS | CEF paridad | ⬜ |
| 4 Android | GeckoView | ⬜ |
| 5 iOS | WKWebView | ⬜ |
| 6 Ecosistema | Auth, sync E2EE, Hub, IA, Enterprise | ⬜ P2 |

Hitos comerciales roadmap Browser: Free → Plus (sync) → Business.

---

### 3.7 Dakinis Vault — orden implementación README

1–8 MVP local (casi cerrado) → 9 PWA/passkeys/Steam Guard (investigación) → **auditoría independiente** antes de uso real.

---

### 3.8 AI Studio — `D:\Dakinis AI Studio\docs\ROADMAP.md`

| Fase | Ítems |
|------|-------|
| P0 Pipeline | ✅ cerrado |
| P1 UI React | Biblioteca, preview, FPS, export |
| P2 IA | ComfyUI, prompts, variaciones |
| P3 Mythos | Contrato load + escena prueba |

---

### 3.9 Studio Mobile — visión / MVP

**MVP 0.1:** shell 6 tabs + CM6 + APK debug ✅  
**Siguiente:** `studio-api`, terminal WS, sync archivos, Auth, LSP remoto, deploy one-tap  
**Visión 2.0:** Developer OS (Hub, agents, marketplace, observability) — no roadmap de cobro.

---

### 3.10 Tabletop / juegos

Sin roadmap comercial SaaS. Seguir tablas del circuito comercial § juegos.

---

## 4. Mejoras posibles **aunque no estén en roadmap**

Criterio: alto impacto en confianza, conversión, operación o deuda, **sin** abrir verticales nuevos (Glovo real, Stripe 23, juegos grandes, Studio OS).

### 4.1 Cross-plataforma (P0 silencioso)

| Mejora | Por qué | Esfuerzo |
|--------|---------|----------|
| Una URL canónica por producto en Landing (matar links Render/404) | Confianza GTM | S |
| Screenshot real Hub + One en Landing | Golden Path ≤30 s | S |
| Recorrido browser documentado: invite Copérnico + venta + stock→Hub | Cierra “código ✓ / nobody used it” | M |
| Cond 5 UNIQUE cobro verificado en DB viva | Puerta 2º negocio | S–M |
| Staging mínimo (Gateway+Auth+Core+Billing+Hub+Internal) | Riesgo R1 | L |
| Suplente nombrado P0 + runbook incidencias ensayado | Cond 8 | S |
| Unificar clones SA/AkoeNet/shared (cuál despliega) | Evita features fantasma | M |
| DES sync script en CI de Hub/One/Landing | Coherencia visual | M |

### 4.2 Dakinis One (fuera de “partners”)

| Mejora | Por qué |
|--------|---------|
| Float de caja en servidor + reconciliación | localStorage pierde multi-dispositivo / turno |
| Empty states + tour 5 pasos primer local | Onboarding sin ti |
| Export CSV ventas/caja del día | Piloto pide “llevarse el día” |
| Impresión ticket / PDF ticket simple | Ops real sin fiscal certificado |
| Modo offline degradado explícito (banner) | Hostelería con WiFi mala |
| Telemetría UX interna (abrir mesa/cobrar tiempos) ya citada en UX.md | Sin System Health completo |
| Roles viewer/demo read-only para dueño que enseña | Piloto |

### 4.3 Hub

| Mejora | Por qué |
|--------|---------|
| Widgets con CTA que abren deep-link One (inventario/ventas) probados a mano | Attention usable |
| “Sin productos conectados” → checklist onboarding | Reduce empty Hub |
| Preferencia de negocio activo clara multi-venture | ADR-016 |

### 4.4 Billing / Auth / compliance

| Mejora | Por qué |
|--------|---------|
| Página “estado del plan” en Hub aunque cobro aparcado | Expectativa clara |
| Reauth para export/borrar org/API keys (STATUS) | RGPD / seguridad |
| Export/borrado cuenta documentado | Antes 2º negocio |
| Email transaccional mínimo (invite aceptada) vía Notifications cuando Resend live | Retención |

### 4.5 LifeFlow

| Mejora | Por qué |
|--------|---------|
| Enforcement Lite sin Stripe (límites locales) | Honestidad freemium |
| Onboarding 3 movimientos demo → radar “ajá” | Activación |
| Alinear docs pendientes (Auth/Hub ya existen) | Menos confusión |

### 4.6 StreamAutomator

| Mejora | Por qué |
|--------|---------|
| Triage Dependabot críticas antes de YouTube/TikTok | Seguridad = GTM |
| Empty calendar → plantilla primer stream | Activación |
| Status página pública “conectado / error token” | Soporte |

### 4.7 AkoeNet

| Mejora | Por qué |
|--------|---------|
| Un solo dominio público estable + health | No 503 histórico |
| Un Assistant módulo **live** (Welcome) antes del catálogo completo | “Discord tiene bots…” demostrable |
| JWT workspace en llamadas prod (STATUS cond 2) | Multi-tenant |

### 4.8 Browser / Vault

| Mejora | Por qué | ¿Roadmap? |
|--------|---------|-----------|
| Publicar feed HTTPS + firmar instalador | Beta pública | Sí (bloquea) |
| Canal feedback externo (form/email) | Testers | Parcial docs |
| About / Setup ya honestos DRM | ✓ hecho | — |
| Traducción ES opt-in (default EN) | Mercado ES | **No** en roadmap · útil GTM ES |
| Comparativa bench publicada (no claim “más rápido”) | Credibilidad | Parcial `bench:compare` |
| Vault: ensayo restauración en PC limpio + paquete auditoría | Uso real | Implícito README |
| No exponer Connect como cloud | ✓ | — |

### 4.9 DX / ops (no usuario final)

| Mejora | Por qué |
|--------|---------|
| `evidence/` con resultados reales de las 8 condiciones | STATUS lo pide |
| Smoke E2E automatizado Golden Path | Bus factor |
| Inventario secretos + 2 rotaciones ensayadas (cond 4) | Parte hecha · cerrar evidencia |
| Quitar CSV/secrets de carpetas producto (Vault ya avisa) | Higiene |

### 4.10 Explicitamente **no** mejorar ahora

- Partners Glovo/Uber reales  
- Stripe 23  
- Fiscal SIF / nómina por país  
- Browser Android/iOS  
- Sync E2EE Browser  
- Studio Developer OS completo  
- Nuevas especies Mythos / coop Ashen  
- Ampliar AI Studio con más gen IA antes de UI P1  

---

## 5. Matriz priorización sugerida (revisión)

| ID | Mejora | Impacto GTM | Esfuerzo | ¿En roadmap? |
|----|--------|-------------|----------|--------------|
| G1 | Billing E2E live | Crítico | M | Sí circuito |
| G2 | Copérnico invite+demo+feedback browser | Crítico | S–M | Sí |
| G3 | Hub widgets reales ≥2 productos | Alto | M | Sí |
| G4 | Landing ≤30 s + assets reales | Alto | S | Sí STATUS |
| G5 | Cond 5/8 evidencia | Alto seguridad | S–M | Sí puerta |
| G6 | Staging mínimo | Alto ops | L | Sí |
| X1 | Caja float servidor | Medio ops | M | **No** explícito |
| X2 | Tour onboarding One | Medio | S | **No** |
| X3 | Dependabot SA críticas | Medio riesgo | M | **No** (deuda) |
| X4 | Browser CDN + Setup firmado | Medio marca | M | Sí Browser |
| X5 | Feedback channel Browser | Medio | S | Parcial |
| X6 | Welcome Assistant AkoeNet live | Bajo–medio | M | Parcial Assistant |
| X7 | Vault restore rehearsal | Bajo–medio trust | S | Implícito |
| X8 | LifeFlow límites Lite locales | Bajo | S | Parcial planes |

---

## 6. Índice de roadmaps / fuentes

| Documento | Alcance |
|-----------|---------|
| [`STATUS.md`](./STATUS.md) | Estado canónico plataforma/productos |
| [`SYSTEMS.md`](./SYSTEMS.md) | Mapa sistemas |
| [`RUNBOOKS/circuito-comercial.md`](./RUNBOOKS/circuito-comercial.md) | Orden GTM hasta cobro |
| [`domains/hospitality/ux.md`](./domains/hospitality/ux.md) | UX One + pendientes shell |
| [`AKOENET-ASSISTANT.md`](./AKOENET-ASSISTANT.md) | Roadmap módulos Assistant |
| [`platform/core.md`](./platform/core.md) | Bounded contexts One |
| `apps/nexus-browser/docs/ROADMAP.md` | Browser fases 0–6 |
| `apps/nexus-browser/docs/CURRENT-STATUS.md` | I/D/T/P Browser |
| `apps/lifeflow/docs/PENDIENTES-PRODUCTO-TEMP.md` | LifeFlow backlog |
| `D:\dakinis-streamautomator\README.md` | SA features + planned |
| `D:\AkoNet\README.md` | Roadmap open-core |
| `D:\Dakinis Vault\README.md` | Orden implementación Vault |
| `D:\Dakinis AI Studio\docs\ROADMAP.md` | P0–P3 sprites |
| `projects/dakinis-studio-mobile/docs/VISION.md` | Developer OS |
| [`TEMP-ESTRUCTURA-UX-GTM.md`](./TEMP-ESTRUCTURA-UX-GTM.md) | UX × GTM por carpeta D:\ |
| [`inventario-d.md`](./inventario-d.md) | Inventario D:\ (nov 2026) |

---

## 7. Preguntas para cerrar esta TEMP

1. ¿Confirmamos que **nada** fuera de G1–G6 se construye hasta cobro (salvo X3 seguridad SA y X4 Browser si es marca paralela)?  
2. ¿Qué mejoras **fuera de roadmap** (X1–X2, X5–X8) entran en un “backlog higiene” de 2 semanas?  
3. ¿Qué roadmaps producto (LifeFlow TEMP, Browser Fase 6) se marcan **congelados** hasta circuito comercial verde?

---

*Generado 2026-12-04. §8 añadido el 2026-12-05. §8.5 cierra el corte de hostelería en Core `main` `052622c`. Actualizar STATUS al cerrar hitos; no tratar este TEMP como fuente de verdad de madurez.*

---

## 8. Hecho 2026-12-05 — inventario de cocina en Dakinis One

Las tablas de §2.3, §3.1 y §3.2 se conservan. Solo apuntan aquí la fila de Billing y la de escandallo. Esto es lo que se mergeó después en `dakinis-core` `main` (`3d4195d`) y lo que se comprobó en `core.dakinissystems.com` (front `index-CzHBy90u.js`).

### 8.1 Arranque del local (mismo día, antes del inventario)

| Qué | Estado |
|-----|--------|
| Un negocio real no recibe el seed de cocina a cantidad 0 (eso disparaba alertas falsas) | [#45](https://github.com/dakinissystems/dakinis-core/pull/45) `2b2cb07` |
| Checklist de empresa alineado con Ajustes · alias `/app/sala` | mismo #45 |
| Limpieza de stock qty 0 sembrado antes de #45 | [#46](https://github.com/dakinissystems/dakinis-core/pull/46) · Ajena, alertas de stock a 0 |

### 8.2 Funciones de inventario

Sin migraciones. El enlace plato-receta vive en `meta.recipeSlug`. Los costes viven en `business.config_json.stockUnitCosts` (slug → euros por unidad de stock).

| Función | Contrato | PR |
|---------|----------|----|
| Plato ↔ receta en la carta | El plato guarda `recipeSlug`. Se puede editar y añadir. | [#49](https://github.com/dakinissystems/dakinis-core/pull/49) `90e9b2a` |
| Descuento al cobrar | 1 unidad de carta = 1 batch. Modo `soft` por defecto (`hospitality.saleDeductMode`). Referencia `SaleDeduct:{orderId}`. Motivo de movimiento `venta`. Si no hay receta, el cobro no se bloquea. | [#47](https://github.com/dakinissystems/dakinis-core/pull/47) `45b4f50` · [#48](https://github.com/dakinissystems/dakinis-core/pull/48) `fc0a3b3` |
| Coste por unidad de insumo | `POST /api/tenant/restaurant/stock/cost` `{ slug, unitCost }`. `null` o vacío borra. Rango 0…1_000_000, 4 decimales. Clave de slug `^[a-z0-9-]{1,64}$`. Negativos y claves raras se descartan. `0` se guarda. | [#50](https://github.com/dakinissystems/dakinis-core/pull/50) `0c5f65a` |
| Coste de un plan de producción | Cantidad × coste unitario. Si a un insumo le falta coste, el total es null y `missing` lista esos slugs. | #50 |
| Coste y margen del plato | 1 plato = 1 batch. La carta muestra `foodCostEur`, o los nombres de insumos sin coste, o que la receta no se conoce. No inventa un margen. | [#51](https://github.com/dakinissystems/dakinis-core/pull/51) `b1d3132` |
| Reposición por ventas | Ventana de 7 días, solo `reason = venta`. Sugiere cubrir el máximo entre el mínimo y lo vendido, menos el stock. Sin ventas no sugiere nada: la alerta de mínimo sigue aparte. | [#52](https://github.com/dakinissystems/dakinis-core/pull/52) `a16be64` |
| Merma | `kind: "merma"` solo en una salida. Motivo `merma`. Una salida sin marca sigue siendo `salida-manual`. Suma de 7 días solo de `merma`. Marcar merma en una entrada responde 400. | [#53](https://github.com/dakinissystems/dakinis-core/pull/53) `3d4195d` |

Motivos que el historial nombra en pantalla: venta, merma, salida, entrada, salida por escaneo, entrada por escaneo.

### 8.3 Comprobado en vivo

| Comprobación | Resultado |
|--------------|-----------|
| Coste/ud en Copérnico | PASS. Guardar Harina `0,001` la quitó de «falta coste»; borrarla la devolvió. El valor de prueba no quedó. |
| Merma en Copérnico | PASS de interfaz (`index-CzHBy90u.js`): al elegir salida aparece «Esta salida es merma» y el botón pasa a «Registrar merma». No se confirmó. El stock no cambió. |
| Descuento al cobrar | PASS en Ajena, pedido `ord_e62635a48aa34ad0`, movimientos `venta`. |
| Reposición y suma de mermas en Copérnico | No aparecen. El historial reciente es una entrada de Harina del 27-11-2026, sin ventas ni mermas en 7 días. |
| Margen del plato en Copérnico | No se pudo ver. La carta tiene 0 platos. El texto está en el mismo bundle. |

### 8.4 Qué se dejó a propósito

| Ítem | Decisión 2026-12-05 |
|------|---------------------|
| Billing E2E (checkout → webhook 200 → `business.plan`) | ⏸ hasta un cliente verdadero. Checkout Live Starter €29 listo, sin pago. `tmp/B6-cobro-prep-evidencia.md` |
| Staging | Desestimado |
| Caja (turnos, movimientos de efectivo) y reposición desde Hub | No se abre hasta que un piloto lo pida |
| Devolver stock al anular un cobro | No hecho |
| Maestro de proveedores / pedido con coste | No empezado. Es el hueco que quedaba en el análisis de inventario después de la merma |
| Glovo/Uber, fiscal certificado, nómina por país, KDS por estaciones | Siguen fuera, como en §4.10 y §3.2 |

La fila «Devolver stock al anular un cobro» y la de proveedores son el corte de `3d4195d`. La anulación se cerró después, con reglas. El proveedor no. Sigue §8.5.

### 8.5 Después de la merma — servicio, día y corte cerrado

`main` `052622c`. Sin migraciones nuevas: la foto vive en el payload del pedido, el medio en `stockUnitCosts`, la recepción en `reference_id` con prefijo `Receipt:`, y la entrega en `deliveredAt`. Una recepción con `receiptKey` usa el id `rcp_{clave}_{línea}` y el segundo envío no suma. Un coste a mano deja `coste-inicial` o `coste-manual` con delta cero.

| Función | Contrato | PR |
|---------|----------|----|
| Anulación | Antes de cocina, restauración por línea (`SaleRestore:{orderId}:{movementId}`), en una transacción, reintentable. Después de cocina, la venta pasa a merma y el stock no se mueve otra vez. `cancelada` responde 409. | [#55](https://github.com/dakinissystems/dakinis-core/pull/55) `5c5b243` · [#56](https://github.com/dakinissystems/dakinis-core/pull/56) `cf2bbc9`. [#54](https://github.com/dakinissystems/dakinis-core/pull/54) `4678404` fue la base y devolvía stock en cualquier anulación |
| Integridad | Solo lectura. Receta inexistente alta, rendimiento > 1 advertencia, plato sin receta o insumo sin coste media, cero sin movimientos baja. Enlaza la carta o la fila | #54, afinado en #55 y [#67](https://github.com/dakinissystems/dakinis-core/pull/67) |
| Foto de la venta | `costSnapshot` en el primer descuento: cantidades, coste unitario, copia de la receta, comida y margen. No se reescribe | [#57](https://github.com/dakinissystems/dakinis-core/pull/57) `0795187` |
| Recepción que valora | Si hay precio, medio ponderado y motivo `compra`. `g`↔`kg`, `ml`↔`l`, caja con factor. Sin precio no cambia el coste | [#58](https://github.com/dakinissystems/dakinis-core/pull/58) `a63ab16` |
| Mesa, agotado, error, ampliación | Mesa de comandas enviadas. Agotado sin ocultar el plato. Error de una línea en cocina. Sumar platos o cantidad, sin bajar y sin cobro | [#59](https://github.com/dakinissystems/dakinis-core/pull/59) `6dacd7e` · [#60](https://github.com/dakinissystems/dakinis-core/pull/60) `7b5a3cb` · [#61](https://github.com/dakinissystems/dakinis-core/pull/61) `6648ddf` · [#62](https://github.com/dakinissystems/dakinis-core/pull/62) `f731fa1` |
| Cierre del día | Entregadas de hoy. Margen solo si cada foto lo tiene. Hasta 2000 comandas; la sala sigue en 80. Reloj `deliveredAt`, si no el alta. Arqueo en el día local, el mismo del fondo. Avisa si la lectura de movimientos no sale de hoy | [#63](https://github.com/dakinissystems/dakinis-core/pull/63) `43e51c5` · [#70](https://github.com/dakinissystems/dakinis-core/pull/70) `cdcd183` · [#71](https://github.com/dakinissystems/dakinis-core/pull/71) `ea9c959` · [#72](https://github.com/dakinissystems/dakinis-core/pull/72) `a9f9d95` · [#74](https://github.com/dakinissystems/dakinis-core/pull/74) `1914207` |
| Merma, compras y producción de hoy | Merma al coste medio de ahora. Compra al precio de la recepción. Producción guarda lo que salió de menos y no descuenta otra vez | [#64](https://github.com/dakinissystems/dakinis-core/pull/64) `8944f85` · [#65](https://github.com/dakinissystems/dakinis-core/pull/65) `61da706` · [#68](https://github.com/dakinissystems/dakinis-core/pull/68) `3fcadac` · [#69](https://github.com/dakinissystems/dakinis-core/pull/69) `1a2500c` |
| Puesta en marcha y lote | Hostelería: receta en cada plato activo y coste en esos insumos. Rinde > 1 exige confirmar que el plato vende el lote. El cobro no divide el batch | [#66](https://github.com/dakinissystems/dakinis-core/pull/66) `32549b3` · #67 `859967a` |
| Media diaria | `sold / 7` junto a la reposición. La cantidad sugerida no cambia. Si las 1000 filas no salen de la ventana, se avisa | [#73](https://github.com/dakinissystems/dakinis-core/pull/73) `24553eb` · #74 |

No se comprobó en Copérnico. La carta sigue en 0 platos y estas pruebas mueven stock, cobro o cierre.

| Sigue cerrado | Por qué |
|---------------|---------|
| Billing E2E | Hasta un cliente verdadero. Checkout Live Starter €29, sin pago |
| Staging | Desestimado el 2026-12-05 |
| Proveedor, pedido, recepción parcial | Cuando un local lo pida. El diseño está en `TEMP-ANALISIS-COMPRAS-VALORACION-2026-12-05.md` |
| Ración, devolución parcial, reembolso | El cobro sigue siendo 1 batch. No hay devolución de una línea ya cobrada ni de efectivo |
| Turnos de caja, KDS por estaciones | Cuando un piloto lo pida |
| Previsión, variantes, versiones de receta, widgets de Hub | No hay datos o no es este corte |

---

## 9. Actualización 2026-12-06 — higiene CI y dakinis-os

§8 no se reescribe. Circuito One / inventario sin cambio de producto.

| Sistema | Cambio | Evidencia |
|---------|--------|-----------|
| Hub | Dependabot + npm audit en CI | [#19](https://github.com/dakinissystems/dakinis-hub/pull/19) |
| LifeFlow | Dependabot + audit | [#4](https://github.com/dakinissystems/dakinis-lifeflow/pull/4) |
| Landing | Dependabot + audit · Copérnico fuera del hero | [#10](https://github.com/dakinissystems/dakinis-landing/pull/10) · [#11](https://github.com/dakinissystems/dakinis-landing/pull/11) |
| AkoeNet | Dependabot + `ws` 8.23.1 | [#6](https://github.com/dakinissystems/dakinis-akoenet/pull/6) |
| Chat | Pins/overrides + soft audit | [#29](https://github.com/dakinissystems/dakinis-chat/pull/29) |
| StreamAutomator | §3.4 deuda Dependabot web/API cerrada salvo lockfile API | ver `TEMP-OPORTUNIDADES` §10.4 / §13 |
| dakinis-os | blue-build@v1.14 · PRs unsigned · Cosign password vacío (CLI) · publish firmado en `main` | [#2](https://github.com/dakinissystems/dakinis-os/pull/2)–[#7](https://github.com/dakinissystems/dakinis-os/pull/7) · [run](https://github.com/dakinissystems/dakinis-os/actions/runs/47597460736) |

**Nota Cosign:** blue-build hardcodea `COSIGN_PASSWORD=""` en `check_signing_files`; claves con password fallan siempre. Firmas con la clave anterior quedan invalidadas.

---

## 10. Feedback consolidación — 2026-12-06

§8–§9 no se reescriben. Inventario de roadmaps de arriba = foto; priorización viva → [`STATUS.md`](./STATUS.md) P0 + [`TEMP-OPORTUNIDADES-FUNCIONALES.md`](./TEMP-OPORTUNIDADES-FUNCIONALES.md) §11.1 / §14.

| Sistema | No rehacer | Siguiente consolidación / evolución |
|---------|------------|-------------------------------------|
| One | Circuito `052622c` (#75–#80) | **P0 validar** (SQLite≠live≠piloto) → luego Procurement si demanda |
| Hub | Mi día + widgets reales + Attention + SSE | **P0 contexto** rol/negocio/ubicación · Overview/Activity = **P2** |
| SA | Calendario/overlays/bots/OAuth | Onboarding · Overlay Manager · Content (≠ Rules Engine) |
| AkoeNet | — | Community Core + JWT/tenant **antes** Assistant |
| LifeFlow | Radar/runway/escenarios | Recurrentes · forecast accuracy · Decision Simulator |
| Browser / Vault | — | Distribución firmada · Privacy Center · Backup/Restore |
| Shared | — | Notifications reales One+Hub · AI contextual · Search útil |
| Lab | OS Cosign OK | Tabletop multi · Studio un ciclo · juegos un circuito |

**Caja:** fuente de verdad = `cash_day` servidor; localStorage = caché UI. Inventarios TEMP antiguos con «solo localStorage» = foto previa — no diseñar turnos sobre ella (§10.2 oportunidades).  
**OS Cosign:** verde ≠ validación independiente de confianza (password vacío blue-build).  
**Veredicto:** P0 ejecución; sin features grandes.
