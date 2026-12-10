# ADR-017 — Revocación de sesión: fail-open ante Redis/Auth caídos

**Estado:** aceptado (ampliado 10 dic 2026)  
**IDs relacionados:** puerta 3 STATUS · `DEV-H2-POLICY` · `DEV-REVOK-X`

## Contexto

Auth emite access tokens con `sid` (familia de refresh). Al revocar:

1. Auth marca `revoked_at` en `dakinis_auth.refresh_tokens`.
2. Auth publica `session.revoked` (HMAC) a `PRODUCT_WEBHOOK_URLS`.
3. Los receptores escriben Redis `dakinis:revoked-sid:{sid}` con TTL **20 min**.
4. Productos leen esa clave (o preguntan a Auth) antes de confiar en el JWT.

Si Redis no responde, o Auth no puede consultar `refresh_tokens` / no contesta `/verify`, el código **no corta** la petición: el access sigue hasta `exp` (`JWT_ACCESS_TTL`, por defecto **15m**).

Fail-closed (rechazar si no se puede comprobar) cortaría One, Hub e Internal en cada caída de Redis o de Auth.

Evidencia live 10 dic (almacenes OK): Auth `verify`→401 y Hub dashboard→401 tras revoke (`docs/evidence/auth-session-revoke-cross-20261210.txt`, Hub `098dad1`).

## Tres comportamientos (+ JWT sin sid)

| Tipo de sesión | Mecanismo de corte | Si falla el almacén / dependencia |
|----------------|--------------------|-----------------------------------|
| **Auth** (familia refresh) | Postgres `dakinis_auth.refresh_tokens` en verify/middleware | **Fail-open** — familia se trata como abierta |
| **Productos / Core** con `sid` Auth | Redis `dakinis:revoked-sid:{sid}` (+ webhook HMAC). Core además puede llamar Auth `/verify` (`authFamilyClosed`) | **Fail-open** — sin clave, error `get`, o Auth `/verify` caído → no revocada |
| **Hub** con `sid` Auth | `GET` Auth `/verify` (timeout 800 ms); propaga `session_revoked` / `SESSION_REVOKED` del upstream | **Fail-open** — timeout/error de verify → sesión abierta hasta `exp` |
| **Core login local** `corelocal:` | Postgres `local_sessions` | **Fail-closed** — `localSessionOpen` → false en catch |
| **JWT sin `sid`** | No hay consulta de revocación | Válido hasta `exp` (no hay revocación mid-TTL) |

No hay una sola política de ecosistema. La asimetría de Core local es deliberada: la sesión de negocio no depende de Redis.

## Decisión

Mantener **fail-open** para Auth (familia), Redis de productos y Hub→Auth `/verify`.

### Reglas fijas

1. Sin Redis, error de `get`, o clave ausente → la sesión **no** se trata como revocada en productos.
2. En Auth, sin `sid` no consulta; si la consulta a `refresh_tokens` lanza → familia abierta.
3. En Hub/Core, si Auth `/verify` no responde o lanza → no se corta por familia (queda Redis en Core si aplica).
4. El tope de daño es la caducidad del access: **no** alargar `JWT_ACCESS_TTL` para compensar.
5. Redis marca revocación ~**20 min** (`EX`); el access típico es ≤15 m → la clave cubre la vida del access.
6. El login local de Core (`corelocal:`) usa Postgres/`local_sessions`. Si esa tabla falla al comprobar, Core **sí** corta.

### Separación: tolerancia operativa vs garantía de seguridad

| | Tolerancia operativa (hoy) | Garantía de seguridad (objetivo futuro) |
|--|----------------------------|----------------------------------------|
| Meta | No tumbar el negocio si cae Redis/Auth | Corte inmediato tras revoke en todos los productos |
| Comportamiento | Access revocado puede vivir hasta `exp` sin aviso | Fail-closed o réplica HA + ensayo de caída |
| Aceptable mientras | Access corto (≤15 m), webhooks configurados, evidencias live con Redis OK | Segundo negocio / amenaza de token robado a escala |

