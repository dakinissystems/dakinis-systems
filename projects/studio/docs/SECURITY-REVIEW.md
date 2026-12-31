# Revisión de seguridad — Studio 0.2.0

Fecha: 2026-12-29. Revisión interna con pruebas de ataque automatizadas (`api/test/runtime/security.test.js`).
No sustituye a una auditoría externa.

**Conclusión:** apto para uso local de una persona. **No apto para usuarios que no se conocen entre sí** hasta
cerrar los puntos altos de la tabla de pendientes.

## Corregido en esta revisión

| Gravedad | Hallazgo | Solución |
|---|---|---|
| Alta | El código del workspace podía leer el token de Git en `/proc`, o capturarlo con hooks, filtros o cambiando el remoto | Las operaciones con token corren en un contenedor de un solo uso, sin leer la configuración del repositorio, y solo contra el host esperado |
| Alta | Los contenedores alcanzaban servicios del host; en Docker Desktop, incluso los que solo escuchan en localhost | `STUDIO_RUNTIME_EGRESS=none` por defecto en producción |
| Media | El sistema de archivos del contenedor era escribible, sin límite en `/tmp` | Raíz de solo lectura y `/tmp` de 512 MB |
| Media | Un contenedor antiguo conservaba su configuración aunque se endureciera el servidor | Se recrea si cambia la especificación |
| Media | Abrir una terminal durante el borrado podía dejar un contenedor huérfano | Primero se desvincula la sesión |
| Baja | `GIT~1` (nombre corto de `.git` en NTFS) y `__proto__` se aceptaban como rutas | Rechazados |

## Comprobado

- Sin capabilities, `no-new-privileges`, seccomp activo, usuario 1000, 512 procesos como máximo y sin acceso al socket de Docker.
- Un workspace no alcanza por red a otro ni ve sus archivos.
- Las rutas de la API no salen del workspace, tampoco mediante enlaces simbólicos.
- Un usuario no puede leer, borrar ni escuchar sesiones ajenas, por REST ni por WebSocket.
- Tokens manipulados, caducados o de otro emisor se rechazan. Sin rol concedido no hay terminal, Git, LSP ni deploy.

## Pendiente

| Gravedad | Riesgo | Qué hace falta |
|---|---|---|
| Alta | El API usa el socket de Docker: comprometer el API equivale a ser root en el host | Host dedicado sin otros servicios, o cambiar a un proveedor de VM |
| Alta | Los contenedores comparten el kernel del host | gVisor (`STUDIO_OCI_RUNTIME=runsc`, sin probar) o una VM por workspace |
| Alta | Con `egress=open`, los contenedores alcanzan el host y su red interna | Firewall que bloquee redes privadas y metadatos, o un proxy de salida con lista permitida |
| Alta | Un workspace puede llenar el disco del host | Cuotas por proyecto (XFS) o un volumen por workspace |
| Media | Los contenedores inactivos no se detienen | Parada por inactividad y máximo de contenedores activos por usuario |
| Media | Una sesión revocada en `platform/auth` vale hasta que caduque el token (15 min) | Consultar la revocación, al menos al abrir terminales |
| Media | No hay copias de seguridad de los workspaces ni registro de auditoría | Definirlo junto con la infraestructura |
| Baja | El refresh token se guarda en el almacenamiento del WebView | Keystore de Android |

Con `egress=none` no funciona `npm install` ni `pip install`; Git con token sí, porque lo ejecuta el API.
