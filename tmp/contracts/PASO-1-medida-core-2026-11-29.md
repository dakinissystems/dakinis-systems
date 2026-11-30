# Paso 1 — Medida Core/Internal

**Fecha:** 2026-11-29  
**Método:** código Core/Internal/Hub + tests de definición  
**Estado:** **código cerrado** · falta contraste humano Panel↔Hub en prod (paso 4)

---

## Stock (`StockSummary`)

| Hallazgo | Evidencia |
|----------|-----------|
| Criterio summary / Hub | `quantity <= min_quantity` en `tenant_stock_items` · count = **productos** |
| Emit | `dakinisSyncLowStockToHub` → `stock.summary` `{ count, at, source }` · `as_of_source=computed` |
| Location | No filtrado (mono-ubicación piloto) |
| Idempotencia | `eventId` día + count |

### Panel vs Hub — alineado (fix código)

| Superficie | Definición |
|------------|------------|
| **Panel `stock_alertas`** | **`lowStock` only** (`dakinisDashboardKpiValues` · rama `feat/dev-006c-panel-lowstock-kpi`) |
| **Hub Inventario / StockSummary** | **`lowStock` only** |

Antes el KPI sumaba `supply_alerts + lowStock` (clase I-4). Smoke puede comparar Hub ↔ Panel KPI tras deploy.

## Order (`OrderSummary`)

| Hallazgo | Evidencia |
|----------|-----------|
| Criterio | `dakinisCountOpenRestaurantOrders` ≡ predicado `tenant-signals` openOrders |
| Abiertos | status/estado ∉ entregada, cancelada, cerrada, /cancel/i |
| Cocina / «Ya enviado» | Siguen **abiertas** |
| Gap list summary | `dakinisOrdersList` **LIMIT 80** · Panel signals **sin** LIMIT en el filter |
| Cadencia emit | Slot **1 min** |

**Tests:** `api/test/summary-definition-contract.test.js` (rama `feat/dev-006c-summary-contract-tests`).

## Mesa / #27 / #28

| Hallazgo | Evidencia |
|----------|-----------|
| #27 | `useRestaurantComandasSection`: clear mesa solo si `status === "entregada"` (cobro); envío cocina **no** clear |
| Ocupada | `dakinisTableIsOccupied`: carrito \| sesión abierta \| comanda abierta por label mesa |
| Libre | UI «Libre» cuando `!busy` · invariante objetivo: **Libre ⇔ no ops abiertas** |
| #28 | Modal «Ya enviado a cocina» en `RestaurantMesasPanel.jsx` |
| Tests floor | `restaurantFloorPlan.occupied.test.js` |

**Pendiente:** smoke Salón humano (paso 4–6).

## Roles

admin/owner vs member · sin Manager UX · Settings member 403 `#22`.

## Cadencia → ventana (provisional)

| Summary | Código | Ventana mínima provisional |
|---------|--------|----------------------------|
| Stock | sync on adjust / sync low-stock | ≥ intervalo entre syncs observados en prod |
| Order | emit por minuto | **≥ 60s** |

## Checklist paso 1

- [x] Criterio stock summary en código  
- [x] Criterio order summary ≡ signals  
- [x] Documentar divergencia Panel `stock_alertas` compuesto  
- [x] #27/#28 localizados en código + tests ocupada  
- [x] Contract test OrderSummary (+ doc stock) en Core  
- [x] Architecture-ish Hub: live `updated_at` gana a timeline  
- [ ] Contraste prod Panel↔Hub (humano · paso 4)  
- [ ] Cadencia real «Actualizado …» en prod  

## Siguiente (paso 2–3)

1. Congelar decision: comparador stock = `lowStock` (actualizar contrato).  
2. Merge tests Core + Hub.  
3. Smoke navegador con comparador correcto (no KPI compuesto).  