**No** pasar a fail-closed automático sin Redis HA (o réplica de revocaciones), ensayo de caída y un ADR que reemplace este.

### Matriz de caída (qué sigue / qué no)

| Escenario | Auth `/verify` o familia | Productos vía Redis | Hub | Admin “logout global / rotar secreto” |
|-----------|--------------------------|---------------------|-----|----------------------------------------|
| Todo OK + revoke | Corta (401 / `session_revoked`) | Corta si webhook escribió la clave | Corta vía `/verify` | Disponible |
| Redis caído; Auth OK | Auth corta su superficie | **No corta** hasta `exp` (salvo memoria de proceso) | Corta vía `/verify` | Revoke Auth OK; fan-out Redis falla → reintentar |
| Auth Postgres caído | **No corta** familia (fail-open) | Solo si Redis ya tenía la clave | **No corta** (verify error → open) | Esperar recuperación Auth |
| Auth HTTP caído; Redis OK | N/A en Auth | Corta si la clave está | **No corta** (verify error) | Parcial |
| Webhook incompleto (`PRODUCT_WEBHOOK_URLS`) | Auth corta | Productos omitidos no ven el sid | Hub aún corta vía `/verify` | Completar URLs |
| Token **sin** `sid` | No aplica familia | No aplica Redis sid | No aplica | Esperar `exp` o rotar `JWT_SECRET` |

### Inventario (lectores / escritores)

| Servicio | Rol |
|----------|-----|
| Auth | Escribe `revoked_at`; emite `session.revoked`; verify fail-open en DB |
| Internal / Search / Notifications / AkoeNet | `POST /auth-events` → `rememberRevokedSession` (Redis TTL 20 m) |
| Core | Lee Redis; `authFamilyClosed` (+ Auth `/verify`); `corelocal:` fail-closed |
| Hub | Auth `/verify` fail-open; propaga errores `session_revoked` / `SESSION_REVOKED` |
| Search workers | Misma clave Redis si el proceso la consulta; sin clave/config → hasta `exp` |

## Consecuencias

- Una sesión revocada puede seguir usándose hasta `exp` si el aviso no llega o Redis/Auth fallan en el camino del producto.
- La puerta 3 no se cierra solo con código: hace falta evidencia con almacenes OK **y** política explícita de caída (este ADR).
- No se “arregla” silenciando el fail-open sin aceptar el corte de disponibilidad.
- Hub ya no confía solo en crypto del JWT: pregunta a Auth; si Auth no contesta, conserva tolerancia operativa.

## Evidencia y ensayos

| Ensayo | Resultado | Artefacto |
|--------|-----------|-----------|
| Revoke → Auth verify 401 | PASS live | `docs/evidence/auth-session-revoke-20261210.txt` |
| Revoke → Hub dashboard 401 | PASS live (deploy `098dad1`) | `docs/evidence/auth-session-revoke-cross-20261210.txt` |
| Hub cuando Auth `/verify` lanza | Fail-open (sesión sigue) | `platform/hub/test/auth-session.test.js` |
| Core Redis hit / miss / Auth verify | Unit | `platform/core/api/test/revoked-session.test.js` |
| Redis **parado** en prod | **No ejecutado** (riesgo operativo) | Comportamiento = fila “Redis caído” de la matriz; no inventar PASS |
| Redis **inalcanzable** en Search staging | PASS 10 dic (`dev-h2-chaos-redis-staging-20261210.txt`, `f59c843`) | `REDIS_URL`→localhost muerto; actor query 200 `mode=no_redis`; sin tumbar el plugin Redis |

Ensayo Redis-down en entorno controlado queda residual (`DEV-H2-CHAOS`); no bloquea aceptar la política fail-open documentada aquí.

## Trabajo residual

- Completar `PRODUCT_WEBHOOK_URLS` reales y verificar fan-out Search/Notifications.
- Ensayo controlado Redis parado (staging) → ventana hasta `exp`.
- No emitir access sin `sid` en flujos nuevos.
- Sustituir este ADR solo con HA + fail-closed + criterio de aceptación escrito.
