# StockSummaryV1 — contrato (working copy)

**Estado:** draft · working copy en `tmp/contracts/`  
**Freeze →** `docs/contracts/stock-summary-v1.md` cuando contract test verde vs Core real  
**Dueño de la definición:** Core  
**Consumidores:** Internal (propaga) · Hub (presenta)  
**Ciclo:** DEV-006C · CICLO v1.1.1 §4.1

---

## 1. Principio

Hub **no** calcula agregados. Core emite el count oficial. Internal almacena/propaga. Hub renderiza.

## 2. Payload (schema_version 1)

```json
{
  "summary_type": "stock",
  "schema_version": 1,
  "definition_version": "1.0",
  "scope": {
    "organization_id": "uuid-or-business-id",
    "location_id": null
  },
  "data": {
    "low_stock_count": 0
  },
  "as_of": "2026-11-28T16:00:00.000Z",
  "as_of_source": "computed",
  "computed_at": "2026-11-28T16:00:00.000Z"
}
```

| Campo | Significado |
|-------|-------------|
| `schema_version` | Forma del JSON |
| `definition_version` | Significado del indicador |
| `scope` | Tenant/negocio (+ ubicación cuando exista) |
| `data.low_stock_count` | Nº de **productos** bajo mínimo |
| `as_of` | Momento al que corresponden los datos |
| `as_of_source` | `persisted` \| `computed` |
| `computed_at` | Momento del cálculo del summary |

**Hub añade al presentar:** `fetched_at`, `freshness` ∈ {fresh, aging, stale, unknown}.

Hoy Core emite vía timeline/event: `{ count, at, source: "tenant_stock_items" }` (`hub-timeline-bridge` ← `StockSummary`). El freeze debe alinear nombres (`count` → `low_stock_count`) o documentar alias estable.

## 3. definition_version 1.0 (criterio de negocio)

**Criterio (foto código Core `dakinisSyncLowStockToHub`):**

```sql
SELECT … FROM tenant_stock_items
WHERE business_id = ?
  AND quantity <= min_quantity
```

| Incluye | Excluye (hoy / gaps) |
|---------|----------------------|
| Ítems con `quantity <= min_quantity` | — |
| Conteo de **filas/productos**, no unidades | Productos “archivados” — **no hay flag** en query actual (gap → formalizar en v1.1 si aparece) |
| Scope = `business_id` (tenant) | **location_id:** no filtrado hoy (piloto mono-ubicación; declarar) |

**Comparador canónico para smoke:** Hub Inventario ↔ Panel KPI **`stock_alertas`** (= `lowStock`).

| Superficie | Definición |
|------------|------------|
| Hub / StockSummary | `lowStock` (`quantity <= min_quantity`) |
| Panel `stock_alertas` | **igual** `lowStock` (fix DEV-006C — ya no suma `supply_alerts`) |

`signals.stockAlerts` (supply + low) puede seguir existiendo para otros usos; **no** alimenta el KPI restaurante.

## 4. Compatibilidad

- Hub declara versiones soportadas (p.ej. `["1.0"]`).
- `definition_version` desconocida → **degradar la card** (error honesto) · **no** tumbar Mi día.
- Tests: compatible · desconocida · incompleta · scope ajeno.

## 5. Frescura `unknown`

Se activa si falta `as_of`, falta `as_of_source`, o divergencia de reloj Hub↔Core > umbral (p.ej. `as_of` futuro vs `computed_at`).  
UI: dato con etiqueta «frescura desconocida» · **no** Fresh.

## 6. Ventana de consistencia

Fijar tras medir cadencia real (paso 1 CICLO). Smoke:

- Si `as_of` coincide → igualdad **exacta** Hub ↔ Panel.
- Si difiere → diferencia explicable por ops entre timestamps (o 0 si no hubo).  
**Sin tolerancia ±1.**

## 7. Emisión actual (referencia implementación)

| Pieza | Ubicación |
|-------|-----------|
| Emit | `core/api/src/api/tenant-restaurant.js` → `StockSummary` |
| Bridge | `hub-timeline-bridge.js` → event `stock.summary` |
| Prefer | Internal `hub-stock-count.js` |
| Widget | Hub `core-stock-alerts` |

## 8. Checklist freeze

- [ ] Contraste query Panel vs `dakinisSyncLowStockToHub`
- [ ] Payload versionado (o alias documentado)
- [ ] Contract test Core↔Internal↔Hub
- [ ] Architecture test: Hub no agrega `tenant_stock_items` / timeline para el count
- [ ] Promover a `docs/contracts/stock-summary-v1.md`
