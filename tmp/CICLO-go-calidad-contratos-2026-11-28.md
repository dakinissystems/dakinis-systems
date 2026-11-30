# Ciclo Go — calidad, contratos y puertas (2026-11-28)

> **Naturaleza:** registro de **decisiones** del ciclo (fechado).  
> Consolida: `estructura-dakinis-y-D-2026-11-27.md` · `ux-dakinis-completo-2026-11-27.md` ·  
> feedbacks (calidad / meta / ejecución) · **v1.1 adaptado** (no literal).  
> **No** sustituye los dos MD. **No** abre DEV-007. **No** reorganiza arquitectura.  
> **Disciplina de capas:** este doc = decisiones · MD = SoT operativa · contratos = SoT semántica · DEV = unidad de trabajo.  
> Tras ejecutar P0, **no** reeditar salvo registrar Go/No-Go con fecha.

**Versión:** 1.1.1 · **Fecha:** 2026-11-28 · **Revisión:** validado listo para ejecutar · 3 fixes menores (recuento · duración 0a · Unknown)  
**Foco:** Dakinis One + Hub Mi día (Copérnico)  
**Criterio de éxito:** otra persona opera One y comprende Hub sin asistencia continua.  
**Criterio de ingeniería:** un cambio futuro en Core no puede volver a mentir en Hub sin que un test lo detecte.

**Adopción del feedback de ejecución:** ~85 % tal cual · **5** puntos previos conservados (promoción `docs/contracts/` · §9 antes de smoke · grafo deps · invariante mesa bicondicional · attention draft-incompleto).

---

## 0. Veredicto

| Decisión | Contenido |
|----------|-----------|
| Base | Mantener los dos MD · sin reescritura · sin DEV-007 · sin quinta capa |
| Prioridad | Demostrar I-4/I-5/I-13/I-14 + 006C/D en recorrido real |
| No medir por | Nº de PRs · nº de contratos escritos |
| Sí medir por | Production Verified + User Accepted (×6 + registro) + tests que protegen la clase de bug |
| Meta-riesgo | No más rondas de feedback hasta ejecutar revalidación 006C/D en navegador |

**Principio rector**

> Hub **nunca** calcula agregados. Core define · Internal propaga · Hub presenta.

---

## 1. Circuito de calidad

```text
Inventario UX → Ficha DEV → Código+CI (arch+contract tests)
  → Smoke Production Verified → User Accepted (×6 + log)
  → Go/No-Go → actualizar DESARROLLO ACTUAL
```

| Capa | Rol | Mutabilidad |
|------|-----|-------------|
| Este cycle doc | Decisiones del ciclo | Inmutable tras P0 salvo Go/No-Go fechado |
| `estructura` §DESARROLLO ACTUAL | SoT operativa diaria | Viva |
| `ux-dakinis-completo-….md` | Comportamiento UX | Viva |
| `tmp/contracts/*` | Working copy semántica | → promover a `docs/contracts/` al freeze |
| `docs/contracts/` | SoT semántica canónica | Tras contract test verde |
| `tmp/DEV-*.md` | Unidad de trabajo | Abrir/cerrar |
| Apéndice §11 estructura | Referencia estable | No SoT diaria |

**Tres dimensiones de madurez** (no enum lineal):

```yaml
surface:
  id: hub.my-day.stock
  implementation: { status: code_complete }
  verification:   { ci: passed, production: pending }
  acceptance:     { status: pending }
  evidence:       { commit: "fa7cd85", verified_at: null }
```

No crear `cycle-state.yaml` hasta consumidor automático.

---

## 2. Tres puertas — criterios de Go / No-Go

| Puerta | Permite | Go cuando | No-Go → |
|--------|---------|-----------|---------|
| **A — DEV-005 UX** | Recorrido funcional limitado | §6.1 Production Verified **y** §6.2 User Accepted (todas + log) | Fix en dueño del dominio → re-test → re-smoke · **no** parche UI salvo bloqueo crítico |
| **B — Piloto operativo** | Datos reales bajo controles | COND-001·002·003·006·007·008 verificadas con evidencia · auditoría por decorador en categorías sensibles · RTO+RPO cumplidos | Idem · no avanzar a datos reales |
| **C — Go comercial** | Contratación y cobro | COND-005 UNIQUE live + **idempotencia E2E** Stripe · checkout · entitlements · cancelación/impagos verificados | Idem · Stripe live bloqueado |

