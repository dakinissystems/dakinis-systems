# TEMP — Estructura y UX de proyectos Dakinis en D:\ (análisis GTM)

> **Temporal** · inventario orientado a **go-to-market** · generado **2026-12-03**  
> No sustituye [`STATUS.md`](./STATUS.md) · [`SYSTEMS.md`](./SYSTEMS.md) · [`company/WHAT-IS-DAKINIS.md`](./company/WHAT-IS-DAKINIS.md) · [`inventario-d.md`](./inventario-d.md) · [`RUNBOOKS/circuito-comercial.md`](./RUNBOOKS/circuito-comercial.md).  
> Ámbito: carpetas Dakinis detectadas en `D:\` (monorepo + clones sueltos + productos locales).  
> Tras el análisis GTM: archivar o fusionar hallazgos en STATUS / MESSAGING / circuito comercial.

---

## 1. Para qué sirve este documento

Responder, producto a producto:

1. **¿Qué es** (una línea)?  
2. **¿Dónde vive en D:\** y qué estructura tiene?  
3. **¿Qué UX ve el usuario** (pantallas / flujos)?  
4. **¿Listo para vender / probar con terceros?**  
5. **¿Cómo encaja en un GTM** (entrada, upsell, standalone)?

**Foto comercial vigente (STATUS):** tech ~90 % · comercial ~55 % · **0 clientes de pago** · piloto Copérnico gratis.  
**Golden Path oficial:** Landing → Registro → Hub → **Dakinis One** → valor → Billing.

---

## 2. Mapa del ecosistema (vista GTM)

```text
                         DAKINIS SYSTEMS
                    (plataforma + productos)
                                │
         ┌──────────────────────┼──────────────────────┐
         │                      │                      │
     NEGOCIOS              CREADORES             PERSONAS /
                                                   COMUNIDAD
         │                      │                      │
   Dakinis One            StreamAutomator           LifeFlow
   (Hub + Core)           (+ overlays / calend.)    (finanzas)
         │                      │                      │
         │                 AkoeNet (comunidad)         │
         │                      │                      │
   Dakinis Browser ──── Connect Local Preview ──── Vault
   (standalone)                                    (local-first)
         │
   Tabletop · Studio Mobile · AI Studio · juegos
   (secundario / experimental)
