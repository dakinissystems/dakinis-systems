# TEMP — Sistemas, funciones, productos, roadmaps y mejoras Dakinis

> **Temporal** · inventario completo orientado a revisión de producto · **2026-12-04**  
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
| **Hub** | Mi día, Attention, deep-links SSO, admin miembros, widgets | 🟡 · datos reales ≥2 productos pendientes |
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
| **Caja / TPV** | Cobros, float inicio día (localStorage), cierre | 🟢 |
| **CRM** | API v1, contactos/pipeline (mig 057) | 🟢 |
| **Onboarding** | Checklist + CSV carta | 🟢 |
| **Fiscal** | VERI\*FACTU base (060); **no** SIF certificado | 🟡 SQL+UI · revisión normativa |
| **Nómina** | Motor genérico (061), sin tarifas país | 🟡 API · smoke mutante ⬜ |
| **Audit** | Append-only `meta.audit_logs` (062) | 🟡 |
| **Org model** | Org → Venture → Location (ADR-016 / 058) | 🟢 SQL · seed Calle Brava ⬜ |
| **System Health** | Dependencias agregadas | ⬜ diseño |
| **Realtime** | Pulse polling → SSE → WS | ⬜ roadmap |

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
| 1 | Invite + permisos piloto Copérnico (browser) | Código ✓ · recorrido parcial |
| 2 | Billing E2E live (checkout → webhook 200 → plan Core) | ⏸ deuda |
| 3 | Hub Mi día con datos ≥2 productos | Código parcial · browser ⬜ |
| 4 | Onboarding sin asistencia | Checklist ✓ |
| 5 | Staging mínimo + MFA CF | MFA ✓ · staging ⏸ |
| — | Puerta 8 condiciones 2º negocio | Evidencia incompleta |

**Esfuerzo mientras 0 clientes de pago:** One 60 % · apps 20 % · juegos 15 % · experimentos 5 %.

**STATUS “próximo foco”:** Copérnico E2E → Billing live → Hub widgets → Landing ≤30 s → staging.

---

### 3.2 Dakinis One / Hospitality — roadmap implícito STATUS

| Ítem | Prioridad docs | Estado |
|-------|----------------|--------|
| Glovo/Uber partner real | Producto | ⬜ stubs |
| System Health unificado | Media | ⬜ |
| SSE/WS pulse | Plataforma | ⬜ |
| Ctrl+K hits API real | Alta UX | ⬜ |
| Caja float en servidor (no solo localStorage) | Media | ⬜ |
| KDS / escandallo | Producto | ⬜ |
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

**Deuda previa a crecer:** Dependabot (críticas/altas).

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

*Generado 2026-12-04. Actualizar STATUS al cerrar hitos; no tratar este TEMP como fuente de verdad de madurez.*
