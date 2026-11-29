# DEV-005 — Preflight (antes del walkthrough humano)

**Fecha:** 2026-11-27  
**Objetivo:** confirmar que prod está listo para el guion; no sustituye el walkthrough.

## Health prod

| Servicio | Resultado | Nota |
|----------|-----------|------|
| Hub `hub.dakinissystems.com/health` | **200** live | Login UI OK (form Email/Contraseña/Tenant) |
| Auth `auth.dakinissystems.com/health` | **200** ok · JWKS ES256 | |
| Gateway `api.dakinissystems.com/health` | **200** ok | |
| Core `core.dakinissystems.com/health` | **200** (HTML SPA) | Health JSON vía MCP probe previo ok; path `/health` sirve front |
| Internal hostname público | FAIL DNS | Esperado; Hub habla Internal por Railway/private |
| Billing health | FAIL / no crítico | B6 cobro ⏸ |

## Browser

- Tab Hub en `/login` — **sin sesión** → walkthrough empieza en paso A.1  
- No ejecutar login automático (credenciales del piloto).

## Materiales listos

| Artefacto | Uso |
|-----------|-----|
| `tmp/DEV-005-walkthrough-piloto.md` | Guion 23 pasos |
| `tmp/DEV-005-intervenciones-log.md` | Log + comprensión Hub↔One |
| `tmp/ux-dakinis-completo-2026-11-27.md` §14 P0 | Checklist aceptación |
| `tmp/B9-hub-midia-browser-checklist.md` | Cards Inventario/Pedidos |

## Cuentas necesarias (piloto)

- [ ] Admin workspace (Hub + One)  
- [ ] Member (segunda sesión / ventana privada)  
- [ ] Tenant slug correcto en login Hub  

## Nav ciclo (pre-walkthrough)

Hub PR **#12** merged 2026-11-27 (`db4fa26`): sidebar solo **Mi día** + Cuenta.  
**Siguiente:** deploy Railway Hub → confirmar en browser que nav no muestra Agenda/Actividad… → sesión humana DEV-005.

## Decisión preflight

**GO técnico para agendar sesión humana.**  
Bloqueo restante: persona ≠ desarrollador + credenciales en vivo · preferible Hub `#12` en prod.

## Durante la sesión (orden corto)

1. Abrir log vacío y cronómetro  
2. Seguir guion A→F sin adelantar pistas en paso 18 (Hub↔One)  
3. Anotar nav vacía / widgets falso-OK / deep links rotos como P0  
4. Cierre go/no-go → si go, siguiente ciclo DEV-006 (no abrir código 006 ahora)
