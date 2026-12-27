# Mejoras — a partir de mercado, código y feedback

> 25 dic 2026 · no implementar las 8 fases a la vez · STATUS: P0 sigue siendo One  
> StreamAutomator: **refactor y fiabilidad antes de features nuevas** ([`../../company/STRATEGY.md`](../../company/STRATEGY.md))

## Lectura del mercado (sigue vigente)

OBS gana por libertad y ecosistema. Streamlabs pierde por peso, facturación y caja negra. StreamElements falla cuando alertas/overlays no se actualizan. El creador acaba con 4–6 herramientas.

Dakinis **no** debe ganar por ser otro encoder. Debe ganar por:

1. Saber si algo falló y poder recuperarlo.
2. Servir a quien **sigue en OBS**.
3. Cerrar el ciclo después del directo.
4. Privacidad y cero peaje en funciones esenciales (feedback Lobito).

## Qué **no** rehacer

Ya hay calendario, media, overlays, Director, automatización básica, campañas, plantillas, publicación con reintentos, Kick live, bits EventSub, widget AkoeNet.

El trabajo es **completar y endurecer**, no un segundo StreamAutomator.

## Prioridad real (código actual)

### P0 — Fiabilidad (quejas 3, 7, 8 del mercado)

| Mejora | Por qué | Dónde |
|--------|---------|--------|
| EventSub Twitch `stream.online` / `offline` | Helix solo pinta la página pública; el go-live que dispara automatización depende de un bot o de Kick | SA webhooks |
| Kick como destino de publicación | Kick ya avisa live, pero no publica contenido | `platformPublisher` |
| Panel de salud de integraciones | El usuario no ve token caducado ni último evento | SA settings + dashboard |
| Reintento de publicación **después** de preguntar al proveedor | Evitar posts duplicados | `publicationWorker` |
| Recuperar publicaciones `failed` desde el dashboard | Hoy se ve el error y no hay acción de reintento | Dashboard + API |
| Job de refresh de tokens caducados | `refreshExpiringTokens()` no está enganchado | scheduler/worker |
| Badge LIVE = Helix/Kick, no solo el horario | El calendario puede marcar LIVE sin directo real | `Dashboard.js` |
| Idempotencia persistente (Kick y futuros webhooks) | El `Map` en RAM no sobrevive reinicio | SA |
| Dry-run de automatizaciones | Pedido de mercado; hoy no existe | automation engine |
| Distinguir evento recibido / acción ejecutada / acción confirmada | Base de recuperación | automation runs |

### P0 — StreamAutomator útil con OBS (sin Stream Studio)

| Mejora | Por qué |
|--------|---------|
| Adaptador **obs-websocket v5** vía bridge local | Overlays ya existen; falta estado y comandos autorizados |
| Widget `obs-status` = conexión real, no solo Director | El Hub miente si OBS no está conectado |
| Stream Studio **opcional** | OBS + SA debe funcionar solo |

### P1 — Centro de control (UX-01)

El dashboard debe responder en ≤5 s: pendiente · programado · ahora · fallando · resultado.

Hoy el calendario domina. Añadir **errores de publicación**, **automatizaciones fallidas** e **integraciones degradadas** encima del calendario, sin un catálogo de 8 módulos.

Estados de contenido a añadir cuando el flujo lo pida: `idea`, `review`, `archived`. Tipos: `clip`, `recording`. Un clip, varios destinos (ya hay `ContentPlatform`).

### P1 — Automatización (sobre el motor existente)

Ampliar triggers **después** de tener ingesta real:

- `twitch.follow` / `subscription` cuando EventSub esté
- `content.publication.failed`
- `studio.*` / `obs.*` cuando exista bridge

No crear un segundo motor en AkoeNet (`handleAutomation` es stub). AkoeNet **consume** eventos; SA **orquesta** el trabajo del creador.

Condiciones, límites de frecuencia y anti-bucle: sí. Editor de nodos tipo PolyPop: **después**, y en Stream Studio para comportamiento de escena; SA sigue siendo el orquestador cloud.

### P1 — AkoeNet (sin segundo Discord de pago)

| Mejora | Nota |
|--------|------|
| Cablear anuncio de directo de punta a punta | Código Internal existe; falta evidencia live y módulo `streamer` activo |
| Arreglar webhook de clips | SA manda `twitch_clip` a un schema que exige `starts_at` | 
| Alinear la regla default de go-live | El nombre promete AkoeNet; las acciones no lo hacen |
| Un solo aviso de go-live | Evitar Discord + AkoeNet + automatización duplicados |
| Widget “Live” = estado real | Hoy es la ventana del horario |
| Chat/voz/comunidad reutilizados por Stream Studio | Overlay nativo ligero; no Chromium por panel |
| Privacidad visible | Export/borrado ya existen; telemetría opt-in |
| Identidad no invasiva | Sin DNI/biometría para cuenta normal |

No copiar el relato de Lobito sobre Discord como hecho verificado. Sí tomar la **señal de producto**: privacidad, control, sin peaje constante.

### P2 — Biblioteca, clips, analítica unificada

YouTube upload existe. TikTok **no** aparece en código. Eklipse/OpusClip no se sustituyen ahora: registrar URL de clip y destino basta para el primer ciclo.

Analítica: partir de `PublicationMetric` + timeline; audiencia de Twitch/YouTube cuando las APIs estén estables.

### P2 — Stream Studio (emisión)

Solo cuando SA+OBS y SA+AkoeNet estén sólidos. Ver [`04-stream-studio.md`](./04-stream-studio.md).

## Feedback Lobito → requisitos

| Dijo | Requisito |
|------|-----------|
| OBS está bien | Compatibilidad e importación, no un UI alienígena |
| Updates rompen plugins | SemVer, plugin manager, rollback, canal de prueba |
| PolyPop: motor 2D + **cables** | Flow local de escena, no un game engine completo en v1 |
| Privacidad | Local-first, login no obligatorio para emitir |
| Updates que rompen el propio OBS | Fork mínimo; sync upstream |

## Optimizar recursos (usuario, no solo cloud)

Studio/OBS: GPU encode, preview baja, browser sources mínimas, paneles bajo demanda.  
SA/AkoeNet: workers cuando hay trabajo; **una** ingesta de eventos por plataforma.  
No meter un segundo Chromium dentro del emisor para chat y alertas.

## Orden recomendado

1. Twitch live EventSub + salud de integraciones + retry seguro  
2. obs-websocket (OBS actual)  
3. Dashboard de fallos  
4. Automatización: dry-run, confirmación, más triggers  
5. Anuncio AkoeNet fiable  
6. Stream Studio foundation (bajo consumo, compatible OBS)  
7. Flow / Interactive Scenes  
