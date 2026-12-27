# Auditoría — StreamAutomator y AkoeNet

> 25 dic 2026 · clasificación: **CONFIRMADO** · **PARCIAL** · **NO IMPLEMENTADO** · **NO VERIFICABLE**  
> Una propuesta de arquitectura **no** cuenta como funcionalidad existente.

## 1. StreamAutomator

Repo: `apps/streamautomator` · remoto `dakinis-streamautomator` · madurez STATUS: 🟡 Beta.

### Arquitectura · CONFIRMADO

| Pieza | Dónde |
|-------|--------|
| API Express | `apps/api` · proceso HTTP `apiServer.js` |
| Web React | `apps/web` |
| Scheduler / worker separados | `schedulerServer.js`, `workerServer.js` |
| Colas BullMQ | publicación, Discord sync, reminders · Redis opcional, fallbacks desiguales |
| Dual publish | cola **y** scheduler legacy (`ENABLE_LEGACY_SCHEDULER` ≠ `false` por defecto) |
| DB | Postgres si `DATABASE_URL`; SQLite en local |
| Contenido + destinos | `Content`, `ContentPlatform` |
| Creator Suite | `/dashboard`, `/director`, `/automation`, `/creator/analytics`, `/creator/campaigns` |

### Módulos que el análisis de mercado pedía construir

| Módulo propuesto | Estado | Evidencia |
|------------------|--------|-----------|
| Dashboard | **PARCIAL** | Calendario, filtros (`failed`), bits/subs, poll/roulette, Creator Suite. El badge **LIVE** del calendario es la ventana horaria, no Helix (`Dashboard.js`). |
| Content Manager | **PARCIAL** | Tipos: `post`, `stream`, `event`, `reel`. Destinos de publicación: twitch, twitter, instagram, discord, youtube. **Kick no es destino.** Faltan `clip`, `recording`, cola de revisión. |
| Planner | **CONFIRMADO** | `/schedule`, ideas, templates, smart schedule. |
| Automation Engine | **PARCIAL** | 3 triggers + 6 acciones. No publica tweet/YouTube/clip ni cambia escena OBS. Sin dry-run ni reintento de acciones. |
| Integrations | **PARCIAL** | Twitch/YouTube/Discord/X confirmados para su alcance. Kick: OAuth+live, publish no. Instagram: token de **servidor**, UI de settings comentada. Slack: OAuth parcial. Overlays Browser Source. **Sin** obs-websocket, APIs Streamlabs/SE, Restream. |
| Monitoring | **PARCIAL** | `GET /connected-accounts` diagnostica Twitch/X. Alertas ops Discord. `refreshExpiringTokens()` enganchado al scheduler (código local; prod **UNVERIFIED**). |
| Analytics | **PARCIAL** | Heatmap de timeline + métricas de jobs de publicación. No relaciona directo → clip → publicación ni audiencia unificada. |
| Templates | **CONFIRMADO** | `/templates`. Campaign Center existe. |
| Director | **PARCIAL** | Checklist de directo. El paso OBS **copia la URL del overlay**; no controla escenas. |

### Directo y fiabilidad

| Hallazgo | Estado | Nota |
|----------|--------|------|
| Inicio/fin de directo | **PARCIAL** | `POST /api/webhooks/stream/start\|end` (API key; pensado para Streamer.bot / Mix It Up). Kick `livestream.status.updated` sí dispara `handleStreamStarted`. |
| Twitch EventSub | **PARCIAL** | Código local: `channel.cheer` + `stream.online` / `stream.offline`. Follows **no**. Prod **UNVERIFIED**. Requiere migración `subscriptionType`. |
| Estado live Twitch | **PARCIAL** | Helix `getStreamByUserId` en la página pública (`streamer.js`). No dispara automatizaciones. |
| Kick | **PARCIAL** | OAuth + webhook live. **No** está en `platformPublisher` (no es destino de publicación). |
| Clips | **PARCIAL** | API `POST /discord/clips/publish`. **Ninguna** pantalla web la llama. Ideas `!clipidea`. Sin review queue ni EventSub de clips. |
| Overlays | **CONFIRMADO** | nextstream, goal, week, quote, suggestions, poll, roulette. Alertas tipo follow/sub animadas: **NO IMPLEMENTADO**. Poll/roulette en RAM: se pierden al reiniciar API. |
| Idempotencia Kick | **PARCIAL** | `Map` en memoria del proceso; se pierde al reiniciar. |
| Reintentos de publicación | **PARCIAL** | Worker máx. 5; producer reencola `retrying`. Código local: `POST /api/content/:id/retry` + botón dashboard; worker omite destinos ya publicados. Sin DLQ. Prod **UNVERIFIED**. |
| Widget OBS Hub | **PARCIAL** | `streamautomator.obs-status.live` usa Helix/Kick en código local. Sigue sin estado real de OBS/obs-websocket. |
| Grabaciones / VOD | **NO IMPLEMENTADO** | Media = uploads del usuario. |

