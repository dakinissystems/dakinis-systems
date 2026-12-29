# Validación de Dakinis Studio 0.2.0 (experimental)

Fecha: 2026-12-29 · Entorno: Windows 11, Docker Desktop 28.3.2, Node 22.24.0

| Suite | Cómo se ejecuta | Resultado |
|---|---|---|
| API (Windows) | `npm test` en `api/` | 22/22 |
| API (Linux, contenedor `node:22-bookworm`) | `node --test "test/*.test.js"` | 22/22 |
| Contenedores: terminal, Git, LSP de TypeScript | `npm run test:runtime` | 4/4 |
| Ataques desde el workspace y Git remoto | `npm run test:runtime` | 5/5 |
| LSP de Python (pyright) | `npm run test:runtime` | 1/1 |
| Cliente móvil contra el API real | `npm test` en `dakinis-studio-mobile` | 9/9 |
| Recorrido en Chrome (393×852) | manual, guion no versionado | 14/14 pasos |
| APK debug en emulador, Android 16, WebView 159 | manual, guion no versionado | 9/9 pasos |

El recorrido del APK cubre: login, crear workspace, terminal, error de tipos de Python en el editor, teclado del
sistema, cierre forzado y recuperación, pérdida de red y botón atrás.

## Errores encontrados y corregidos

- Un proceso del workspace podía leer el token de Git ([revisión de seguridad](./SECURITY-REVIEW.md)).
- Dos operaciones de Git simultáneas chocaban por `index.lock`; ahora van en cola por workspace.
- En Android 15+ el teclado tapaba la barra inferior y las teclas de la terminal.
- Los cambios pendientes no se guardaban solos al recuperar la conexión.
- La copia de seguridad de Android incluía la sesión; `allowBackup` queda desactivado.

## Sin validar

- Dispositivo físico, APK de release firmado e iOS.
- Git contra GitHub u otro servicio real: el remoto de pruebas fue un servidor HTTPS local con autenticación.
- Login contra `platform/auth`, IA contra `dakinis-ai` y redeploy en Railway: solo con servicios simulados.
- Runtime en un host Linux real, y gVisor.
- Carga con muchos usuarios.
