# DEV-006 — UX Functional Consistency

## Producto
Hub + Dakinis One (ciclo); contratos reutilizables para ecosistema

## Dominio
Experiencia unificada · atención · widgets · RBAC UX · shells

## Objetivo
Asegurar que las funcionalidades implementadas en One y Hub tienen un comportamiento **consistente y verificable** (no solo rutas/pantallas).

## Estado
**In progress** — slice **006C + 006D** en Hub `main` (2026-11-28).  
DEV-005 permanece go condicional (smoke humano residual).

## Repositorio
ops (`tmp/`) · hub / internal / core

## Dependencias
DEV-005 go condicional OK · DEV-002/003 en main · UX MD

## Subtareas

| ID | Resultado esperado | Estado |
|----|--------------------|--------|
| DEV-006A | Matriz roles × superficies | Diferido |
| DEV-006B | Severity Critical/Warning/Info + status Open/… | **Parcial / lifecycle diferido** — UI Info split · status=`open` · filter Hub · Ack/Snooze UI → post smoke DEV-005 |
| DEV-006C | Widgets fuente live stock/ops + last_update | **Código + deploy** Core `1ce1bda` · Internal `c9319f3` · Hub `ad8e77d` · ⬜ smoke humano |
| DEV-006D | loading/error/empty consistentes | **Código + deploy** Hub `fa7cd85` · prod chunk `DashboardPage-BsQgrL7c.js` (Actualizado + error banner) · ⬜ smoke humano |
| DEV-006E | Deep links allowlist + permiso | Diferido |
| DEV-006F | Tablet hospitality a11y | Diferido |

## Slice entregado (006C + 006D + 006B residual)

### Flujo live (006C)
1. Core `StockSummary` / `OrderSummary` → POST Internal `stock.summary` / `order.summary` con `{ count, at }`  
2. Internal override `core_low_stock_count` / `core_orders_pending` preferiendo summary; fallback recount timeline  
3. Hub widgets confían count si hay `*_updated_at`; muestran «Actualizado …»  
4. Atención: `status: open` por defecto; resolved/snoozed no entran en «requieren acción»

### Estados widget (006D)
1. Contrato `loading | error | empty | ready` en `dakinisHubResolveWidgetState`  
2. Cards One siempre montadas (incl. loading); CTA oculto en loading  
3. `dbError` / fallo soft de dashboard → banner + cards error (no página en blanco)  
4. Solo 401 hard-blockea a login  

### Aceptación smoke
- [ ] One Inventario → Hub Inventario ≈ Panel stock_alertas (±1)  
- [ ] Abrir/cerrar comanda → Hub Operaciones ≈ comandas abiertas  
- [ ] Stock critical en atención si count>0; LifeFlow en Información  
- [ ] Cards One muestran last update tras summary  
- [ ] Reload Hub: cards pasan loading → ready/empty (no salto a vacío falso)  
- [ ] Fallo Internal (o throttle): banner + Inventario/Operaciones en error, Mi día usable  

## Criterios de aceptación (ficha)
- [ ] 006A–006F cerrados o deferred con dueño  
- [x] 006C código + 006B mínimo merged  
- [x] 006D código merged Hub  
- [ ] UX MD madurez actualizada post-smoke  
- [ ] Evidencia walkthrough o smoke post-006  

## Evidencias
- Core `1ce1bda` · Internal `c9319f3` · Hub `ad8e77d` (006C) · Hub `fa7cd85` (006D)  
- Branches `feat/dev-006c-live-widget-summaries` · `feat/dev-006d-widget-states` (FF a main)

## Siguiente
1. Smoke humano DEV-005 + 006C/D (checklist `DEV-005-revalidacion-checklist.md`).  
2. **006B lifecycle (Ack/Snooze) diferido** hasta go formal DEV-005 — dueño: Hub.  
3. 006A / 006E / 006F tras go formal DEV-005 o en paralelo P2.  