```

| Audiencia GTM | Producto de entrada | Qué “compra” el usuario en 30 s |
|---------------|---------------------|----------------------------------|
| Local / cadena / hospitality | **Dakinis One** vía Hub | Gestionar el negocio hoy |
| Creador / streamer | **StreamAutomator** | Programar y anunciar streams |
| Comunidad | **AkoeNet** | Chat / comunidad (no “otro Discord”) |
| Individuo / freelancer | **LifeFlow** | Radar de caja / proyección |
| Privacidad / productividad | **Dakinis Browser** (+ Vault) | Navegar local-first sin cuenta |

---

## 3. Capas en D:\ (estructura)

### 3.1 Orquestación — `D:\dakinis-systems`

| Área | Rutas típicas | Rol |
|------|---------------|-----|
| Edge / infra | `infrastructure/` | Gateway, Docker, Cloudflare |
| Plataforma | `platform/auth`, `hub`, `core`, `ai`, billing/notifications/… | IdP, Hub, One, AI, etc. |
| Productos app | `apps/lifeflow`, `landing`, `akoenet`, `streamautomator`, `nexus-browser`, `tabletop` | Fronts de producto |
| Paquetes DES | `packages/shared-*`, `sdk-*` | Design system / UX compartida |
| Docs GTM | `docs/company/`, `docs/STATUS.md`, `docs/SYSTEMS.md` | Narrativa y estado |
| Otros | `dakinis-desktop` (Tauri), `dakinis-device-agent`, `dakinis-os`, `projects/dakinis-studio-mobile`, `tools/` | Shells / IDE / ops |

Clones / worktrees relacionados (no confundir con “más productos”):

| Ruta | Nota |
|------|------|
| `D:\dakinis-systems-wt-ops`, `D:\dakinis-systems-wt-theme` | Worktrees del monorepo |
| `D:\dakinis-core-wt-dev001` | Checkout Core |
| `D:\dakinis-shared` | DES canónico (más fresco que algunas copias en `platform/shared`) |
| `D:\dakinis-streamautomator`, `D:\AkoNet` | Checkouts producto (pueden divergir de `apps/*`) |
| `D:\Dakinis Vault`, `D:\Dakinis AI Studio` | Productos fuera del monorepo de orquestación |
| `D:\Dakinis-Engineering-Hub` | Ops de ingeniería (no producto de usuario) |

---

## 4. Productos — estructura, UX y lectura GTM

### 4.1 Landing — `apps/landing`

| | |
|--|--|
| **Qué es** | Sitio corporativo `dakinissystems.com` |
| **Estructura** | React 19 · Vite · Tailwind · `src/`, `public/`, `dist/` |
| **UX** | Propuesta de valor, tarjetas de producto, CTA al ecosistema |
| **GTM** | **Puerta obligatoria.** Debe explicar en ≤30 s qué es Dakinis y qué probar. Copy desde `MESSAGING` / WHAT-IS-DAKINIS. |
| **Madurez** | 🟢 producción · falta screenshot Hub real / Golden Path muy nítido |

---

### 4.2 Hub — `platform/hub`

| | |
|--|--|
| **Qué es** | Escritorio **«Mi día»** — Attention + deep-links a productos |
| **Estructura** | Vite/React `src/` (canónico) · BFF/proxy · `web/` obsoleto |
| **UX** | Dashboard diario, lista de productos del workspace, admin ligero; SSO hacia One / LF / SA / AkoeNet |
| **GTM** | **Post-login home.** Sin Mi día con datos reales de ≥2 productos, el ecosistema se siente vacío. |
| **Madurez** | 🟡 · SSO/smoke OK · widgets datos reales pendientes |
| **URL** | `hub.dakinissystems.com` |

---

### 4.3 Dakinis One (Core) — `platform/core`

| | |
|--|--|
| **Qué es** | Gestión empresarial modular (hospitality + CRM + conectores) |
| **Estructura** | `web/` SPA · `api/` Node · `shared/` · Postgres/Supabase |
| **UX hospitality** | Shell por **tareas**: Sala · Cocina · Inventario · Delivery · Caja · Config · Task Dock · deep-links `?task=` · modo comercial · i18n ES/EN · Command Palette (Ctrl+K) |
| **UX CRM / ops** | Clientes, ventas, inventario; onboarding carta; fiscal VERI\*FACTU base (no SIF certificado); nómina genérica |
| **GTM** | **Wedge comercial #1.** Piloto Copérnico. Valor = operación diaria del local, no “plataforma”. Upsell: multi-location, conectores reales, billing. |
| **Madurez** | 🟡 piloto · tech alta · Glovo/Uber stubs · System Health unificado pendiente |
| **URL** | `core.dakinissystems.com` |

**Hipótesis GTM One:** vender *un día de servicio completo* (abrir → vender → delivery → caja), no módulos sueltos.

---

### 4.4 LifeFlow — `apps/lifeflow`

| | |
|--|--|
| **Qué es** | Radar de flujo de caja personal / freelancer |
| **Estructura** | `api/` Node+SQLite · `web/` React+Vite · `packages/shared` · `docs/` |
| **UX** | Auth multi-usuario · cuentas multi-moneda · movimientos · **Radar** 7/30/90 días · runway · alertas |
| **GTM** | Producto de **lado** (Apps). Entrada individual; no bloquea One. Demo `demo@local`. |
| **Madurez** | 🟢 demo usable · SQLite→PG parcial |
| **URL** | `finance.dakinissystems.com` |

**Hipótesis GTM LF:** freemium / trial corto; puente emocional “tu dinero” → confianza marca → Hub.

---

### 4.5 StreamAutomator — `D:\dakinis-streamautomator` (+ `apps/streamautomator`)

| | |
|--|--|
| **Qué es** | SaaS para programar/gestionar contenido multi-red + overlays stream |
| **Estructura** | `apps/api` Express · `apps/web` React · Supabase · Stripe licencias |
| **UX** | Calendario drag-drop · página pública `/streamer/:user` · embeds · bots Nightbot · Bits · overlays OBS · OAuth Google/Twitch · planes Trial/Mensual/… · admin |
| **GTM** | Entrada **creadores**. Monetización propia (licencias). Riesgo: deuda Dependabot; no ampliar cuotas antes de higiene. |
| **Madurez** | 🟡 producto vivo · deuda seguridad deps |

**Hipótesis GTM SA:** land-and-expand creadores → Hub → (opcional) One si el creador tiene negocio/local.

---

### 4.6 AkoeNet — `D:\AkoNet` (+ `apps/akoenet`)

| | |
|--|--|
| **Qué es** | Comunidad / chat en tiempo real (web + Capacitor + Tauri) |
| **Estructura** | `frontend/` · `backend/` · `packages/sdk` · `docs/` · open-core potencial |
| **UX** | Cliente comunidad · servidores · Socket.IO · Assistant modules (scaffolds) · desktop/mobile shells |
| **GTM** | Narrativa: **comunidad integrada**, no Discord clone. Cuidado con Render histórico 503. |
| **Madurez** | 🟡 · Assistants ≠ todos live · dos árboles de código |

---

### 4.7 Dakinis Browser — `apps/nexus-browser`

| | |
|--|--|
| **Qué es** | Navegador privacy-first Windows (CEF) · *Your digital space. Your rules.* |
| **Estructura** | Host C++ CEF · React shell · packages `@aether/*` · `docs/BETA.md` · pack beta Setup.zip |
| **UX** | Chrome propio (tabs, shield, settings, perfiles Personal/Work, Workspaces locales, Connect **Local Preview**, About con límites honestos) · UI **inglés** · sin cuenta |
| **GTM** | **Standalone** fuerte. No depende de One. Canal: beta interna Windows → pública cuando feed/instalador firmado/feedback. Upsell suave: Vault, Connect→One. |
| **Madurez** | Internal Windows Beta · sin móvil · sin updates auto · sin Widevine |

**Hipótesis GTM Browser:** top-of-funnel marca + trust (privacidad) · no mezclar con venta hospitality el día 1.

---

### 4.8 Dakinis Vault — `D:\Dakinis Vault`

| | |
|--|--|
| **Qué es** | Password manager **local-first** (IndexedDB, Argon2, TOTP, import CSV) |
| **Estructura** | pnpm workspaces · `apps/` · `packages/` · Playwright/Vitest · docs crypto |
| **UX** | Unlock/lock · espacios · CRUD credenciales · import Google · auditoría · TOTP · export cifrado |
| **GTM** | Complemento Browser / individuos. **No** vender como bóveda principal hasta auditoría independiente. |
| **Madurez** | MVP local fuerte · P=No producción |

---

### 4.9 Tabletop — `apps/tabletop`

| | |
|--|--|
| **Qué es** | Juegos de mesa (MVP ecosistema) |
| **Estructura** | `api/` · `web/` |
| **UX** | App de mesa (detalle fino fuera de este TEMP; no wedge GTM) |
| **GTM** | Secundario · no priorizar frente a One/Billing |
| **Madurez** | 🟠 |

---

### 4.10 Dakinis Studio Mobile — `projects/dakinis-studio-mobile`

| | |
|--|--|
| **Qué es** | IDE móvil remote-first (cliente de Studio Cloud) |
| **Estructura** | Capacitor · CodeMirror · tabs Editor/Files/Git/Terminal/AI/Deploy |
| **UX** | Shell 6 tabs · proyecto demo en memoria · APK debug |
| **GTM** | Developer OS / tool interno · **no** entrada comercial B2B hospitality |
| **Madurez** | Scaffold MVP 0.1 |

---

### 4.11 Dakinis Desktop / OS / Device Agent

| Ruta | Qué es | GTM |
|------|--------|-----|
| `dakinis-desktop` | Tauri + React template | Shell desktop genérico · no producto GTM aún |
| `dakinis-os` / `dakinis-device-agent` | Capas dispositivo / OS | Infra / visión · fuera del circuito comercial actual |

---

### 4.12 Dakinis AI Studio — `D:\Dakinis AI Studio`

| | |
|--|--|
| **Qué es** | Pipeline de sprites pixel art para **MYTHOS** |
| **Estructura** | `workers/asset-pipeline` Python · `apps/api` · `apps/web` scaffold |
| **UX** | Hoy: CLI/pipeline · P1: UI React |
| **GTM** | Tool de juego, no SaaS de negocio |

---

### 4.13 Plataforma (invisible al GTM pero bloquea cobro)

| Sistema | Ruta / nota | UX visible | Bloqueo GTM |
|---------|-------------|------------|-------------|
| Auth | `platform/auth` | Login / OAuth / JWT | Sin Auth estable no hay Golden Path |
| Billing | repo `dakinis-billing` | Checkout Stripe · portal Hub | **E2E live pendiente** = no hay negocio de pago |
| Internal API | orquestación Hub | — | Invites / dashboard |
| AI | `platform/ai` / checkouts | Coach LifeFlow, copilots | Cuotas workspace |
| Notifications / Search / Knowledge | workers | Email, índice, RAG | Retención / soporte |
| DES (`D:\dakinis-shared`) | brand, layouts, ux, charts | Consistencia visual Hub/productos | Credibilidad de marca unificada |

---

### 4.14 Juegos en D:\ (fuera del circuito comercial principal)

| Proyecto | Ruta | Nota GTM |
|----------|------|----------|
| MYTHOS: ReGenesis | `D:\Simil Pokemon\mythos_regenesis` | Juego · no SaaS |
| Eclipse | `D:\ECLIPSE Ecos de la libertad` | Prototipo combate |
| Aesir of the Nile | `D:\aesir-of-the-nile` | Godot |
| Cifras y Letras | `D:\Cifras y Letras` | App juego |
| Settlement / Ashen Path | repos 7DTD (no siempre en D:\) | Mods · aparcado Ashen |

Esfuerzo recomendado (inventario previo): One 60 % · productos independientes 20 % · juegos 15 % · experimentos 5 %.

---

## 5. Matriz UX × GTM (resumen ejecutivo)

| Producto | Primera pantalla memorable | ¿Standalone sin Hub? | ¿Puede cobrar hoy? | Prioridad GTM |
|----------|----------------------------|----------------------|--------------------|---------------|
| Landing | “Qué es Dakinis” ≤30 s | N/A | N/A | P0 |
| Hub | Mi día con acciones reales | No (es el hub) | Indirecto | P0 |
| One | Tarea Sala/Caja en <2 min | Parcial (login) | No hasta Billing E2E | **P0 wedge** |
| LifeFlow | Radar 30 días | Sí (demo) | Débil | P2 |
| StreamAutomator | Calendario + página pública | Sí | Licencias Stripe (higiene deps) | P1 creadores |
| AkoeNet | Servidor + chat | Sí | No claro | P2 |
| Browser | NTP + shield + About honesto | **Sí** | Beta interna | P1 trust / marca |
| Vault | Unlock local | Sí | No (audit) | P2 adjunto Browser |
| Tabletop / Studio / AI Studio / juegos | — | Variado | No | P3 |

---

## 6. Hipótesis de go-to-market para discutir

### A. Circuito hospitality (oficial)

1. Landing aclara One + Hub.  
2. Piloto Copérnico cierra invite + operación + feedback.  
3. Billing E2E live.  
4. Segundo negocio solo tras puerta de seguridad (STATUS § puerta).

### B. Wedge creadores (paralelo, no sustituye A)

1. StreamAutomator como producto de pago independiente.  
2. AkoeNet como comunidad opcional.  
3. No prometer One al streamer el día 1.

### C. Wedge privacidad / productividad (marca)

1. Browser beta interna → pública (Windows).  
2. Vault tras auditoría.  
3. Connect → One solo cuando haya valor cloud real (hoy Local Preview).

### D. Qué **no** meter en el pitch GTM ahora

- AI Studio, Studio Mobile, dakinis-os, juegos como “la plataforma”.  
- “Cuatro URLs sueltas” sin Landing/Hub.  
- Widevine / sync cloud / móvil Browser.  
- Vault como gestor de contraseñas “listo”.

---

## 7. Duplicados / riesgo de mensaje contradictorio

| Tema | Riesgo | Acción GTM |
|------|--------|------------|
| Varios checkouts SA / AkoeNet / shared | Features distintas según carpeta | Una URL de verdad por producto en Landing |
| Browser aún “nexus” en rutas locales | Confusión de marca | Solo **Dakinis Browser** en público |
| Render AkoeNet histórico | Links muertos | Solo dominios dakinissystems |
| STATUS vs inventario-d fechas | Scores desfasados | STATUS gana para comercial |

---

## 8. Checklist de análisis (usar en la sesión GTM)

- [ ] ¿Cuál es el **único** producto de primer pago?  
- [ ] ¿La Landing cuenta esa historia en ≤30 s?  
- [ ] ¿Hub muestra valor el día 1 sin datos inventados?  
- [ ] ¿One tiene un script de demo de 15 min reproducible?  
- [ ] ¿Billing puede cerrar un cobro real sin intervención manual?  
- [ ] ¿Browser/Vault/SA se venden como **ecosistema** o como **distracción** del wedge?  
- [ ] ¿Qué URL se da a un desconocido esta semana? (debe ser una)

---

## 9. Fuentes locales usadas

- `D:\dakinis-systems\docs\SYSTEMS.md`, `STATUS.md`, `company/WHAT-IS-DAKINIS.md`, `inventario-d.md`, `domains/hospitality/ux.md`  
- READMEs: Hub, Core, LifeFlow, Landing, StreamAutomator, AkoeNet, Vault, AI Studio, Browser `PRODUCT.md`, Studio Mobile  
- Carpetas raíz D:\ con nombre Dakinis / AkoNet / clones

---

## 10. Cierre de esta TEMP

Cuando el análisis GTM termine:

1. Actualizar `company/MESSAGING.md` / Landing con la decisión de wedge.  
2. Reflejar prioridad en `STATUS.md` § “Próximo foco comercial”.  
3. Archivar este archivo (`docs/archive/` o borrar) para no competir con STATUS.
