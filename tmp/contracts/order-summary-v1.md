# OrderSummaryV1 — contrato (working copy)

**Estado:** draft · working copy en `tmp/contracts/`  
**Freeze →** `docs/contracts/order-summary-v1.md` cuando contract test verde vs Core real  
**Dueño de la definición:** Core  
**Consumidores:** Internal (propaga) · Hub (presenta)  
**Ciclo:** DEV-006C · CICLO v1.1.1 §4.1

---

## 1. Principio

Hub **no** calcula agregados. Core emite el count oficial de operaciones/comandas abiertas.

## 2. Payload (schema_version 1)

```json
{
  "summary_type": "order",
  "schema_version": 1,
  "definition_version": "1.0",
  "scope": {
    "organization_id": "uuid-or-business-id",
    "location_id": null
  },
  "data": {
    "orders_pending_count": 0
  },
  "as_of": "2026-11-28T16:00:00.000Z",
  "as_of_source": "computed",
  "computed_at": "2026-11-28T16:00:00.000Z"
}
```

Hoy Core/bridge emiten `{ count, status: "pending", at, source: "restaurant_orders" }`. Freeze: alinear `count` → `orders_pending_count` o alias documentado.

**Hub añade:** `fetched_at`, `freshness` ∈ {fresh, aging, stale, unknown}.

## 3. definition_version 1.0 (criterio de negocio)

**Fuente código:** `dakinisCountOpenRestaurantOrders` en `OrderService.js` (misma regla que Panel / tenant-signals).

Una orden cuenta como **abierta** si:

```text
status = lower(payload.status || payload.estado)
status no vacío
AND status ∉ { entregada, cancelada, cerrada }
AND status no match /cancel/i
```

| Incluye (ejemplos tipicos) | Excluye |
|----------------------------|---------|
| `nueva`, `cocina`, `lista`, `enviada`, … (cualquier no cerrado) | `entregada` · `cancelada` · `cerrada` · *cancel* |
| Comandas sala y delivery en lista reciente (limit 80 en list) | Órdenes sin status |

**Notas / gaps a medir en paso 1:**

- ¿`lista` / «Ya enviado» siguen abiertas? (sí, según regla actual — hasta `entregada`/`cerrada`)  
- Limit `ORDER BY created_at DESC LIMIT 80` puede subcontar negocios con >80 abiertas (gap)  
- Scope = `business_id` · **location_id** no filtrado (piloto mono-ubicación)  
- Emisión: `dakinisSyncOrderSummaryToHub` · eventId por minuto (`YYYY-MM-DDTHH:MM`)

## 4. Compatibilidad / frescura / ventana

Igual que `stock-summary-v1.md` §4–§6:

- Versión desconocida → degradar **card**, no Hub.  
- `unknown` si falta `as_of` / `as_of_source` o reloj divergente.  
- Smoke: igualdad exacta si mismo `as_of` · sin ±1.

## 5. Emisión actual (referencia)

| Pieza | Ubicación |
|-------|-----------|
| Count + emit | `OrderService.js` → `OrderSummary` |
| Bridge | `hub-timeline-bridge.js` → `order.summary` |
| Prefer | Internal `hub-orders-pending.js` |
| Widget | Hub `core-orders-pending` |

## 6. Checklist freeze

- [ ] Contraste Panel comandas abiertas vs `dakinisCountOpenRestaurantOrders`
- [ ] Documentar enum de status observados en Copérnico
- [ ] Contract test Core↔Internal↔Hub
- [ ] Architecture test: Hub no recuenta timeline `order%` como SoT
- [ ] Promover a `docs/contracts/order-summary-v1.md`
