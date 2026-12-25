# Dakinis Stream Studio — producto de emisión

> Nombre de trabajo. **No** es Dakinis Studio (IDE).  
> Carpeta: `apps/stream-studio` · madurez: ⚪ scaffold · Local Bridge + obs-websocket en código · **no** hay motor de captura.

## Objetivo

Estudio de emisión **completo y ligero**, usable solo, conectable a StreamAutomator y AkoeNet, y **compatible con quien sigue en OBS**.

No ganar a OBS por número de efectos. Ganar por estabilidad, plugins que no se rompen, consumo y ecosistema.

## Motor

Recomendación: **OBS Studio / libobs con modificaciones mínimas** + UI/extensiones Dakinis.

| Alternativa | Decisión |
|-------------|----------|
| Fork alejado de upstream | Evitar: rompe plugins (queja principal) |
| App propia + libobs | Viable si se respetan licencias |
| Motor FFmpeg/GStreamer desde cero | No en esta fase |

GPL-2.0-or-later: si se distribuye un derivado, hay que cumplir código fuente. Marca OBS separada de la identidad Dakinis.

**Este scaffold no incluye el fork.** El estudio legal y el build Windows van antes de copiar upstream.

## Capas

| Capa | Tecnología | Rol |
|------|------------|-----|
| Motor | OBS/libobs | A/V nativo |
| App | Qt/C++ al inicio | UI; layout familiar para usuarios OBS |
| Plugins OBS | existentes | Compatibilidad heredada, best-effort |
| SDK Dakinis | propio, versionado | Extensiones estables |
| Local Bridge | proceso aparte | Cloud, sin vídeo |
| Flow (P2) | editor de cables 2D | Interacciones locales; no duplica SA |

No Electron en el camino de audio/vídeo. No Node para encode.

## Bajo consumo (usuario)

Perfiles: **Ahorro · Equilibrado · Calidad**.

- Reposo: sin producción pesada
- Preview: menos FPS / pausa al minimizar
- Encode: NVENC / AMF / QSV / VideoToolbox si hay
- Browser sources: último recurso
- Chat/alertas: nativos, no un Chromium por panel
- Eco Mode: baja preview/UI; **no** baja bitrate de emisión sin confirmar

Aceptación: ninguna función nueva si empeora de forma clara el bench vs OBS con la misma escena. Medir CPU, RAM, GPU, frames perdidos, arranque. Portátil: energía cuando haya C4.

## Privacidad

- Emitir y grabar **sin cuenta**
- Escenas y grabaciones locales
- Integración cloud opt-in
- Plugins con permisos visibles
- Telemetría opcional

## Compatibilidad

Importar escenas/perfiles OBS cuando sea viable. No prometer todos los plugins.

Camino de usuario:

1. Sigue en OBS
2. Conecta OBS a StreamAutomator
3. Prueba Stream Studio
4. Importa lo compatible
5. SA y AkoeNet no cambian

## Flow (inspirado en PolyPop)

Lobito valoró el **sistema de cables**, no un clon 3D. Flow = nodos locales (evento → condición → animación/acción). StreamAutomator sigue dueño de publicaciones y campañas.

## Estructura prevista (cuando exista motor)

Ver README del checkout `apps/stream-studio`. Hay Local Bridge loopback; no hay motor ni binario.
