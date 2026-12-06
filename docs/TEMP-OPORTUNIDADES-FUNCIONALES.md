# TEMP — Oportunidades funcionales Dakinis (análisis + auditoría código)

> **Temporal** · foco **funcional/técnico** (no reorganización documental) · **2026-12-04**  
> Fuentes: [`TEMP-SISTEMAS-FUNCIONES-ROADMAPS.md`](./TEMP-SISTEMAS-FUNCIONES-ROADMAPS.md) · feedback revisión · auditoría `platform/core` + `platform/hub` + Internal.  
> Criterio: mejoras que **aprovechan lo construido**, resuelven un problema concreto y pueden reutilizarse.  
> **No** son tareas automáticas de sprint: son oportunidades a investigar / priorizar.  
> **Foto del 2026-12-04.** Las tablas de abajo no se reescriben: dicen lo que faltaba ese día. Lo que ya está, y lo que sigue cerrado, está en §12. Higiene multi-producto y OS Cosign del **2026-12-06** → §13. Feedback consolidación **2026-12-06** → §14 y [`TEMP-ANALISIS-FUNCIONAL-2026-12-06.md`](./TEMP-ANALISIS-FUNCIONAL-2026-12-06.md). Core `main` `052622c`. StreamAutomator `main` `54c3e72` (#25 react-hot-toast; higiene Dependabot #19–#25 + #13/#21/#22).

---

## 1. Cómo leer este análisis

| Columna | Significado |
|--------|-------------|
| **Hoy** | Qué hay en código / prod según auditoría |
| **Oportunidad** | Mejora funcional propuesta |
| **Palanca** | Por qué importa |
| **Esfuerzo** | S / M / L relativo |
| **Tipo** | A bloqueante ops · B activada por piloto · C estratégica futura |

**Excepciones al circuito comercial** (sí pueden saltar cola): vulnerabilidades críticas/altas; pérdida de ventas/datos en un negocio en uso.

---

## 2. Selección prioritaria (investigar primero)

| # | Sistema | Oportunidad | Hoy (código) | Tipo | Esfuerzo |
|---|---------|-------------|--------------|------|----------|
| **1** | One | Inventario inteligente: menú↔receta → descuento al cobrar → coste | Stock + recetas seed + producción manual; **venta no descuenta BOM**; coste UI “no calculado” | C→B si piloto pide | L (deduct) + M (costes/map) |
| **2** | One | Caja profesional: turnos, movimientos, arqueo histórico | **Float + arqueo día en servidor (B4)**; sin turnos/movimientos/handover; re-cierre sobrescribe | B / A si multi-turno | M |
| **3** | Hub | Acciones reales (no solo deep-link) | Attention + widget Inventario → SSO `/app/inventario`; **sin restock in-Hub** | B | M |
| **4** | Platform | Bus de eventos compartido (`inventory.stock.low` → Hub/Notif/AI) | Timeline/Internal parcialmente; sin bus unificado producto | C | L |
| **5** | LifeFlow | Simulador de decisión financiera (impacto 7/30/90) | Radar + escenarios + mudanza existen | C | M |
| **6** | SA + AkoeNet | Automation Rules / comunidad↔stream | Bots/overlays/calendario; Assistant scaffolds | C | M–L |

---

## 3. Dakinis One — hallazgos y oportunidades

### 3.1 Inventario (auditoría)

**Existe y funciona**

- CRUD ítems, movimientos, barcode scan, lotes/caducidad, alertas `min_quantity` → Hub  
- Recetas seed + líneas BOM para **producción** (`POST …/production`)  
- Supply deliveries (texto proveedor; receive de lote **no** unifica stock cocina)

**Huecos vs “inventario inteligente”**

| Capacidad | Estado |
|-----------|--------|
| Menú / plato ↔ receta | Ausente (líneas de pedido = `menuId` + precio) |
| Descuento automático al cobrar | Ausente (`OrderPaid` no llama adjust stock) |
| Coste unitario / margen | Ausente |
| Reorder por consumo | Solo umbral fijo |
| Mermas tipadas / informes | Movimientos genéricos |
| Maestro proveedores / PO con coste | Débil |

**Ruta de evolución sugerida (no todo a la vez)**

1. **M** Mapear menú ↔ receta + editor recetas  
2. **L** Descuento BOM al pago (idempotente, cancelaciones/devoluciones)  
3. **M** Coste en entradas → coste receta → margen  
4. **M** Sugerencia de reposición por consumo  

**Archivos clave:** `api/src/api/tenant-restaurant.js`, `db/restaurant-kitchen-*.js`, `modules/hospitality/InventoryService.js` (stub fase 1), `OrderService.js`, `web/.../RestaurantStock*`.

### 3.2 Caja (auditoría)

**Existe**

- `GET/PUT …/cash-day`, `POST …/cash-close`  
- Float **en servidor** por business+fecha (localStorage = cache)  
- Arqueo contado vs esperado + nota si hay diferencia  

**Huecos vs “caja profesional”**

| Capacidad | Estado |
|-----------|--------|
| Turnos / cajas múltiples | Ausente (1 fila/día) |
| Entradas/salidas de efectivo | Ausente |
| Métodos de pago robustos | Thin (`efectivo`/`tarjeta`; create order puede ignorar método) |
| Cambio de empleado | Solo `closed_by` al cerrar |
| Historial de cierres | Re-cierre sobrescribe; sin listado |

**Ruta sugerida:** movimientos + expected en servidor (**M**) → turnos (**M**) → historial/reopen (**S–M**).

### 3.3 Cocina / KDS (breve)

- Cola de pedidos con estados `nueva → cocina → lista → entregada`  
- No es KDS profesional: sin estaciones, SLA, SSE, impresora cableada  

**Oportunidad (C / B si piloto cocina real):** estaciones, timers, bump por plato — **después** de sala/inventario/caja estables.

### 3.4 Otras oportunidades One (feedback)

| Área | Idea | Tipo |
|------|------|------|
| Sala | Dividir/combinar cuentas y mesas | B |
| Pedidos | Trazabilidad de estados más explícita | B |
| Informes | Ventas por producto/hora/empleado; margen | B–C |
| Offline | Banner degradado + sync | B (piloto WiFi) |
| Multi-location | Permisos y vista agregada | C |
| CRM | Historial de consumo / preferencias | C |

**Alcance comercial inicial sugerido (promesas):** sala + pedidos básicos + inventario + caja operativa + CRM básico + alertas.  
**Fuera de promesa:** Glovo/Uber reales, fiscal certificado, nómina por país, KDS avanzado.

---

## 4. Hub — hallazgos y oportunidades

**Existe**

- Mi día: Attention priorizado, widgets One (Inventario / Operaciones), SSO deep-links allowlist  
- Live `stock.low` → Attention + CTA “Ver inventario”  
- CMDK como launcher de apps (no Search de dominio)  
- Org → Venture → Location switcher  

**No existe (canonical `hub/src`)**

- Mutaciones in-Hub (restock, ack durable, crear pedido)  
- Notifications center dedicado  
- Global Search cableado a Internal/Search  
- Assistant en shell canónico  
- Business overview multi-ubicación  
- Nav primaria de Actividad (marcada backlog en `hub-nav-cycle`)  

**Oportunidad #3 (palanca alta)**

Modelo **Attention → Action** con permisos:

1. Hoy: alerta → abrir One Inventario  
2. Siguiente (**M**): desde Hub, acción “Registrar reposición” (IPC/API Core con JWT) sin abandonar contexto  
3. Luego: ack/snooze Attention; más productos con widgets reales (≥2)  

**Archivos:** `HubOpsCenter.jsx`, `hub-ops-attention.js`, `hub-deep-links.js`, Internal `hub-dashboard.js`, `hub-actions.js`.

---

## 5. Resto del ecosistema (oportunidades, no sprint)

### LifeFlow

Aprovechar radar/escenarios/mudanza → **Financial Decision Simulator** (“¿y si el alquiler +150 €?”) · presupuestos · recurrentes · CSV bancario. Tipo **C**.

### StreamAutomator

**Automation Rules Engine** (on_stream_start → Discord/overlay/notif). Antes: **Dependabot críticas (excepción seguridad)**. Tipo **C** + excepción A.

### AkoeNet

Un módulo Assistant **E2E** (p.ej. Welcome) antes del catálogo completo · integración nativa SA. Tipo **C**. Cond 2 JWT workspace = higiene multi-tenant.

### Browser

Workspaces/focus/privacy center = diferenciación “navegador de trabajo”. Local Preview developer. Integración One **opcional y posterior**. Tipo **C**; lanzamiento independiente no bloquea circuito One.

### Vault

Compartir temporal, business vault, historial — **después** auditoría independiente. Tipo **C**.

### Platform services

| Servicio | Evolución | Nota |
|----------|-----------|------|
| AI | Agentes con tools + permisos por producto | Service Ready ≠ Product Integrated |
| Notifications | Preferencias + delivery tracking | Encender con 1 caso de uso real |
| Search | Global con ACL | Hub aún no llama Search |
| Knowledge | Fuentes versionadas | Idem |
| **Event bus** | `inventory.stock.low` consumido por Hub/Notif/AI | Oportunidad transversal #4 |

### Conceptos “siguiente nivel” (solo investigación)

1. **Dakinis Automation Engine** — reglas entre productos  
2. **Dakinis Intelligence** — recomendaciones con ACL  
3. **Dakinis Connect** — adaptadores terceros + eventos  

→ Evoluciones de AI / Internal / Notifications / Connectors — **no** productos nuevos ahora.

---

## 6. Qué validar en piloto antes de construir (tipo B)

No implementar por defecto; activar si Copérnico (u otro local) lo pide:

| Señal del piloto | Mejora a considerar |
|------------------|---------------------|
| “No sé qué se gastó de carne” | Menú↔ receta + deduct |
| Dos turnos / dos dispositivos en caja | Turnos + movimientos |
| “La alerta de Hub no me deja reponer” | Acción restock in-Hub |
| WiFi cae a mitad de servicio | Modo degradado |
| Quiere llevarse el día en Excel | Export CSV ventas/caja |
| Cocina pierde comandas | KDS estaciones |

---

## 7. Próximos pasos de investigación (esta semana)

Orden práctico **sin** abrir frentes nuevos de producto:

1. ~~**Spike One inventario**~~ → **§10.1** (diseño + helpers + tests; deduct **no** cableado).  
2. ~~**Spike Caja**~~ → **§10.2** (modelo turnos vs `cash_day`; breaking changes).  
3. ~~**Spike Hub restock**~~ → **§10.3** (contrato Attention→Internal→Core; **no** wire UI).  
4. ~~**SA Dependabot**~~ → **§10.4** (triage + remiendo overrides; queda RR7).  
5. Documentar en este TEMP el resultado de cada spike (fecha + decisión: hacer / aparcar / necesita piloto).

---

## 8. Relación con el circuito comercial

Estas oportunidades **no sustituyen** Copérnico E2E · Billing live · Hub datos reales · Landing · Staging.

Sirven para:

- No confundir “stock verde” con “inventario inteligente”.  
- No confundir “float en servidor” con “caja profesional”.  
- No confundir “deep-link a inventario” con “Hub operativo”.  
- Tener backlog de producto **condicionado** cuando el piloto tire.

---

## 9. Log de auditoría

| Fecha | Área | Resultado |
|-------|------|-----------|
| 2026-12-04 | Core inventory/caja/KDS | Ver §3 |
| 2026-12-04 | Hub Attention/widgets | Ver §4 |
| 2026-12-04 | Spike inventario + helpers | §10.1 · tests OK |
| 2026-12-04 | Spike caja (diseño) | §10.2 |
| 2026-12-04 | Spike Hub restock contract | §10.3 · tests OK |
| 2026-12-04 | SA npm audit + RR7 + smoke | §10.4 · 21→0 vulns |
| — | LifeFlow / SA / AkoeNet profundidad código | Pendiente (oportunidades §5 desde docs) |

---

## 10. Resultados de spikes

### 10.1 Inventario inteligente — `menuId → recipeSlug` + gancho `OrderPaid`

| Campo | Valor |
|-------|--------|
| Fecha | 2026-12-04 |
| Decisión | **Wire listo, default `off`.** Activar con `config_json.hospitality.saleDeductMode = "soft"` + `meta_json.recipeSlug` en platos. |
| Artefactos | helpers + `InventoryService.js` listener `OrderPaid` · `api/test/sale-deduct.test.js` |

**Contrato**

1. **Mapa:** `tenant_menu_items.meta_json.recipeSlug` (sin migración). UI/API menú debe poder setearlo; seed piloto puede pre-mapear platos↔recetas.
2. **Semántica venta:** **1 unidad de menú = 1 batch** de la receta. No dividir por `outputQuantity` (eso es cocina/producción). Recetas de lote (36 empanadas) → plato “lote/docena” o receta de ración separada.
3. **Gancho:** listener `OrderPaid` (ADR-014 / outbox ya persiste el evento). **No** meter deduct dentro de `OrderService`.
4. **Idempotencia:** `reference_id = SaleDeduct:{orderId}`; si ya hay movimientos con ese ref → no-op.
5. **Líneas sin mapa:** skip + log (`unresolved`); no fallar el cobro.
6. **Modo v1:** `off` (default) \| `soft` (descuenta aunque falte stock) \| `hard` (futuro: bloquear cobro). Soft no bloquea piloto.
7. **Cancelación/refund post-pago:** fuera de spike; necesitará `SaleRestore:{orderId}` simétrico.

**Qué falta para “hacer” (cuando piloto pida)**

- PATCH menú / editor: campo `recipeSlug` → `meta_json`
- Seed Copérnico/Dumpling/Fermina: mapa plato↔receta
- Registrar listener que llame `dakinisAdjustStock` (exportar adjust o mover a InventoryService)
- Flag `hospitality.saleDeductMode` en config negocio
- Test integración OrderPaid → movimientos

**Reutiliza:** `dakinisRestaurantPlanConsumption` / `ValidatePlan` ya usados en producción.

---

### 10.2 Caja — turnos vs `cash_day`

| Campo | Valor |
|-------|--------|
| Fecha | 2026-12-04 |
| Decisión | **Aparcar turnos** hasta 2 dispositivos/turnos en piloto. Extender `cash_day` con movimientos antes de inventar tabla de turnos. |
| Base actual | `tenant_restaurant_cash_day` PK `(business_id, date_key)` · GET/PUT float · POST close (re-cierre **sobrescribe**) · `CashClosed` event |

**Modelo propuesto (evolutivo, no big-bang)**

| Fase | Cambio | Breaking? |
|------|--------|-----------|
| C1 | Tabla `tenant_restaurant_cash_movements` (in/out, reason, actor, date_key, optional shift_id) · expected = float + Σ movimientos + ventas efectivo | No (additive) |
| C2 | Historial: no sobrescribir cierre → insertar `cash_close_events` o versión; GET lista | Sí suave (UI asume 1 close) |
| C3 | Turnos: `tenant_restaurant_cash_shifts` (open/close, float, user) · `cash_day` resume del día | Sí si UI/API asumen 1 fila/día como única caja |

**Breaking changes si se mete turno ya**

- PK día deja de ser la unidad operativa → clients PUT float deben abrir *shift*
- `closed_by_*` en una sola fila no sirve para handover
- Expected cash calculado en cliente hoy; con movimientos debe ser servidor

**Recomendación:** C1 primero (movimientos + expected server-side). Turnos solo si piloto tiene dos cajeros solapados.

---

### 10.3 Hub — restock desde Attention

| Campo | Valor |
|-------|--------|
| Fecha | 2026-12-04 |
| Decisión | **Aparcar wire** hasta señal piloto (“la alerta no me deja reponer”). Deep-link se mantiene. Contrato listo. |
| Artefactos | `hub/src/lib/hub-restock-action.js` + `.test.js` |
| Hoy | CTA `open-core-inventory` → SSO `/app/inventario` · `stock.low` en timeline · **sin** mutación in-Hub |

**Contrato mínimo**

```
Hub Attention (action: hub-restock, actionPayload.sku)
  → POST Internal /api/hub/actions/restock
       { sku, quantity, attentionId? }
  → Internal: membership + rol (admin/owner; Core stock/move exige JWT admin)
  → Core POST /api/tenant/restaurant/stock/move
       { slug: sku, quantity, direction: "in" }
  → refresh stock.summary / low-stock counts
  → (opcional) ack attentionId
```

| Pieza | Nota |
|-------|------|
| Core endpoint | **Ya existe** (`dakinisHandleRestaurantStockMovePost`) — no hace falta endpoint nuevo en v1 |
| Permiso | Admin tenant; Hub no debe restockear con rol solo-lectura |
| Fallback | `secondaryAction: open-core-inventory` si falla proxy o usuario cancela |
| SKU | Viene de payload `stock.low` (`sku` / `slug`); Attention agregada por conteo **no** trae SKU → restock in-Hub útil primero en **ítems por SKU** (live event / timeline row), no solo en el resumen “N productos” |
| Ack/snooze | Fase 2; status `open` ya está en `hub-actions.js` |

**Qué falta para “hacer”**

- Ruta Internal BFF + token Core (SSO / service account)
- Sheet en HubOpsCenter para cantidad
- Mapear live `stock.low` → Attention **por SKU** con `actionPayload`
- Tests e2e Hub→Internal→Core

---

### 10.4 StreamAutomator — Dependabot / `npm audit`

| Campo | Valor |
|-------|--------|
| Fecha | 2026-12-04 |
| Ámbito | `apps/streamautomator/apps/web` (`npm audit`). API **sin lockfile** → no auditable hasta `package-lock`. `gh` CLI no disponible aquí. |
| Antes | **21** vulns (1 critical · 6 high · resto moderate/low) |
| Después | **0** vulns (`npm audit` limpio) |
| Decisión | Higiene **aplicada** en working tree (sin commit). Smoke: `vite build` OK · vitest 7/7. |
| Verificado | 2026-12-04 |

**Inventario critical/high (estado)**

| Paquete | Sev | Vía | Acción | Estado |
|---------|-----|-----|--------|--------|
| `cross-spawn` 7.0.0–7.0.6 | critical | tailwind→sucrase→glob | override `7.1.2` | **Hecho** |
| `ws` 8.0.0–8.22.2 | high | socket.io / supabase | override `8.23.1` (antes pin **8.22.2** vulnerable) | **Hecho** |
| `dompurify` | high | jspdf | override `3.5.1` | **Hecho** |
| `react-router` 6.0.0–7.18.2 | high | open redirect / ReDoS | `react-router-dom@7.18.7` · quitados `future` v7 flags (ya default) | **Hecho** + smoke |
| `engine.io-client` / `socket.io-client` | high (via ws) | — | override ws | **Hecho** |

**Cambios en repo (sin commit aún)**

- `apps/web/package.json`: overrides + `react-router-dom@^7.18.7`
- `apps/web/src/App.js`: `<Router>` sin flags `v7_*`
- `package-lock.json` regenerado
- `socket.io-client` sigue en `dependencies` (no `--force`)

**Residual / follow-up**

- Commit/PR higiene en `dakinis-streamautomator` (rama actual `feat/a3-hub-sso-handoff-code` o PR dedicado).
- Smoke manual: `/login`, `/auth/hub-sso`, `/dashboard`, overlays.
- API: `package-lock` bloqueado aquí (401 GitHub Packages `@dakinissystems/*`) — regenerar con `NODE_AUTH_TOKEN` y auditar en CI.
- Activar Dependabot alerts/workflow en el repo GitHub.

**Cierre 2026-12-06.** La higiene web de esta sección ya estaba en `main` como #10 `2b1b179`. #13 `fa2d9a3` deja en CI `npm audit --audit-level=high` (web y API de producción), Dependabot sobre `apps/web` y GitHub Actions, y en la API los pins `ws` 8.23.1, `engine.io` 6.6.13 y `tar` 8.1.3. El job de API quedó verde: 0 high/critical. El `package-lock` de la API sigue sin generarse aquí (403, el token no tiene `read:packages`). Las alertas de Dependabot en los ajustes del repo no se activaron desde aquí.

**Smoke 2026-12-06 en streamautomator.com.** `/login` carga; el overlay de restablecer contraseña abre y cierra. `/auth/hub-sso` sin código se queda en el sitio y dice “No session code received from Dakinis Hub.” `/dashboard` con sesión abierta carga el panel, y Ctrl+K abre la paleta. El pie dice `© 2026`. `/overlay/nextstream` con el bundle nuevo (`index-DhK76OZ4.js`) queda en shell desnudo: solo “NEXT STREAM / Missing ?key=API_KEY”. #21 `3834c60`.

**Dependabot.** #22 `b2d6ff1` salta el job de API cuando el actor es Dependabot y deja de proponer saltos major. Los minors #19–#20 y #23–#25 están en `main` (`54c3e72`). Los majors se cerraron sin fusionar. El `package-lock` de la API sigue sin generarse aquí (403 `read:packages` en el token local).

**No hacer ahora:** Automation Rules Engine ni más features SA. Higiene SA de §10.4 cerrada salvo el lockfile de API (ops `read:packages`). Deuda de código agente cerrada 6 dic 2026 (STATUS).

---

## 11. Pilot Success Criteria — Copérnico (validación de negocio)

Invite/demo browser ya **PASS** (`tmp/B1-browser-copernico-evidencia.md`). Falta **feedback formal** y prueba de autonomía.

| Área | Qué comprobar | Evidencia |
|------|---------------|-----------|
| Acceso | Owner invita staff; roles admin/member OK; viewer no se crea | Hub Miembros + login IdP |
| Configuración | Configura carta/horarios/stock sin ayuda técnica | Grabación o checklist firmado |
| Operación | Completa venta + estados de pedido del piloto | Pedido `entregada` en Core |
| Inventario | Movimientos/alertas consultables | Stock + Hub Attention si aplica |
| Hub | Alertas/datos relevantes visibles | Screenshot Mi día |
| Estabilidad | Sin pérdida de datos ni errores críticos en el servicio | Notas de incidente |
| Autonomía | Intervenciones del desarrollador contadas | Log de ayudas |
| Valor | Dispuesto a continuar o pagar | Respuesta explícita del owner |

**Métricas (acordar umbrales con el negocio, no inventar números):**

- Tiempo de onboarding  
- Nº de intervenciones del desarrollador  
- % tareas completadas sin ayuda  
- Errores críticos / ops  
- Uso real por módulo  
- Valoración owner/staff  
- Intención de continuar / pagar  

**Alcance comercial inicial (promesa):** sala · pedidos básicos · inventario · caja operativa · CRM básico · alertas.  
**Fuera de promesa (foto de este apartado):** Glovo/Uber reales · fiscal certificado · nómina por país · KDS avanzado · deduct BOM automático (spike §10.1 aparcado).  
El descuento al cobrar ya no está aparcado. El estado está en §12.

### 11.1 Ciclo de vida de los datos (plataforma)

Extensión funcional de la puerta del 2º negocio ([`STATUS.md`](./STATUS.md) · ocho condiciones + párrafo RGPD). **No** abre un producto nuevo. Canónico corto también en STATUS.

| # | Requisito | Qué implica |
|---|-----------|-------------|
| 1 | **Reautenticación** | Step-up (`POST /auth/reauth` + token de propósito) antes de exportar datos, eliminar una organización o crear/revocar claves API. |
| 2 | **Portabilidad** | Exportar datos de una cuenta y de las organizaciones a las que pertenece (formato usable; sin filtrar otro tenant). |
| 3 | **Eliminación** | Proceso de borrado de cuenta y de organización; distinguir datos que la ley/factura obliga a conservar (p. ej. facturas) de lo que sí se puede soft/hard-delete. |
| 4 | **Auditoría** | Registrar quién ejecuta la operación, sobre qué organización, cuándo y con qué resultado. |
| 5 | **Permisos** | Un administrador de un tenant no puede exportar ni eliminar datos de otro (alineado con cond. 1–2 de la puerta). |

**Ya shipped (P0 ciclo-vida 6 dic 2026):** Auth reauth + gate passkey · Core tenant API keys · delete-org soft-delete (Internal+Hub) · AkoeNet export/erase con step-up. Evidencias `tmp/B-ciclo-vida-*-20261206.md`.

**Sigue abierto:** export cuenta/orgs completo · wipe RGPD de productos · evidencia viva de auditoría y cross-tenant en estos flujos · Billing Live (aparcado, no bloquea este apartado).

---

*TEMP de análisis: spikes §10 cerrados. Fusionar hallazgos a STATUS/runbooks cuando el feedback Copérnico o el desaparque de Billing lo exijan.*

---

## 12. Qué de §2 y §3.1 ya está — 2026-12-05

Las tablas de arriba se dejan: son la auditoría del 2026-12-04. Core `main` `052622c`. Detalle en [`TEMP-SISTEMAS-FUNCIONES-ROADMAPS.md`](./TEMP-SISTEMAS-FUNCIONES-ROADMAPS.md) §8.5 y [`TEMP-ANALISIS-FUNCIONAL-2026-12-05.md`](./TEMP-ANALISIS-FUNCIONAL-2026-12-05.md) §15.10.

| Oportunidad del 04 | Hoy |
|--------------------|-----|
| 1. Inventario: plato↔receta, descuento al cobrar, coste, margen, reposición, merma | Hecho. [#47](https://github.com/dakinissystems/dakinis-core/pull/47)–[#53](https://github.com/dakinissystems/dakinis-core/pull/53). La media de esas ventas de 7 días está en [#73](https://github.com/dakinissystems/dakinis-core/pull/73) `24553eb`. La cantidad a reponer no cambió |
| Anulación y devolución del BOM | Hecho con reglas, no como devolución libre. Antes de cocina se restaura por línea. Después, la venta pasa a merma. `cancelada` no se recobra. [#55](https://github.com/dakinissystems/dakinis-core/pull/55) `5c5b243` |
| Coste en la entrada y foto de la venta | Hecho. Recepción con precio y medio ponderado [#58](https://github.com/dakinissystems/dakinis-core/pull/58) `a63ab16`. Foto [#57](https://github.com/dakinissystems/dakinis-core/pull/57) `0795187` |
| Cierre del día | Hecho como control del día local: comandas entregadas, merma, compras, producción y arqueo. [#63](https://github.com/dakinissystems/dakinis-core/pull/63)–[#65](https://github.com/dakinissystems/dakinis-core/pull/65), [#69](https://github.com/dakinissystems/dakinis-core/pull/69)–[#72](https://github.com/dakinissystems/dakinis-core/pull/72), [#74](https://github.com/dakinissystems/dakinis-core/pull/74) `1914207` |
| 2. Caja profesional (turnos, movimientos, historial) | Sigue en tipo B. El fondo y un arqueo por día local existen. Re-cerrar ese día sigue sobrescribiendo. No hay turnos |
| 3. Restock desde Hub | Sigue fuera. Sala no trabaja a través del Hub |
| Maestro de proveedores y pedido | Sigue en diseño. No se abre hasta que un local lo pida |
| Ración, reembolso, KDS, previsión, billing | Siguen cerrados. Billing hasta un cliente de pago |

---

## 13. Higiene CI / deps y OS — 2026-12-06

§12 no se reescribe. Esto es el cierre de higiene y Cosign del mismo día en que se preguntó qué quedaba pendiente tras el circuito One.

| Repo | Qué | PR / evidencia |
|------|-----|----------------|
| Hub | Dependabot + audit | [#19](https://github.com/dakinissystems/dakinis-hub/pull/19) |
| LifeFlow | Dependabot + audit | [#4](https://github.com/dakinissystems/dakinis-lifeflow/pull/4) |
| Landing | Dependabot + audit · hero genérico «Tu negocio» · Copérnico fuera del hero hasta confirmación heladería | [#10](https://github.com/dakinissystems/dakinis-landing/pull/10) · [#11](https://github.com/dakinissystems/dakinis-landing/pull/11) |
| AkoeNet | Dependabot + pin `ws` 8.23.1 | [#6](https://github.com/dakinissystems/dakinis-akoenet/pull/6) |
| Chat | Overrides `cross-spawn` / `ws` / `engine.io` / `tar` · Dependabot ignore majors · soft audit | [#29](https://github.com/dakinissystems/dakinis-chat/pull/29) |
| StreamAutomator | Higiene §10.4 en `main` · API lockfile ⏸ ops (`read:packages`) | ver §10.4 |
| dakinis-os | blue-build 1.14 · PRs `--no-sign` · Cosign con **password vacío** (el CLI fuerza `COSIGN_PASSWORD=""`) · firmado `main` OK | [#2](https://github.com/dakinissystems/dakinis-os/pull/2)–[#7](https://github.com/dakinissystems/dakinis-os/pull/7) · [run](https://github.com/dakinissystems/dakinis-os/actions/runs/47597460736) |

**Sigue aparcado (sin cambio):** Billing E2E · Automation Rules Engine · Hub restock · validación owner Copérnico sin auth explícita · feedback formal piloto §11 · Prisma 7 / lockfiles Core residuales.

**Ops Cosign:** las imágenes firmadas con la clave anterior quedan invalidadas tras la rotación.

---

## 14. Feedback consolidación — 2026-12-06

§12–§13 no se reescriben. Tesis del feedback: **experiencias completas por producto**, no más funciones sueltas. Priorización viva → este documento §11 / §11.1 / §14 + [`STATUS.md`](./STATUS.md) «Próximo foco (P0)». (El path `TEMP-ANALISIS-FUNCIONAL-2026-12-06.md` no está en `main`; no usarlo como enlace canónico.)

| P0 | Qué |
|----|-----|
| One | Validar operativa en **tres capas** (SQLite / live controlado / piloto) antes de Procurement / Business Performance |
| Hub | **Solo contexto** rol/negocio/ubicación; Overview/Activity = P2; widgets Core/LifeFlow **ya hechos** |
| Platform | Tenant/auth (AkoeNet/Search) · Billing **test** · ciclo de vida datos → **§11.1** (Live ⏸ B6) |
| SA | Overlay Manager + API lockfile ⏸ ops; Automation Rules sigue aparcado |

**Veredicto:** procede P0; no más features grandes. `cash_day` = servidor; localStorage = caché. Backlog de implementación del agente cerrado ≠ puerta de seguridad ni piloto cerrados.

**Top valor (después de P0):** compras One · rentabilidad jornada · Decision Simulator LifeFlow · Creator Workflow SA · Community Core AkoeNet.

**Tres líneas:** Business (One+Hub) · Creator&Community (SA+AkoeNet) · Personal (LifeFlow+Browser+Vault) · Shared Platform aparte.
