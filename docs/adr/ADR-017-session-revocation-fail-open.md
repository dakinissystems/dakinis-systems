# ADR-017 — Revocación de sesión: fail-open ante Redis/Auth caídos

## Contexto

Auth emite access tokens con `sid` (familia de refresh). Al revocar, se emite `session.revoked` y los productos marcan `dakinis:revoked-sid:{sid}` en Redis. Core, Internal, Search, Notifications y AkoeNet leen esa clave.

Si Redis no responde, o si Auth no puede consultar `refresh_tokens` al verificar la familia, el código actual **no corta** la petición: el access sigue hasta `exp` (`JWT_ACCESS_TTL`, 15 min si no se define).

Fail-closed (rechazar si no se puede comprobar) cortaría One, Hub e Internal en cada caída de Redis.

## Tres comportamientos (no una sola política)

| Tipo de sesión | Mecanismo | Si falla el almacén |
|----------------|-----------|---------------------|
| Auth (familia refresh) | Consulta Postgres `dakinis_auth.refresh_tokens` | **Fail-open** (familia se trata como abierta) |
| Productos / Core con `sid` de Auth | Redis `dakinis:revoked-sid:{sid}` (+ webhook HMAC) | **Fail-open** (sin clave / error get → no revocada) |
| Core login local `corelocal:` | Postgres `local_sessions` | **Fail-closed** (`localSessionOpen` → false en catch) |
| JWT **sin** `sid` | No hay consulta de revocación | Válido hasta `exp` |

Esa asimetría es deliberada en Core local (la sesión de negocio no depende de Redis). En el resto del ecosistema, la tolerancia operativa gana a la garantía inmediata de corte.

## Decisión

Mantener **fail-open** para la comprobación de revocación en caché/DB de productos y en Auth:

1. Sin Redis, error de `get`, o clave ausente → la sesión **no** se trata como revocada.
2. En Auth, `accessFamilyOpen`: sin `sid` no consulta; si la consulta lanza → se trata la familia como abierta.
3. El tope de daño es la caducidad del access token. No se alarga el access por encima de `JWT_ACCESS_TTL` para compensar.
4. El login local de Core (`corelocal:`) usa Postgres/`local_sessions`, no Redis. Si esa tabla falla al comprobar, Core **sí** corta.

### Qué puede continuar durante una caída

- Lecturas y escrituras de negocio con un access aún no caducado, aunque la familia ya estuviera revocada y el aviso no haya llegado.
- Operaciones que no consultan Redis ni la familia Auth.

### Qué no se garantiza

- Corte inmediato cross-product si Redis está caído o `PRODUCT_WEBHOOK_URLS` incompleto.
- Revocación de tokens emitidos sin `sid` (solo espera a `exp`).
- Disponibilidad de acciones administrativas que exigen comprobar revocación en vivo (rotar secretos / forzar logout global) si Auth o Redis no responden: hay que reintentar cuando el almacén vuelva.

Cambiar a fail-closed requiere:

- Redis de alta disponibilidad o réplica de lectura de revocaciones.
- Ensayo de caída y criterio de aceptación escrito.
- Un ADR que reemplace este.

## Consecuencias

- Una sesión revocada puede seguir usándose hasta `exp` si el aviso no llega o Redis está caído.
- La puerta 3 de STATUS no se cierra solo con código: hace falta evidencia con Redis vivo y con Redis parado (comportamiento documentado).
- No se “arregla” silenciando el fail-open sin aceptar el corte de disponibilidad.
- Documentar en evidencias la distinción: **tolerancia operativa** vs **garantía de seguridad**.

## Trabajo residual

- Ensayo: revoke → 401 en Auth; corte en Hub/Core/Internal/Search/Notifications con Redis OK.
- Ensayo: mismo revoke con Redis parado → documentar ventana hasta `exp` (no “arreglar” en silencio).
- Inventario de servicios que leen `dakinis:revoked-sid:` y URLs en `PRODUCT_WEBHOOK_URLS`.