Smoke técnico ≠ piloto datos reales ≠ cobro.

### COND-004 (explícito — no omisión)

| Cond | Nombre | Estado ciclo | Nota |
|------|--------|--------------|------|
| 004 | Secreto invalidable (dual-key `PREVIOUS`) | **Diferido / staging ⏸** | Código Internal #4 · rotación staging aparcada · **no** bloquea puerta A · entra en preparación B/C según rotación |

### DEV-004 vs puerta B (orden)

Tras **Go A**:

1. Se puede preparar puerta B (seguridad/restore) en paralelo.  
2. DEV-004 Golden Path es evolución de onboarding — **no** requisito para empezar B.  
3. No operar datos reales de negocio hasta **Go B**, aunque DEV-004 esté incompleto.

---

## 3. Decisiones adoptadas

### 3.1 Incorporar ya (P0)

| # | Decisión |
|---|----------|
| 1 | Architecture test ≠ contract test |
| 2 | **StockSummaryV1** y **OrderSummaryV1** separados · campos comunes versionados |
| 3 | Versión desconocida → **degradar la card** (error honesto) · **no** tumbar Mi día / Hub |
| 4 | Carga y frescura = **dos dimensiones** (§5) |
| 5 | Umbrales frescura + **ventana de consistencia** tras medir cadencia Core |
| 6 | Matriz roles concreta: acción · rol · scope · endpoint · permiso · 200/403/404 · evidencia · ejemplos cross-location |
| 7 | Atención: taxonomía ahora · `attention-item-v1` = **draft-incompleto** · historial/UI **post Go A** · no bloquear walkthrough |
| 8 | Deep-link mínimo (allowlist · sesión · revalidar destino) · handoff one-time si hace falta · **no JWT en query** |
| 9 | Invariante mesa **bicondicional:** `mesa.Libre ⇔ no hay operaciones abiertas` |
| 10 | User Accepted ×6 + **registro estructurado por tarea** |
| 11 | Refresh por widget documentado (no asumir snapshot solo por SSE 503) |
| 12 | Checklist dual Production Verified / User Accepted |
| 13 | Igualdad Hub↔One **exacta** si `as_of` coincide · si difiere, explicable por ops entre timestamps (sin tolerancia ±1) |

### 3.2 Puerta B

| Condición | Criterio de “pasar” |
|-----------|---------------------|
| COND-001 | Tenant A ≠ B live · evidencia |
| COND-002 | API **403** contra matriz documentada |
| COND-003 | Revoke → refresh **401** live |
| COND-006 | Restore **ejecutado** sobre dump reciente · integridad · **RTO** medido · **RPO** objetivo definido y cumplido |
| COND-007 | Events recuperables para categorías: roles · stock · caja · cancelaciones · config · (+ decorador/middleware + arch test) |
| COND-008 | Procedimiento incidencias + suplente/contacto nombrado |

### 3.3 Diferir

DEV-007 · YAML estado global · Ack/Snooze UI · historial atención implementación · multiubicación completa · 006A/E completo/006F · JWT en URL · fichas nuevas de caja/táctil/historial · B6 · COND-004 rotación staging.

### 3.4 Correcciones documentales (§9 — **antes** del smoke)

| Problema | Acción |
|----------|--------|
| STATUS ≥2 widgets vs ciclo One | Alcance ciclo ≠ objetivo estratégico |
| Madurez Hub | `code_complete` / `production: pending` · no “verified” |
| Ack/Snooze | Spec / diferido · no “disponible” |
| Deep links | Mínimo inmediato vs registro 006E diferido |
| Fechas | `revisado: 2026-11-28` en UX + estructura |
| SoT | DESARROLLO ACTUAL viva · §11 referencia |
| Hedges madurez (`Partial→Func`) | Prohibidos · 3 dimensiones |
| Markers bundle | Deploy evidence ≠ Production Verified |

---

## 4. Contratos — ciclo de vida y artefactos

### 4.0 Ciclo de vida

```text
tmp/contracts/*     →  borrador activo del ciclo (working copy)
        ↓ freeze (contract test verde vs Core real)
docs/contracts/*    →  SoT semántica canónica
tmp/contracts/*     →  puntero “promovido a docs/contracts/X”
```

