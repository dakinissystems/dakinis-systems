# Smoke paso 4–6 — hoja de ejecución (puerta A)

**Cuándo:** tras deploy Core KPI `stock_alertas` = `lowStock` (rama/PR abajo)  
**Checklist formal:** `DEV-005-revalidacion-checklist.md`  
**Duración estimada:** 30–45 min · hard refresh / ventana privada

## Preflight

- [x] Hub `/health` OK · Core `/health` OK (17:25 · API uptime ~12 h)  
- [ ] Ctrl+Shift+R en Hub y One (una vez; no spamear Reintentar)  
- [ ] Builds: Hub **`7f91efa`** · Core **`a7d3605`** (429 backoff) · `576461b` cobro · `1eb74fb` summaries · `0428331` openOrders

## Comparadores (no improvisar)

| Hub card | Comparar con |
|----------|----------------|
| Inventario | Panel KPI **stock_alertas** (= lowStock) **o** conteo items `quantity ≤ min` |
| Operaciones | Panel **comandas_abiertas** / lista órdenes abiertas |

## Pasos rápidos (orden de esta sesión)

**A — Contraste (bloquea Go A)**  
1. One Panel → **Actualizar** → anotar `stock_alertas` y `comandas_abiertas` (con #2 abierta → comandas≈**1**).  
2. Hub Mi día → Inventario **=** stock · Operaciones **=** comandas · «Actualizado …» sí/no.  
3. Pegar ambos textos aquí / en el log.

**B — Salón / 006D**  
4. Salón 1 **Libre** · Salón 2 **ocupada** (comanda #2).  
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
| Ops Hub=Panel | **revalidar** | #1 cobrada · **#2 Piripi abierta** (Salón 2, 04:52) · esperar comandas=**1** y Hub Ops=**1** |
| «Actualizado …» | **fix→revalidar** | Hub `7f91efa` |
| 429 storms | **fix** | `a7d3605` · GTM/FB = adblock · esperar 1 min si vuelve el 429 |
| 006D reload | ⬜ | |
| Salón mesa | **parcial** | #1 Ya enviado + cobro PASS · #2 Ya enviado + ticket PASS · ⬜ Salón 1 Libre / Salón 2 ocupada |
| User Accepted ×6 | ⬜ | |
| **Go A** | ⬜ | bloqueado en este re-paste |

Pegar resultados en `DEV-005-intervenciones-log.md`.
