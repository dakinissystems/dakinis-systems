# ADR-017 — Revocación de sesión: fail-open ante Redis/Auth caídos

## Contexto

Auth emite access tokens con `sid` (familia de refresh). Al revocar, se emite `session.revoked` y los productos marcan `dakinis:revoked-sid:{sid}` en Redis. Core, Internal, Search, Notifications y AkoeNet leen esa clave.

Si Redis no responde, o si Auth no puede consultar `refresh_tokens` al verificar la familia, el código actual **no corta** la petición: el access sigue hasta `exp` (`JWT_ACCESS_TTL`, 15 min si no se define).

Fail-closed (rechazar si no se puede comprobar) cortaría One, Hub e Internal en cada caída de Redis.

## Decisión

Mantener **fail-open** para la comprobación de revocación en caché/DB:

1. Sin Redis, error de `get`, o clave ausente → la sesión **no** se trata como revocada.
2. En Auth, `accessFamilyOpen`: sin `sid` no consulta; si la consulta lanza → se trata la familia como abierta.
3. El tope de daño es la caducidad del access token. No se alarga el access por encima de `JWT_ACCESS_TTL` para compensar.
4. El login local de Core (`corelocal:`) usa Postgres/`local_sessions`, no Redis. Si esa tabla falla al comprobar, Core **sí** corta (`localSessionOpen` → false en catch). Esa asimetría es deliberada: la sesión de negocio no depende de Redis.

Cambiar a fail-closed requiere:

- Redis de alta disponibilidad o réplica de lectura de revocaciones.
- Ensayo de caída y criterio de aceptación escrito.
- Un ADR que reemplace este.

## Consecuencias

- Una sesión revocada puede seguir usándose hasta `exp` si el aviso no llega o Redis está caído.
- La puerta 3 de STATUS no se cierra solo con código: hace falta evidencia con Redis vivo y con Redis parado (comportamiento documentado).
- No se “arregla” silenciando el fail-open sin aceptar el corte de disponibilidad.