Canónico existente: `docs/contracts/` (p.ej. payroll). No dejar dos SoT sin regla.

### 4.1 Summaries — separados

**Comunes:** `schema_version` · `definition_version` · `scope { organization_id, location_id }` · `as_of` · `computed_at` · `as_of_source` ∈ {`persisted`, `computed`}

**Hub añade:** `fetched_at` · `freshness` ∈ {fresh, aging, stale, unknown}

| Artefacto | Data | Criterio v1.0 (borrador — contrastar Core) |
|-----------|------|-------------------------------------------|
| `stock-summary-v1.md` | `low_stock_count` | Productos **activos** · existencia **disponible** ≤ mínimo · conteo productos · scope ubicación · excl. archivados/fuera |
| `order-summary-v1.md` | `orders_pending_count` | Estados abiertos Core (enum exacto tras medir) · excl. canceladas/cerradas · scope ubicación |

Si `as_of_source=computed` → Hub muestra “calculado hace X”, no “datos de hace X”.

**Incompatibilidad `definition_version`:** card en error/degradada · resto de Mi día usable · tests: compatible · desconocida · incompleta · scope ajeno.

**Dueño:** Core. Internal propaga. Hub presenta.  
**Entregable único:** definición + contract test (sin test no hay definición).

**Ventana de consistencia:** tras medir cadencia Core (paso 1), documentar en el contrato (≥ intervalo de actualización). Smoke: si `as_of` igual → igualdad exacta; si difiere → diferencia explicable por ops en la ventana (o 0 si no hubo).

**Frescura `unknown`:** se activa cuando Hub no puede determinar frescura por falta de `as_of`, falta de `as_of_source`, o divergencia de reloj Hub↔Core > umbral (p.ej. `as_of` futuro respecto a `computed_at`). En ese caso la card muestra el dato con etiqueta «frescura desconocida» y **no** lo presenta como Fresh. Detalle operativo vive en el contrato summary al freeze.

**Smoke 006C:** (1) igualdad semántica (2) update tras ops (3) sin contaminación cross-ubicación cuando exista selector; hoy declarar mono-ubicación.

### 4.2 `attention-item-v1.md` — **estado: draft-incompleto**

> **No implementar 006B** contra este contrato hasta resolver las cuatro preguntas abiertas y existir test de compatibilidad de transiciones.

**Ahora (no bloquea walkthrough):** taxonomía Severity (Critical/Warning/Info) ≠ Status (Open/…). Info fuera de “requieren acción”.

**Post Go A:** historial de transiciones (`event_id · attention_id · previous · new · actor_id · occurred_at · reason`) · estado = última transición.

**Abiertas (bloquean freeze):** quién ack/resolve · reopen si reaparece · expiración · límite snooze.  
**Diseño tabla (no bloquea draft):** retención · compactación · anonimización actor.

### 4.3 `roles-scope-v1.md` — matriz comprobable

Columnas obligatorias: **Acción · Rol · Scope (Org \| Location \| Both) · Endpoint · Permiso real · Resultado (200/403/404) · Evidencia (test)**.

Debe salir del **código real**, no de deseo. Incluir filas ejemplo:

| Acción | Rol | Scope | Caso |
|--------|-----|-------|------|
| Ver inventario | Manager | Location | Manager Loc A **403/404** sobre stock Loc B |
| Ajustar stock | Staff | Location | Staff sin permiso → 403 |

Borrador de acciones (contrastar Core): ver/ajustar inventario · crear/cancelar ops · abrir/cerrar caja · invitar · settings · auditoría.

---

## 5. DEV-006D — dos dimensiones (smoke obligatorio)

Deploy / markers en bundle **≠** Production Verified.

### 5.1 Carga del widget

| Escenario | Estado carga |
|-----------|--------------|
| Carga prolongada | `loading` · CTA oculto |
| Datos disponibles | `ready` |
| Cero / sin alertas | `empty` (no falso OK) |
| Internal 500 / timeout | `error` recuperable · banner · Mi día usable |
| Recuperación | → `ready` |
| Hard refresh | Bundle actual |

### 5.2 Frescura de los datos (ortogonal a carga)

