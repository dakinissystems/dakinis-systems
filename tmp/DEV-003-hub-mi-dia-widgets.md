# DEV-003 — Hub Mi día + widgets One

## Producto
Hub ↔ Dakinis One

## Dominio
Experience / Attention

## Objetivo
Mi día muestra atención operativa real de One y navega al sitio donde se resuelve.

## Estado
Code complete · Hub `#9`–`#11` + Internal `#6` · browser login `[verified]` · smoke deep links en DEV-005

## Repositorio
dakinis-hub · dakinis-core · dakinis-internal (attention SoT)

## Dependencias
DEV-002 datos One · sesión Hub · Internal facades

## Comportamiento esperado
1. Login Hub desde navegador.
2. **Widget inventario:** stock, alertas, ítems que piden atención → deep-link inventario One.
3. **Widget operaciones:** pedidos/ops pendientes → deep-link pantalla de resolución.
4. Permisos: sin entitlement/rol → degradación clara, no datos ajenos.
5. No implementar aún agenda/assistant/search global.

## Backend
Internal attention · APIs Core inventario/ops consumidas con authz · registro widget

## Frontend
Mi día · 2 widgets · deep links · estados error/permiso/vacío

## Seguridad
Tenant isolation · RBAC · no Redis-only como verdad de notificaciones

## Tests
B9 paths código · smoke experience (Hub→deep-link) · browser walkthrough

## Criterios de aceptación
Piloto ve alertas reales y resuelve desde Hub sin ayuda del desarrollador.

## Evidencias
tmp/B9-* · smoke-commercial-circuit

## Siguiente paso
1. Merge PR Hub DEV-003 + Internal `core-stock-alerts` widget values.
2. Smoke browser: card Inventario / Operaciones → deep-link One.
3. Si `core_low_stock_count` / `core_orders_pending` vienen 0/null, validar datos One (DEV-002) no solo UI Hub.
