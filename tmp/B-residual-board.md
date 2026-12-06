# Tablero residual — circuito / puerta 2º negocio

**Actualizado:** 2026-12-06 ~21:20 CET  
**Fuente unificada:** `estructura-dakinis-y-D-2026-11-27.md` · canónico [`docs/STATUS.md`](../docs/STATUS.md)  
**Hub/One:** B9 · Salón · I-6/I-7 · COND · portal `#42` · Notif · **DEV-005 Go pleno** · **DEV-004 cerrado** · **006B PASS**  
**Código producto residual puerta:** day-0 + sale-deduct + carta recipe UI **PASS** live  
**Continuum ops prod (agente):** sale-deduct [#47](https://github.com/dakinissystems/dakinis-core/pull/47)/[#48](https://github.com/dakinissystems/dakinis-core/pull/48)/[#49](https://github.com/dakinissystems/dakinis-core/pull/49) **PASS** · **B6 aparcado** hasta cliente verdadero · staging ❌ desestimado  
**2026-12-06:** higiene Dependabot/audit multi-producto ✅ · Landing #11 oculta Copérnico del hero · dakinis-os Cosign + blue-build 1.14 ✅ · **ciclo vida datos P0** ✅ · **nómina smoke** ✅ · **deuda código agente cerrada**  
**Feedback 2026-12-06:** consolidar experiencias (no más superficie). P0 One validación · Hub contexto · tenant/auth · SA overlays/API. Doc `docs/TEMP-ANALISIS-FUNCIONAL-2026-12-06.md`

## Cerrado (código / ops)

Circuito · B11 · MFA · DEV-002/003 · 006C/D · I-4…I-7/I-13/I-14 · COND-003/005/007/008/A4 · COND-002 invite · COND-002 member→403 · portal `#42` · Notifications `#2` · **Go pleno** · **COND-001 user B** · **persona ajena (agente)** · Hub SSE · Workers Railway UI · **006B Ack/Snooze**

## Abierto — post-puerta

**DEV-004:** **CERRADO** live (D4-1…D4-6) · `tmp/DEV-004-kickoff.md`  
**006C/D/E smoke:** open/close + deep-link **PASS** · `tmp/B-d46-close-order-006c-evidencia.md`  
**I-7 live:** Panel split + Hub critical **PASS** · `tmp/B-i7-stock-severity-evidencia.md`  
**Internal mesh:** gateway fallback **PASS** · Core `b1aa9c2` · `tmp/B-internal-gateway-fallback-evidencia.md`  
**Hub SSE:** stream + badge **En vivo** UI **PASS** · `tmp/B-hub-sse-live-evidencia.md`  
**Workers Railway UI:** assistant-worker + scheduler Config File **PASS** · `tmp/B-railway-prod-workers-ops.md`  
**COND-001 user B:** **PASS** 05-dic · `ajena-smoke-bar-d5` vs Copérnico · `tmp/B-cond1-cross-tenant-evidencia.md`  
**Persona ajena (agente):** **PASS** · `tmp/B-persona-ajena-agent-evidencia.md`  
**006B Ack/Snooze:** **PASS live** · Hub [#18](https://github.com/dakinissystems/dakinis-hub/pull/18) · Internal [#9](https://github.com/dakinissystems/dakinis-internal-api/pull/9) · `tmp/B-006b-ack-snooze-evidencia.md`

**COND-008:** Ana Pérez · ana@ejemplo.com (**PASS**)  
**COND-002:** member→403 **PASS** (`member-admin-403-20261204.txt`)

## En vuelo — clientes verdaderos (day-0)

| Item | Estado |
|------|--------|
| **P0** kitchen seed qty=0 → I-7 | ✅ [#45](https://github.com/dakinissystems/dakinis-core/pull/45) merged `2b2cb07` |
| **P1** empresa checklist vs Settings | ✅ mismo PR |
| **P2** `/app/sala` alias | ✅ mismo PR |
| Smoke post-merge | ✅ web + P1 empresa live (`1/5` · ✓ empresa) |
| **P0 cleanup** pre-#45 qty=0 | ✅ [#46](https://github.com/dakinissystems/dakinis-core/pull/46) · Ajena stock alerts **0** |
| Sale deduct soft + `recipeSlug` | ✅ [#47](https://github.com/dakinissystems/dakinis-core/pull/47) `45b4f50` |
| Recipes-only (BOM sin I-7) | ✅ [#48](https://github.com/dakinissystems/dakinis-core/pull/48) `fc0a3b3` |
| Smoke SaleDeduct live | ✅ Ajena `ord_e62635a48aa34ad0` · 4× `venta` BOM · `tmp/B-sale-deduct-live-evidencia.md` |
| Carta UI link plato↔receta | ✅ [#49](https://github.com/dakinissystems/dakinis-core/pull/49) `90e9b2a` · `tmp/B-menu-recipe-slug-ui-evidencia.md` |
| Coste unitario de insumo → coste de producción | ✅ [#50](https://github.com/dakinissystems/dakinis-core/pull/50) · smoke Copérnico PASS (`index-DVsCIfmC.js`) · coste de prueba borrado |
| Coste y margen del plato en la carta | ✅ [#51](https://github.com/dakinissystems/dakinis-core/pull/51) `b1d3132` · 1 plato = 1 batch · carta Copérnico vacía, sin smoke de margen |
| Reposición por ventas de 7 días | ✅ [#52](https://github.com/dakinissystems/dakinis-core/pull/52) `a16be64` · solo reason `venta` |
| Merma distinta de salida manual | ✅ [#53](https://github.com/dakinissystems/dakinis-core/pull/53) `3d4195d` · suma 7 días · salida normal no cuenta |
| Anulación devuelve stock + integridad | ✅ [#54](https://github.com/dakinissystems/dakinis-core/pull/54) · corregido por [#55](https://github.com/dakinissystems/dakinis-core/pull/55) `5c5b243`: restore por línea solo antes de cocina; después reclasifica a merma; `cancelada` no se recobra |
| Validación anulación (SQLite) | ✅ [#56](https://github.com/dakinissystems/dakinis-core/pull/56) `cf2bbc9` · LIKE con `_` escapado · sin anular un cobro de Copérnico |
| Foto de margen en la venta (F4) | ✅ [#57](https://github.com/dakinissystems/dakinis-core/pull/57) `0795187` · `costSnapshot` al descontar · la carta sigue con el coste de ahora |
| Recepción que valora | ✅ [#58](https://github.com/dakinissystems/dakinis-core/pull/58) `a63ab16` · medio ponderado al entrar con precio · sin precio no cambia el coste |
| Compras y valoración | Diseño en `docs/TEMP-ANALISIS-COMPRAS-VALORACION-2026-12-05.md` · pedido y proveedor, si un local lo pide |
| Cambio de mesa | ✅ [#59](https://github.com/dakinissystems/dakinis-core/pull/59) `6dacd7e` · comandas enviadas · entregada y cancelada no se mueven |
| Plato agotado | ✅ [#60](https://github.com/dakinissystems/dakinis-core/pull/60) `7b5a3cb` · sigue en la carta · una comanda nueva no lo admite |
| Error de preparación | ✅ [#61](https://github.com/dakinissystems/dakinis-core/pull/61) `6648ddf` · línea en cocina, sin cobro · merma una vez · la venta no la vuelve a descontar |
| Comanda modificada | ✅ [#62](https://github.com/dakinissystems/dakinis-core/pull/62) `f731fa1` · suma platos y cantidad en cocina, sin cobro · el precio sale de la carta · no baja cantidades |
| Cierre del día | ✅ [#63](https://github.com/dakinissystems/dakinis-core/pull/63) `43e51c5` · solo entregadas creadas hoy · comida y margen de la foto · sin margen si falta una foto |
| Merma del día | ✅ [#64](https://github.com/dakinissystems/dakinis-core/pull/64) `8944f85` · solo `merma` de hoy · el importe es el coste medio de ahora · sin salida manual |
| Compras del día | ✅ [#65](https://github.com/dakinissystems/dakinis-core/pull/65) `61da706` · solo `compra` de hoy · el importe es el de la recepción · sin entrada manual |
| Puesta en marcha | ✅ [#66](https://github.com/dakinissystems/dakinis-core/pull/66) `32549b3` · hostelería: receta en cada plato activo y coste en esos insumos · otro tipo de negocio no los ve |
| Lote en la carta | ✅ [#67](https://github.com/dakinissystems/dakinis-core/pull/67) `859967a` · una receta que rinde más de 1 no se enlaza sola · el cobro sigue siendo 1 batch |
| Producción real | ✅ [#68](https://github.com/dakinissystems/dakinis-core/pull/68) `3fcadac` · cuánto salió frente a lo previsto · el stock no se descuenta otra vez |
| Producción en el cierre | ✅ [#69](https://github.com/dakinissystems/dakinis-core/pull/69) `1a2500c` · lo previsto y lo que salió, solo de hoy · un lote sin conteo no inventa la diferencia |
| Cierre del día entero | ✅ [#70](https://github.com/dakinissystems/dakinis-core/pull/70) `cdcd183` · la sala sigue en 80 · el cierre lee el día, hasta 2000, y avisa si no llegó al final |
| Reloj del cierre | ✅ [#71](https://github.com/dakinissystems/dakinis-core/pull/71) `ea9c959` · el día es la entrega · una comanda ya cobrada sin marca sigue por su alta |
| Día de la caja | ✅ [#72](https://github.com/dakinissystems/dakinis-core/pull/72) `a9f9d95` · el arqueo usa el día local, el mismo del fondo · una fecha mal formada no se guarda |
| Media de reposición | ✅ [#73](https://github.com/dakinissystems/dakinis-core/pull/73) `24553eb` · ventas de 7 días entre 7 · la cantidad a reponer no cambia |
| Lectura incompleta | ✅ [#74](https://github.com/dakinissystems/dakinis-core/pull/74) `1914207` · si el tope de merma, compras, producción o reposición no sale de la ventana, se avisa |
| Reintento de recepción | ✅ [#75](https://github.com/dakinissystems/dakinis-core/pull/75) `0c3a93d` · la misma clave no suma stock ni recalcula el medio |
| Procedencia del coste | ✅ [#76](https://github.com/dakinissystems/dakinis-core/pull/76) `9aa7ee9` · el primer coste a mano es inicial; el siguiente es corrección. No mueve cantidad |
| Foto incompleta | ✅ [#77](https://github.com/dakinissystems/dakinis-core/pull/77) `b12e28d` · línea sin receta, receta inexistente o insumo sin coste dejan el margen abierto |
| Precisión del medio | ✅ [#78](https://github.com/dakinissystems/dakinis-core/pull/78) `b3b8125` · el cociente usa el coste completo; cuatro decimales al guardar |
| Reintento de venta | ✅ [#79](https://github.com/dakinissystems/dakinis-core/pull/79) `a4b9557` · si el descuento se corta, el siguiente completa los ingredientes que faltan |
| Recorrido del corte | ✅ [#80](https://github.com/dakinissystems/dakinis-core/pull/80) `052622c` · un negocio SQLite recorre venta, anulación, recepción, producción, cierre y stock a cero |

## Aparcado (humano / producto, no agente)

| Item | Bloqueo |
|------|---------|
| **Staging** | ❌ **desestimado** 05-dic |
| **B6 cobro** | ⏸ **aparcado** hasta cliente verdadero · checkout Live listo, sin pago · `tmp/B6-cobro-prep-evidencia.md` |
| Persona ajena **humano** B10 · 006A/F | P2 / opcional |

## Higiene / OS — 2026-12-06 (historial)

| Ítem | Estado |
|------|--------|
| Hub Dependabot+audit | ✅ [#19](https://github.com/dakinissystems/dakinis-hub/pull/19) |
| LifeFlow Dependabot+audit | ✅ [#4](https://github.com/dakinissystems/dakinis-lifeflow/pull/4) |
| Landing Dependabot+audit · hero sin Copérnico | ✅ [#10](https://github.com/dakinissystems/dakinis-landing/pull/10) · [#11](https://github.com/dakinissystems/dakinis-landing/pull/11) |
| AkoeNet Dependabot+ws | ✅ [#6](https://github.com/dakinissystems/dakinis-akoenet/pull/6) |
| Chat security pins | ✅ [#29](https://github.com/dakinissystems/dakinis-chat/pull/29) |
| dakinis-os blue-build 1.14 + Cosign vacío | ✅ [#2](https://github.com/dakinissystems/dakinis-os/pull/2)–[#7](https://github.com/dakinissystems/dakinis-os/pull/7) · [run firmado](https://github.com/dakinissystems/dakinis-os/actions/runs/47597460736) |
| SA API lockfile | ⏸ ops `read:packages` (no deuda código) |
| Nómina smoke mutante | ✅ systems [#106](https://github.com/dakinissystems/dakinis-systems/pull/106) · Core [#82](https://github.com/dakinissystems/dakinis-core/pull/82)/[#83](https://github.com/dakinissystems/dakinis-core/pull/83) · `tmp/B-payroll-smoke-mutante-20261206.md` |
| Deuda código agente | ✅ **cerrada** 6 dic 2026 · lo abierto = ops / diseño / aparcado (STATUS) |
| Automation Rules / Hub restock / Billing Live / feedback Copérnico | ⏸ aparcado |
| Validación One capas A/B/C | A ✅ SQLite · B ✅ `oneval-smoke-1206` live API · C ⬜ piloto · `tmp/B-one-validation-20261206.md` |
| Hub contexto rol/negocio/ubicación | ✅ Internal #10 · Hub #21–#23 · smoke `tmp/B-hub-context-p0-20261206.md` · Overview/Activity = P2 |
| AkoeNet JWT workspace + Search tenant | ✅ Internal #11 · Search #3 · akoenet-backend #4 · `tmp/B-puerta2-tenant-auth-20261206.md` |
| SA Overlay Manager + API lockfile | ✅ SA #26 missing-key guide · lockfile ⏸ ops `read:packages` |
| Billing modo test | ✅ [#5](https://github.com/dakinissystems/dakinis-billing/pull/5) merged · smokes PASS · Live ⏸ · `tmp/B-billing-modo-test-20261206.md` |
| Chat Dependabot | ✅ [#30](https://github.com/dakinissystems/dakinis-chat/pull/30) · [#31](https://github.com/dakinissystems/dakinis-chat/pull/31) merged |
| Ciclo vida datos reauth | ✅ Auth [#5](https://github.com/dakinissystems/dakinis-auth/pull/5) `POST /auth/reauth` · `tmp/B-ciclo-vida-datos-reauth-20261206.md` |
| Gate passkey delete | ✅ Auth [#6](https://github.com/dakinissystems/dakinis-auth/pull/6) · `tmp/B-ciclo-vida-gate-passkey-20261206.md` |
| AkoeNet export/erase step-up | ✅ backend [#5](https://github.com/dakinissystems/akoenet-backend/pull/5) · client [#7](https://github.com/dakinissystems/akoenet-client/pull/7) · `tmp/B-ciclo-vida-akoenet-export-20261206.md` |
| Tenant API keys + reauth | ✅ Core [#81](https://github.com/dakinissystems/dakinis-core/pull/81) · `tmp/B-ciclo-vida-tenant-api-keys-20261206.md` |
| Delete-org soft-delete | ✅ Internal [#12](https://github.com/dakinissystems/dakinis-internal-api/pull/12) · Hub [#24](https://github.com/dakinissystems/dakinis-hub/pull/24) · `tmp/B-ciclo-vida-delete-org-20261206.md` |
| LifeFlow Decision Simulator | ⬜ P1 |

## Merge

Core main @ `052622c` (#80 recorrido del corte · #79 reintento de venta). Corte de hostelería cerrado en lo que se podía hacer sin un local que lo pida. Proveedor, ración, reembolso, KDS, turnos de caja y billing siguen aparcados. Hub/Internal `main`.  
Higiene deps 2026-12-06 y OS Cosign en verde; firmas de imagen anteriores invalidadas por rotación de clave.