| Estado | UI |
|--------|-----|
| Fresh | Normal |
| Aging | Normal + timestamp visible |
| Stale | Warning + “datos/cálculo de hace X” + Refrescar · **nunca** cero fingido |
| Unknown | No inventar Fresh · no mostrar como OK |

Una card puede ser **`ready` + `stale`**.  
**No** usar `unavailable` indistinto para servicio caído y dato viejo: servicio caído = dimensión **carga/`error`**; dato viejo = **frescura/`stale`**.

Umbrales: fijar tras medir Core · documentar en contrato summary.

---

## 6. DEV-005 — checklist dual

### 6.1 Production Verified

- [ ] Inventario Hub = Panel One · mismo tenant/ubicación/`definition_version` · regla `as_of` (§4.1) · **sin ±1**
- [ ] Operaciones Hub = comandas abiertas · mismos criterios
- [ ] Timestamp UI refleja `as_of` (+ `as_of_source`) · no solo `fetched_at`
- [ ] Matriz carga §5.1 + frescura §5.2
- [ ] Hard refresh
- [ ] Deep links mínimos
- [ ] Salón: «Ya enviado» · cobro · **`mesa.Libre ⇔ no hay ops abiertas`**
- [ ] Invite / primer acceso (si alcance)
- [ ] Refresh por widget documentado

### 6.2 User Accepted — todas + log por tarea

| Condición | Requisito |
|-----------|-----------|
| Tareas críticas | Completadas |
| Seguridad | Sin fallos de autorización |
| Datos | Hub no miente vs One |
| Autonomía | Sin intervención directa en tareas principales |
| Comprensión | Pregunta 18 Hub↔One |
| Usabilidad | Sin bloqueos críticos |

**Registro por tarea** (obligatorio):

| Campo | Contenido |
|-------|-----------|
| Tarea | p.ej. Crear operación |
| Resultado esperado | … |
| Resultado real | Correcto / Incorrecto |
| Asistencia | Ninguna / Orientación / Intervención |
| Bloqueo | Sí / No |
| Evidencia | captura · log · incidencia |
| Versión | commit / build |

Go A solo si **6.1 + 6.2**. Pregunta 18 sola ≠ User Accepted.

### 6.3 Registro Go / No-Go

`DEV-005-intervenciones-log.md` + estructura §DESARROLLO ACTUAL · fecha.  
No confundir con B/C.

---

## 7. Plan de ejecución — grafo de dependencias

### 7.0 Antes de código/smoke

| Paso | Qué | Depende de | Paralelo | Duración |
|------|-----|------------|----------|----------|
| **0a** | Aplicar §3.4 / §9 a los MD (cabeceras, madurez, hedges, SoT) | — | — | **hecho** 2026-11-28 |
| **0b** | Crear drafts `tmp/contracts/*` (stock · order · roles · attention **draft-incompleto**) | 0a | — | **hecho** 2026-11-29 |

### P0 — Puerta A

| Paso | Qué | Depende de | Paralelo con |
|------|-----|------------|--------------|
| **1** | Medir realidad: Core #27/#28 · estados mesa/ops · qué entregan Core/Internal hoy · cadencia → ventana consistencia | 0b | higiene AkoeNet |
| **2** | Cerrar contratos stock/order (definición + contract test = **un** entregable) · architecture test Hub | 1 | — |
| **3** | Matriz roles vs endpoints reales + filas cross-location | 1 | 2, 5, 6, higiene |
| **4** | Smoke 006C/D en **navegador** (§5–§6.1) | 1+2 (+ arch test) | — |
| **5** | Deep links mínimos + reglas autorización | 1 | 2, 3, 6 |
| **6** | Invariantes One (mesa ⇔ ops) verificados | 1 | 2, 3, 5 |
| **7** | Walkthrough DEV-005 · User Accepted + log · Go/No-Go | 4+5+6 + §6.2 | — |

**Higiene (paralelo, no bloquea funcional):** AkoeNet remotes + worktrees.

### Tras Go A

| Paso | Qué |
|------|-----|
| B prep | COND-001/002/003/006/007/008 · RPO · COND-004 estado documentado |
| Evolución | DEV-004 · multiubicación · 006B UI (contra contrato freeze) · 006A código · calidad táctil/caja/historial |
| Puerta C | COND-005 E2E · checkout · entitlements · Stripe live |

---

## 8. Hub / One — calidad (sin fichas nuevas)

