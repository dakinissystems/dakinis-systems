# Smoke paso 4–6 — hoja de ejecución (puerta A)

**Cuándo:** tras deploy Core KPI `stock_alertas` = `lowStock` (rama/PR abajo)  
**Checklist formal:** `DEV-005-revalidacion-checklist.md`  
**Duración estimada:** 30–45 min · hard refresh / ventana privada

## Preflight

- [x] Hub `/health` OK · Core `/health` OK (17:25 · API uptime ~12 h)  
- [ ] Ctrl+Shift+R en Hub y One (una vez; no spamear Reintentar)  
- [ ] Builds: Hub **`7f91efa`** · Core **`bb36a1f`** (Caja vs mesa) · `a7d3605` 429 · `1eb74fb`/`0428331` summaries

## Comparadores (no improvisar)

| Hub card | Comparar con |
|----------|----------------|
| Inventario | Panel KPI **stock_alertas** (= lowStock) **o** conteo items `quantity ≤ min` |
| Operaciones | Panel **comandas_abiertas** / lista órdenes abiertas |

## Pasos rápidos (orden de esta sesión)

**A — Contraste (bloquea Go A)**  
1. One Panel → **Actualizar** → anotar `stock_alertas` y `comandas_abiertas` (ambas cobradas → comandas≈**0**).  
2. Hub Mi día → Inventario **=** stock · Operaciones **=** comandas (≈**0**) · «Actualizado …» sí/no.  
3. Pegar ambos textos aquí / en el log.

**B — Salón / 006D**  
4. Salón 1 y 2 **Libre** (ambas cobradas; Caja 2×tarjeta 6.49 € = ya cobrado, no pendiente).  
5. Reload Hub: cards loading→ready (no falso OK).  
6. CTA Inventario / Operaciones (deep link con sesión).

**C — Cierre puerta A**  
7. Atención: stock critical si N>0 · LifeFlow en Información (ya PASS I-2).  
8. Pregunta 18 + log User Accepted (§6.2) → Go/No-Go.

## Registro mínimo

| # | Resultado | Nota |
|---|-----------|------|
| Hub Mi día (paste) | **parcial PASS** | Inv=1 · Ops=2 · LifeFlow en Info · 03:38 · **stale** vs fixes posteriores |
| Inv Hub=Panel | **FAIL→revalidar** | Hub=1 · Panel stock=**9** (04:09) · Actualizar Panel empuja StockSummary (`1eb74fb`) |
| Ops Hub=Panel | **revalidar** | #1+#2 cobradas (Caja 6.49 €) · esperar comandas=**0** y Hub Ops=**0** |
| «Actualizado …» | **fix→revalidar** | Hub `7f91efa` |
| 429 storms | **fix** | `a7d3605` · GTM/FB = adblock |
| Caja vs mesa vacía | **PASS/clarificado** | Caja = ya cobrado · Core `bb36a1f` lead + pay muted |
| 006D reload | ⬜ | |
| Salón mesa | **parcial** | cobros PASS · ⬜ confirmar mesas Libre post-cobro |
| User Accepted ×6 | ⬜ | |
| **Go A** | ⬜ | bloqueado en este re-paste |

Pegar resultados en `DEV-005-intervenciones-log.md`.
