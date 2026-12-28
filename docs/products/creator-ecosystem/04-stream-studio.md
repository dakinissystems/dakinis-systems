# Dakinis Stream Studio — producto de emisión

> Nombre de trabajo. **No** es Dakinis Studio (IDE).  
> Carpeta: `apps/stream-studio` · madurez: ⚪ Experimental · Local Bridge + obs-websocket en código · **no** hay motor de captura.

## Objetivo

Estudio de emisión **completo y ligero**, usable solo, conectable a StreamAutomator y AkoeNet, y **compatible con quien sigue en OBS**.

No ganar a OBS por número de efectos. Ganar por estabilidad, plugins que no se rompen, consumo y ecosistema.

## Motor

Preferencia: **aplicación propia Dakinis enlazada con libobs**. No está aprobada.

| Alternativa | Decisión |
|-------------|----------|
| App propia + libobs | Preferencia. Una app así no hereda sola los plugins de la UI de OBS |
| Diff mínimo sobre OBS | Alternativa si la matriz de plugins demuestra que hace falta el frontend de OBS |
| Fork alejado de upstream | Evitar: rompe plugins |
| Motor FFmpeg/GStreamer desde cero | No en esta fase |

Quien ya usa OBS puede seguir con OBS + StreamAutomator. Hoy ese es el camino usable: mando local, sin motor Dakinis. El mando lista las escenas como la UI de OBS y guarda el cambio de escena como `obs.scene.changed`. El 27 dic 2026 el bridge habitual de `:17890` cargó ese código: OBS conectado, sin directo ni grabación. Ese mismo día una regla de StreamAutomator consumió esos cambios de escena en local y en producción, con ejecuciones confirmadas y sin duplicar al recargar. Después se borraron las reglas de prueba: en esa cuenta de producción no quedaban reglas ni ejecuciones. Solo está integrado el trigger de cambio de escena. La matriz está en `apps/stream-studio/docs/PLUGIN-COMPATIBILITY.md`. La clasificación provisional está en `apps/stream-studio/docs/PLUGIN-TRIAGE.md`. A2: `apps/stream-studio/docs/A2-STATUS.md` — investigación GO; aprobar arquitectura NO-GO. Comparativa: `apps/stream-studio/docs/ARCHITECTURE-COMPARE.md`. El contrato de integración está en `apps/stream-studio/docs/STREAMAUTOMATOR-INTEGRATION.md`. El alcance está en `apps/stream-studio/docs/PRODUCT-SCOPE.md`. Los flujos de hoy están en `apps/stream-studio/docs/FLOWS.md`. La investigación de usuarios está en `apps/stream-studio/docs/USER-RESEARCH.md`. El inventario de licencias está en `apps/stream-studio/docs/LICENSE-INVENTORY.md`. Las preguntas para el asesor están en `apps/stream-studio/docs/LEGAL-QUESTIONS.md`. La prioridad legal está en `apps/stream-studio/docs/LEGAL-PRIORITY.md`.

GPL-2.0-or-later: si se distribuye un derivado, hay que cumplir código fuente. Marca OBS separada de la identidad Dakinis.

**Este scaffold no incluye el fork.** El estudio legal y el build Windows van antes de copiar upstream. El inventario técnico y el preflight de toolchain ya están en el checkout `apps/stream-studio`; el dictamen GPL sigue pendiente. GO para preparar el motor; NO-GO para clonar. El nombre comercial no está cerrado: ver `apps/stream-studio/docs/NAME-CHECK.md`.

## Capas

| Capa | Tecnología | Rol |
|------|------------|-----|
| Motor | OBS/libobs | A/V nativo |
| App | Qt/C++ al inicio | UI; layout familiar para usuarios OBS |
| Plugins OBS | existentes | Carga ≠ uso. Best-effort. El primer paquete no incluye plugins de terceros |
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

Importar escenas/perfiles OBS cuando sea viable. No prometer todos los plugins. Una app propia con libobs no hereda la UI de OBS.

Camino de usuario:

1. Sigue en OBS
2. Conecta OBS a StreamAutomator
3. Prueba Stream Studio
4. Importa lo compatible
5. SA y AkoeNet no cambian

## Flow (inspirado en PolyPop)

Lobito valoró el **sistema de cables**, no un clon 3D. Flow = nodos locales (evento → condición → animación/acción). StreamAutomator sigue dueño de publicaciones y campañas.

## Estructura prevista (cuando exista motor)

Ver README del checkout `apps/stream-studio`. Hay Local Bridge loopback; no hay motor ni binario. El mando no sustituye a OBS.
