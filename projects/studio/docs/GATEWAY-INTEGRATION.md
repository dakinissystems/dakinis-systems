# Integración con el gateway: `/studio`

Estado: **diseño, no aplicado**. El gateway actual no se ha modificado.
Configuración propuesta: [`gateway/studio.conf.proposed`](./gateway/studio.conf.proposed).

## Rutas

| Pública | Destino |
|---|---|
| `https://api.dakinissystems.com/studio/v1/*` | REST de Studio |
| `wss://api.dakinissystems.com/studio/ws` | WebSocket de Studio |

El prefijo se reenvía tal cual: Studio ya acepta `/studio/v1` y `/studio/ws`.

## Decisiones

- **Studio valida el token, no el gateway.** Necesita el usuario y su rol, y el navegador no puede enviar
  `Authorization` al abrir un WebSocket: el token va en el primer mensaje.
- **CORS lo resuelve solo Studio**, con su lista de orígenes. Si el gateway añade también cabeceras, el navegador
  recibe valores duplicados y bloquea la respuesta.
- **Upstream en variable**, resuelto en cada petición: si Studio no existe o cae, el gateway arranca igual y solo
  falla `/studio`.
- **Tiempos**: 120 s en el WebSocket (Studio hace ping cada 30 s) y 620 s en REST, porque clonar puede tardar 10 min.
- **Límites**: `bff_limit` por sesión en REST y `public_limit` por IP al abrir WebSockets; cuerpo de 8 MB.

## Prueba realizada

Con el `nginx.conf` y las rutas reales en un contenedor local desechable, y Studio detrás por http: `nginx -t`
correcto, health 200, 401 sin token, preflight con un solo origen, terminal estable tras 40 s en silencio y 429 al
superar el límite. Falta probar TLS hacia el upstream real.

## Antes de activarlo

1. Decidir la [infraestructura](./INFRASTRUCTURE-OPTIONS.md) y cerrar los pendientes altos de [seguridad](./SECURITY-REVIEW.md).
2. Proteger el origen: Studio solo debe aceptar tráfico del gateway.
3. En Studio: `NODE_ENV=production`, `JWT_JWKS_URL`, `CORS_ORIGINS` y roles explícitos.
4. En `platform/auth`: añadir `https://localhost`, el origen de la app Android, a `CORS_ORIGINS`.
5. Comprobar que Cloudflare permite WebSockets. Cloudflare también puede cortar peticiones REST largas: convendría
   que clonar pase a ser una tarea en segundo plano.
6. Añadir las rutas y desplegar primero en un entorno de pruebas.

**Reversión:** quitar los dos bloques `location` y recargar nginx; ninguna otra ruta depende de ellos.

Los 429 que emite nginx no llevan cabeceras CORS, así que el cliente los verá como error de red.
