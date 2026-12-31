# Dakinis Studio — backend & catalog

> **Developer OS** cloud: Studio API + servicios desacoplados + runtimes multi-lenguaje.  
> **No** es el estudio de emisión. Ese producto de trabajo es **Stream Studio** → [`../../docs/products/creator-ecosystem/`](../../docs/products/creator-ecosystem/README.md).

| Path | Rol |
|------|-----|
| [`api/`](./api/) | Studio API: sesiones, archivos, terminal, Git, LSP, IA, deploy — Node 22+ |
| [`catalog/`](./catalog/) | Runtimes Docker + registro LSP (extensible) |
| [`runtime/`](./runtime/) | Dockerfiles de los runtimes propios (Node, Python) |
| [`docs/LANGUAGE-COMPATIBILITY.md`](./docs/LANGUAGE-COMPATIBILITY.md) | Compatibilidad con lenguajes actuales |

> **Estado: 0.2.0 experimental.** Funciona en local; no desplegar hasta cerrar las validaciones de seguridad e infraestructura.

## Contratos

- OpenAPI 3.1: [`api/openapi.yaml`](./api/openapi.yaml)
- Referencia monorepo: [`../../docs/contracts/studio-api.json`](../../docs/contracts/studio-api.json)

## Validación y siguientes decisiones

- [Resultados de la validación](./docs/VALIDATION-0.2.0.md)
- [Revisión de seguridad](./docs/SECURITY-REVIEW.md)
- [Opciones de infraestructura](./docs/INFRASTRUCTURE-OPTIONS.md)
- [Integración con el gateway](./docs/GATEWAY-INTEGRATION.md) (diseño)

## Gateway (futuro)

```
https://api.dakinissystems.com/studio/v1/*
wss://api.dakinissystems.com/studio/ws
```

Auth: JWT Dakinis (`platform/auth`) — mismo token que Hub/AkoeNet.

## Desarrollo local

Requiere Docker para terminal, Git y LSP; sin él solo funcionan los archivos.

```powershell
cd projects/studio/api
npm install
npm run runtimes -- node-22   # construye la imagen (una vez)
npm run dev                   # http://127.0.0.1:4090 · imprime el token de desarrollo
```

En otra consola, `npm run dev` en `projects/dakinis-studio-mobile` y entra con ese token.
El puerto 4090 coincide con `fitness-platform-api` de `compose.dev.yml`: usa `PORT` si levantas ambos.

## Cliente móvil

[`../dakinis-studio-mobile/`](../dakinis-studio-mobile/) consume este API.

## Principio multi-lenguaje

El API es **language-agnostic**:

- Archivos = paths UTF-8 + ops (patch/rename/move)
- `languageId` = convención VS Code (`.ts` → `typescript`)
- Build/run = comandos definidos por **runtime** en catálogo, no hardcoded en API
- Cualquier lenguaje con toolchain Linux → runtime `custom` o Docker Compose

Ver [`docs/LANGUAGE-COMPATIBILITY.md`](./docs/LANGUAGE-COMPATIBILITY.md).
