# DEV-002 — Dakinis One operativo E2E

## Producto
Dakinis One

## Dominio
Hospitality / Inventory / CRM (staff)

## Objetivo
Que un restaurante complete el circuito diario sin módulos nuevos grandes.

## Estado
Code complete · main `#22`–`#25` · listo para smoke browser / DEV-005

## Repositorio
dakinis-core (api + web)

## Dependencias
DEV-001 (Auth/RBAC/tenant) · Auth · Hub invites (workspace)

## Comportamiento esperado / foto código
| Funcionalidad | Criterio | Código (foto) |
|---------------|----------|---------------|
| Acceso | Login funcional | Auth + Core session `[impl]` |
| Organización | Alta y contexto | tenant/business `[impl]` · picker multi-tenant UI `[partial]` |
| Establecimientos | Crear/admin ubicación | CRUD branches Settings `#24` `[verified]` |
| Personal | Invitar empleados | Hub invite + accept + One CTA `#11` · onboarding Hub `#23` `[impl]` |
| RBAC | Permisos API + UI | API admin gates `[tested]` · UI Settings hide `#22` `[verified]` |
| Hospitality | Ops habituales | comandas/ventas `[impl]` |
| Inventario | Consultar/actualizar | supply/stock + menu CSV `[impl]` |
| Auditoría | Ops sensibles | cash-close + role/stock `#25` `[verified]` |
| Onboarding | Config inicial | B10 checklist · invite → Hub `[impl]` |

## Gaps residuales (no bloquean walkthrough)
- Multi-tenant picker UI post-login `[partial]`
- Admin audit list UI (persistencia sí; listado admin no)
- Sync Hub workspace member → Core `users` row hasta primer exchange

## Siguiente paso concreto
Ejecutar guion DEV-005 · anotar intervenciones · go/no-go.

## Criterios de aceptación
Copérnico usa el flujo anterior sin intervención continua del desarrollador.

## Evidencias
Core `#22`–`#25` · Hub `#9`–`#11` · Internal `#6`
