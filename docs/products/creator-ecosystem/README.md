# Ecosistema creador — StreamAutomator · AkoeNet · Stream Studio

> Auditoría 25 dic 2026 · estado vivo → [`../../STATUS.md`](../../STATUS.md) · mapa → [`../../SYSTEMS.md`](../../SYSTEMS.md)  
> **No** sustituye STATUS. Código encontrado ≠ producto listo.

Este paquete documenta el trabajo del creador **antes, durante y después** de emitir. No propone clonar OBS como primer paso.

| Doc | Contenido |
|-----|-----------|
| [`01-audit.md`](./01-audit.md) | Qué hay hoy en StreamAutomator y AkoeNet |
| [`02-improvements.md`](./02-improvements.md) | Qué mejorar, ordenado por impacto |
| [`03-architecture.md`](./03-architecture.md) | Límites de producto, contratos, mercado |
| [`04-stream-studio.md`](./04-stream-studio.md) | Producto de emisión, bajo consumo, compatibilidad |
| [`05-roadmap.md`](./05-roadmap.md) | Orden de entrega |

## Nombres (no mezclar)

| Nombre | Qué es | Dónde |
|--------|--------|-------|
| **Dakinis Studio** | Developer OS / IDE cloud | `projects/studio` · contrato `studio-api.json` |
| **Dakinis Stream Studio** | Emisión audiovisual (nombre de trabajo) | `apps/stream-studio` (checkout local) |
| **StreamAutomator** | Calendario, publicación, automatización | `apps/streamautomator` |
| **AkoeNet** | Comunidad, chat, voz | `apps/akoenet` |

## Principio

Cada producto funciona solo. Stream Studio no depende de StreamAutomator. StreamAutomator no depende de Stream Studio. AkoeNet no es el motor de emisión. Se hablan por contratos versionados.

Checkout del producto: [`../../../apps/stream-studio/README.md`](../../../apps/stream-studio/README.md)
