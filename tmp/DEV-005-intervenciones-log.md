# DEV-005 — Log de intervenciones (piloto)

**Fecha:** 2026-11-27  
**Piloto:** Heladería Copérnico  
**Observador:** Auto / ops  
**Entorno:** prod Hub + Core  

## Evidencia paso A — Hub Mi día

| Check | Resultado |
|-------|-----------|
| A.1 Login Hub | **PASS** |
| A.2 Mi día / cards One | **PASS** — Inventario `0` · Operaciones `2` · CTAs presentes |
| A.3 Abrir One (SSO) | **PASS** — Panel Copérnico · 21:23 |
| Nav ciclo `#12` | **PASS** — solo Mi día + Cuenta |

## Evidencia One (B/D/Sala)

| Check | Resultado |
|-------|-----------|
| Onboarding | **2/5** (equipo + carta); stock/venta en progreso |
| Stock | Harina +1000 g @ 21:42; resto 0 bajo mínimo (~10 refs) |
| Primera venta | **Comanda #1** Mozzarella 3,50 € · Salón 1 @ 21:43 |
| Mesa tras envío | Libre + modal vacío → I-13/I-14 · Core `#27`/`#28` merged |
| Alertas supply | Vacías; banner sistema limpio tras I-8 |

## Contraste Hub ↔ One (causa raíz)

| Señal | Hub | One | Causa |
|-------|-----|-----|-------|
| Inventario | 0 / sin críticas | ~10 bajo mínimo (live) | Hub `core_low_stock_count` = eventos `hub.timeline` `stock.low` 30d — **no** lee `tenant_stock_items`. Stock ya en 0 no emite `StockReduced` → I-4/I-11 |
| Operaciones | 2 pendientes | Panel comandas a veces 0 | Hub cuenta timeline `order%` con status=`pending`; Core usa `nueva`/`cocina`. Panel openOrders miraba `estado` legacy → Core `#29` |
| Mesa | — | Libre con #1 abierta | `clear` al enviar cocina → `#27`; modal sin enviados → `#28` |

## Intervenciones

| # | Paso | Qué pasó | Intervención | ¿Bloquea autonomía? |
|---|------|----------|--------------|---------------------|
| 1 | A–D | Login, SSO, stock, comanda sin ayuda | Ninguna en piloto | No |
| — | I-13/14 | Bugs mesa/modal | Dev fix PRs `#27`/`#28` | Parcial hasta deploy |

## Incidencias

| ID | Descripción | Sev | Estado |
|----|-------------|-----|--------|
| I-1 | «2 asuntos» vs 3 filas / calendario Info | P1 | **PASS** smoke 28-nov — Información aparte · resto taxonomía → DEV-006B |
| I-2 | Atención mezcla One+LifeFlow+plan | P1 | LifeFlow→Información **prod** · ⬜ hard refresh |
| I-3 | SSO Hub→One | — | **PASS** |
| I-4/I-11 | Hub Inv vs stock en actividad / atención | **P0** | DEV-006C live `stock.summary` en main · ⬜ smoke Inventario≈Panel |
| I-5 | Hub Ops vs One comandas | **P0** | DEV-006C live `order.summary` en main · ⬜ smoke Operaciones≈Panel |
| I-6 | Módulos «no proporciona dato» | P2 | open |
| I-7 | Críticas vs info stock no diferenciadas | P1 | **Código** — Core `criticalCount`/`warningCount` · Hub severity split · ⬜ smoke |
| I-8 | Error carga + sin alertas | P0 | mitigado UI |
| I-10 | Reintentar no-op | P0 | `#26` merged |
| I-12 | Stock inicial 0 | P1 ops | parcial (Harina OK) |
| I-13 | Mesa libre tras comanda | P0 | `#27` · web prod con fix · ⬜ Salón smoke |
| I-14 | Modal sin lo enviado | P0 | `#28` · «Ya enviado» en bundle prod · ⬜ Salón smoke |

## Comprensión Hub ↔ One (paso 18)

| Pregunta | Respuesta piloto | Evaluación |
|----------|------------------|------------|
| ¿Dónde ve atención? |  | ⬜ |
| ¿Dónde resuelve ops/stock? |  | ⬜ |

## Go / no-go

- [x] **Go condicional** — recorrido One funciona (stock+comanda); Hub widgets **no fiables** hasta DEV-006C  
- [ ] Go pleno  
- [ ] No-go  

**Siguiente sesión piloto (post-deploy):**  
1. One Inventario (StockLowSync `#30`) → Hub Mi día Inventario honesto (`#13`)  
2. Hub **Operaciones** vs One comandas (I-5 Internal `#7` + Core `#31`)  
3. Salón 1 → «Ya enviado» + cobrar (`#27`/`#28`)  
4. Atención: acciones vs **Información** (`#14`)  
5. Pregunta 18 Hub↔One → go/no-go formal  
