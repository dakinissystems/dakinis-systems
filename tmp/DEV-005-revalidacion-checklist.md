# DEV-005 — Revalidación post-deploy (checklist)

**Fecha:** 2026-11-28 ~04:25 UTC+1  
**Entorno:** prod Hub + Core + Internal — **deploys OK**

## Prod confirmado

| Fix | Evidencia |
|-----|-----------|
| Hub Inventario←timeline | smoke Inventario=1 |
| Hub attention stock | bundle `core-stock-from-timeline` |
| Hub I-2 LifeFlow→info | bundle `LifeFlow Score` + demote |
| Core Salón «Ya enviado» | `index-_bfrMw1L.js` contiene string · Last-Modified 28-nov 03:22 UTC |

## Smoke humano (hard refresh)

| # | Paso | Esperado | Resultado |
|---|------|----------|-----------|
| 1 | Hub Mi día atención | Stock **crítico** en asuntos · LifeFlow bajo **Información** | ⬜ |
| 2 | Inventario widget | ≥ 1 alerta · «Actualizado …» si hay summary | ⬜ (antes PASS=1) |
| 3 | One Panel comandas | = Operaciones Hub (hoy 2) | ⬜ |
| 4 | Reload Mi día | cards Inventario/Operaciones pasan loading → ready/empty (no falso OK) | ⬜ 006D |
| 5 | Salón mesa con comanda | «Ya enviado» + cobro · tras cobro **Libre** | ⬜ |
| 6 | Pregunta 18 | anotar en log | ⬜ |
| 7 | Go / no-go | actualizar log | **Go condicional** provisional |

## Notas

- Operaciones=2 puede ser correcto si cocina+delivery siguen abiertos.  
- Si stock crítico no aparece tras hard refresh: Ctrl+Shift+R / otra ventana privada.  
