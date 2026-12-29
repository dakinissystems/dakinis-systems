# Dakinis Studio API

Backend de Dakinis Studio. Contrato: [`openapi.yaml`](./openapi.yaml) · Configuración: [`.env.example`](./.env.example).

## Uso

```powershell
npm install
npm run runtimes -- node-22 python-3.13   # imágenes Docker de los runtimes
npm run dev
npm test                                  # sin Docker
npm run test:runtime                      # con Docker Desktop e imágenes node-22 y python-3.13
```

## Cómo funciona

- **Archivos**: en `STUDIO_DATA_DIR/sessions/<id>/workspace`. Cada archivo tiene su revisión; los cambios
  hechos desde la terminal o Git también la suben, así que una edición sobre una versión vieja da 409.
- **Runtime**: un contenedor por sesión, creado la primera vez que hace falta. Sin capabilities, usuario sin
  privilegios, límites de memoria, CPU y procesos, y sin comunicación entre contenedores.
- **Git y LSP** se ejecutan dentro de ese contenedor, nunca en el host. Las operaciones con token usan otro de un solo uso.
- **Terminales**: siguen vivas al desconectarse el cliente. Se pierden si se reinicia el API.

## Producción

- `JWT_SECRET` o `JWT_JWKS_URL` son obligatorios.
- `STUDIO_RUNTIME_ROLES` y `STUDIO_DEPLOY_ROLES` vacíos no conceden acceso a nadie.
- El API necesita el socket de Docker, que equivale a root en ese host: usa una máquina dedicada.
  Un servicio normal de Railway no ofrece ese socket.
- `STUDIO_RUNTIME_EGRESS=none` es el valor por defecto: los workspaces no tienen red. Con `open` también alcanzan
  el host y su red interna; bloquéalos antes en el firewall. Ver la [revisión de seguridad](../docs/SECURITY-REVIEW.md).
- Una sola instancia: sesiones y terminales no se comparten entre réplicas.