### Hub (Mi día + 2 widgets One)

Prioridad visual Critical · CTA a resolución · `as_of` + frescura · Productos ≠ Apps.

### One

| Tema | Regla |
|------|-------|
| Comandas | Una máquina Core · shells = proyecciones |
| Mesa | **`Libre ⇔ no hay operaciones abiertas`** (bicondicional) |
| Inventario / caja / táctil | Criterios de calidad de recorrido · no DEV nuevos |

---

## 9. Cambios en MD existentes (ejecutar en paso 0a)

| Documento | Cambio |
|-----------|--------|
| `estructura-…md` | Tres puertas · 006C/D deploy≠aceptado · SoT vs §11 · link este doc v1.1 |
| `ux-dakinis-completo-….md` | `revisado: 2026-11-28` · 3 ejes · carga≠frescura · Ack/Snooze=spec · deep-link mínimo · ciclo vs STATUS |
| `DEV-005-revalidacion-checklist.md` | Dual §6 + log User Accepted · sin ±1 |
| `DEV-006-*.md` | Summaries separados · frescura · 006E mínimo · contracts paths |
| `DEV-002-*.md` | Invariante mesa bicondicional |
| `B-residual-board.md` | Apuntar grafo §7 |

---

## 10. Clase de bug

| ID | Clase | Antídoto |
|----|-------|----------|
| I-4 / I-11 / I-5 | Hub calculaba/interpretaba ≠ One | Summaries versionados + contract + architecture test |
| I-13 / I-14 | Divergencia shells | Máquina única + mesa ⇔ ops |
| I-1 / I-2 | Taxonomía | Severity ≠ status · Info fuera de acción |

---

## 11. Qué no hacer esta semana

- Abrir DEV-007 / reescribir arquitectura / cuarta ronda de feedback sin smoke 006C/D  
- Widgets LifeFlow/SA · Stripe live · JWT en query  
- Declarar 006C/D aceptados por markers de bundle  
- User Accepted solo con pregunta 18  
- Datos reales sin puerta B  
- Inventar umbrales frescura sin medir Core  
- Tumbar Hub por `definition_version` desconocida  
- Tolerancia ±1 permanente en inventario/ops  
- Implementar 006B contra attention draft-incompleto  
- Convertir este cycle doc en SoT de “estado actual” paralela  

---

## 12. Siguiente acción (orden estricto)

1. ~~**0a** — Editar MD (§9 / §3.4).~~ **hecho** 2026-11-28.  
2. ~~**0b** — Crear drafts `tmp/contracts/`.~~ **hecho** 2026-11-29.  
3. ~~**1** — Medir Core/Internal.~~ **código cerrado** 2026-11-29 (`PASO-1-…md`) · queda contraste humano en paso 4. Hallazgo: Panel `stock_alertas` ≠ Hub (compuesto vs `lowStock`).  
4. ~~**2–3** tests + Panel KPI.~~ Core `5b261d3` / `cc756de` + Hub `99cbc29` · `stock_alertas` = `lowStock`.  
   Smoke 29-nov 04:09: Panel `comandas_abiertas=0` vs Cocina 1 · `stock_alertas=9` vs Hub Inv=1 → Core `0428331` (openOrders=`restaurant_order`+hospitality · dashboard resync summaries).  
5. **4–6** — Smoke humano (`SMOKE-PASO-4-hoja-ejecucion.md` · plantilla `SMOKE-PASO-4-repaste-plantilla-2026-11-30.md`). 29-nov: I-14 PASS · cobros #1+#2 PASS (Caja 6.49 €) · 429 `a7d3605` · Caja≠pendiente `bb36a1f`. B11 CF-aware `#99` · docs `#100` · 006E+I-7 landed Hub/Core/Internal · meta CI **`#103` merged**. **Falta re-paste** Hub↔Panel (Inv=stock, Ops=0, «Actualizado», I-7 severity).
6. **7** — Walkthrough · log User Accepted · **Go/No-Go fechado** en este doc + log DEV-005.  
7. Solo entonces puerta B y/o DEV-004.

**Referencias:**  
`estructura-dakinis-y-D-2026-11-27.md` · `ux-dakinis-completo-2026-11-27.md` · `DEV-001…006` · `B-residual-board.md` · `docs/contracts/`
