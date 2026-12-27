# Arquitectura — ecosistema creador

> Polyrepo · productos independientes · contratos versionados

## Límites

| Producto | Hace | No hace |
|----------|------|---------|
| **Stream Studio** | Hoy: mando local del OBS ya instalado. Objetivo no aprobado: captura, escenas, audio, encode, grabación y emisión local | Calendario cloud, comunidad, encoder en servidor |
| **StreamAutomator** | Contenido, agenda, publicación, automatización, salud | Captura de pantalla, mezclador |
| **AkoeNet** | Comunidad, chat, voz, anuncios | Motor de directo |
| **Dakinis Studio** (IDE) | Desarrollo cloud | Streaming |
| **Local Bridge** | Eventos y comandos en el PC; hoy loopback hacia el mando y StreamAutomator | Procesar vídeo |
| **OBS / Streamlabs / …** | Siguen siendo emisores válidos | No hace falta migrar para usar SA |

```
PC del creador                         Cloud Dakinis
─────────────                         ─────────────
OBS  ──┐
Stream Studio ── Local Bridge ── navegador SA en el mismo PC
Streamlabs* ───┘                 └── Gateway ── StreamAutomator / AkoeNet / Auth

* según APIs reales; capacidades distintas por adaptador
```

## Contratos

- Envelope: [`../../contracts/creator-events.json`](../../contracts/creator-events.json)
- Stream Studio: [`../../contracts/stream-studio.json`](../../contracts/stream-studio.json)
- SA: [`../../contracts/streamautomator-api.json`](../../contracts/streamautomator-api.json)
- AkoeNet: [`../../contracts/akoenet-backend.json`](../../contracts/akoenet-backend.json)

Eventos internos (`stream.started`, `obs.scene.changed`, …) **no** copian el nombre del proveedor. El adaptador traduce. En el Local Bridge actual, `CurrentProgramSceneChanged` se guarda como `obs.scene.changed`. StreamAutomator acepta ambos nombres y los convierte al trigger interno `obs.scene.changed`. La API cloud no alcanza `127.0.0.1`.

## Capacidades, no booleanos de marketing

Cada adaptador declara lo que **puede hacer ahora** (escenas, start/stop, chat, clips). La UI oculta lo que no está autorizado.

## Local Bridge

Servicio ligero. Auth. Allowlist de comandos. Confirmación en acciones destructivas. El usuario puede apagar control remoto. Sin puertos de admin en Internet. En el Local Bridge actual, `{ confirm: true }` es bandera de protocolo; la confirmación humana es el diálogo de la página local. El token no protege frente a XSS del origen autorizado ni frente a malware del mismo usuario. StreamAutomator en este PC lee el bridge; no habla con obs-websocket directo. El segundo adaptador de Stream Studio no existe: el motor no está iniciado.

Compatible con:

1. Stream Studio (nativo)
2. OBS vía WebSocket v5
3. Otros, solo si hay API real

Reutilizar ideas de Companion (grants, allowlist, IPC local). **No** reutilizar Companion como motor audiovisual.

## AkoeNet

Stream Studio consume APIs autorizadas. No lee la base de AkoeNet. No abre un segundo chat de producto.

## Mercado

| Herramienta | Integración prevista | Alcance realista |
|-------------|----------------------|------------------|
| OBS | obs-websocket v5 | Escenas, fuentes, stream/record status |
| Streamlabs | APIs que exponga | Eventos/alertas; no asumir control de escenas |
| StreamElements | WS + API | Actividad autorizada |
| Restream | API | Destinos / estado según plan |
| Twitch | EventSub + Helix | Eventos e info autorizada |
| YouTube | Live + Data API | Broadcasts / chat autorizados |
| Kick | Ya parcial en SA | Seguir el webhook existente |

## Recursos cloud

Una ingesta por plataforma → un evento interno → SA y AkoeNet reaccionan.  
Vídeo **nunca** pasa por Railway en v1. Grabaciones locales por defecto.
