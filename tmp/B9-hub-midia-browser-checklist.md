# Hub Mi día — residual B9

**Código:** **PASS** — live events 5/5 · One attention builder 3/3 (`feat/dev-003-one-widgets-midia`)  
**Browser ops:** parcial — login + Mi día + cards OK 2026-11-27 · deep links click ⬜ (ver `DEV-005-intervenciones-log.md`)  
**2026-12-04:** Hub prod abre `/login` (sin credenciales en agente). Tests B9 locales **PASS** tras arreglar imports de `hub-core-action-path` → monorepo `packages/`. Click deep-link sigue ⬜ hasta sesión piloto.

## Cubierto en tests (sin cobro)

| Caso | Test |
|------|------|
| `stock.low` → Ver inventario → `open-core-inventory` | `test/hub-live-attention.test.js` |
| Path seguro `/app/inventario` | `test/hub-core-action-path.test.js` (+ Hub allowlist) |
| Pedidos → `/app/ventas` | mismos suites |
| Mi día One: stock+ops, sin demo, CTAs | `test/hub-one-attention.test.js` |

## Browser (cuando haya sesión)

1. Login Hub IdP piloto (`heladeria-copernico` u operador)  
2. Mi día → stock bajo → **Ver inventario**  
3. Mi día → pedido → **Ver pedidos**  
4. Marcar PASS aquí con fecha  