### Integración AkoeNet · CONFIRMADO (alcance actual)

- Contrato: `apps/streamautomator/docs/legal/AKOENET_CONTRACT.md`
- Webhook programación → AkoeNet
- Discovery de servidores/canales
- Acciones de automatización `akoenet.*`
- Default rule se llama “Go live → Discord + AkoeNet”. Las acciones sembradas son Discord + notificación. El aviso AkoeNet de go-live va por el dispatch Internal de `handleStreamStarted` (no se añade `akoenet.assistant` a la regla para no duplicar).

## 2. AkoeNet

Repos: `apps/akoenet/Server` (`akoenet-backend`) · `apps/akoenet/Client` (`akoenet-client`) · STATUS: 🟡 Beta. Assistant: **scaffolds ≠ live (no expandir)**.

| Capacidad | Estado | Evidencia |
|-----------|--------|-----------|
| Servidores, canales, DMs, roles, moderación | **CONFIRMADO** | Rutas Server + Client chat |
| Voz | **CONFIRMADO** (P2P) | WebRTC `RTCPeerConnection` en `useVoiceRoom.js`. STUN por defecto; TURN vía `VITE_ICE_SERVERS`. No es SFU. |
| Widget próximos directos | **CONFIRMADO** | `SchedulerUpcomingWidget.jsx`. Código local: flags `liveOnTwitch`/`liveOnKick` de SA. Prod **UNVERIFIED**. |
| Anuncio `stream.started` | **PARCIAL** | Código en `platform/internal`: si el módulo `streamer` está activo, llama `POST /integrations/assistant/stream-started`. Producción live: **NO VERIFICABLE** aquí. STATUS: Assistant ≠ live. |
| Clips SA → AkoeNet | **PARCIAL** | Código local: el webhook acepta `twitch_clip` sin `starts_at`. Prod **UNVERIFIED**. |
| Clientes | **CONFIRMADO** | Web, Tauri desktop, Capacitor Android |
| Overlay de chat AkoeNet | **NO IMPLEMENTADO** | Overlays OBS viven en StreamAutomator, no en AkoeNet |
| Módulo Automation Assistant | **NO IMPLEMENTADO** (útil) | `handleAutomation` → `matched: false` |
| Twitch | **PARCIAL** | Login OAuth propio. Sin EventSub ni live. Alta Twitch inserta usuario **sin** `birth_date`. |
| Privacidad | **CONFIRMADO** (base) | DPO, export, borrado (anonimiza; mensajes no se vacían) |
| Nitro / checkout AkoeNet | **NO IMPLEMENTADO** | Sin Stripe en el producto. AK Coins de niveles, sin tienda. `ai_premium_limited` no es plan de pago. |
| Addons Stream Deck / OBS Companion | **NO IMPLEMENTADO** | Solo catálogo; no hay carpetas de addon |

## 3. Plataforma Dakinis

| Pieza | Estado |
|-------|--------|
| Hub, Auth, Gateway, Internal API, BullMQ | Existen; SA ya emite eventos a Internal |
| Contrato `studio-api.json` | **Developer OS**, no emisión |
| Companion / device-agent | IPC local con permisos; referencia útil para un bridge, **no** reutilizar como motor de vídeo |
| Economía de batería P0 | Browser + Messenger; Studio/AkoeNet **no ampliar todavía** en ese TEMP |

## 4. Duplicaciones y riesgos

1. Twitch se conecta en StreamAutomator **y** en AkoeNet (logins distintos). Unificar ingesta de eventos cuando haya bus compartido; no duplicar EventSub.
2. Anuncio Discord en `handleStreamStarted` **y** acción `discord.announce` pueden duplicar el aviso.
3. El análisis de mercado proponía 8 módulos nuevos: **varios ya existen**. Rehacerlos duplicaría producto.
4. Llamar “Studio” al emisor chocaría con Dakinis Studio (IDE).
5. Hay dos calendarios: eventos de servidor AkoeNet vs agenda StreamAutomator. El widget solo lee SA.
6. Contrato de clips SA↔AkoeNet: corregido en código local; prod **UNVERIFIED**.
