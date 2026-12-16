# FASE 6-C.7 — Revisión final de contenido público (Lote A)

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **sin** modificar los cinco documentos del Lote A · **sin** rama curada / commit / push / PR  
**Alcance:** los cinco paths del Lote A frente a publicación conjunta desde `origin/main`  
**Base de comparación:** `origin/main` (contenido ya público en el remoto) + existencia conjunta del Lote A

### Veredicto global

# **PUBLICATION_APPROVED_WITH_CHANGES**

Ningún documento del Lote A está **PUBLICATION_BLOCKED**.  
B6 y System Health notes: **PUBLICATION_APPROVED**.  
ROADMAP, CONTRIBUTING y ADR-018: **PUBLICATION_APPROVED_WITH_CHANGES** (redacción / alcance público; no bloqueo de política).

Tras aplicar (o aceptar conscientemente) los textos alternativos de §7, el Lote A es apto para rama curada en un solo PR/commit-set.

---

## 0. Método

| Comprobación | Criterio |
|--------------|----------|
| Contenido | Lectura íntegra de los cinco documentos |
| Enlaces | Destino existe en `origin/main` **o** forma parte del mismo Lote A publicado junto |
| Políticas | B6 DEFERRED · System Health LATER/DEFERRED · ADR-018 Proposed ≠ Accepted |
| Coherencia STATUS | Comparación con `docs/STATUS.md` en `origin/main` (no con WT no publicado) |
| Sensibilidad | Sin endpoints internos restringidos, credenciales, paths de clave, ni evidencia privada |

**No** se asume validez de enlace solo porque el archivo exista en el working tree.

---

## 1. Inventario Lote A vs `origin/main`

| Documento | En `origin/main` | En WT (Lote A) |
|-----------|------------------|----------------|
| `docs/ROADMAP.md` | ausente | presente |
| `docs/CONTRIBUTING.md` | ausente | presente |
| `docs/adr/ADR-018-execution-context.md` | ausente | presente |
| `docs/engineering/billing-b6-deferred-2026-12-11.md` | ausente | presente |
| `docs/engineering/hub-system-health-deferred-2026-12-11.md` | ausente | presente |
| `docs/engineering/` (directorio) | ausente | creado por las dos notas |

Publicar los cinco **juntos** es obligatorio para que los enlaces relativos internos del lote no 404.

---

## 2. `docs/ROADMAP.md`

### Clasificación

**PUBLICATION_APPROVED_WITH_CHANGES**

### Hallazgos positivos

- NOW = piloto One / Copérnico; NEXT / LATER / DEFERRED claros.
- B6 y System Health en **DEFERRED** (Health también LATER) con enlaces a las notas del lote.
- ADR-018 citado como Proposed ≠ Accepted.
- Enlaces a `STATUS.md` / `SYSTEMS.md` resuelven en `origin/main`.
- Enlaces a CONTRIBUTING, ADR-018 y notas B6/Health resuelven **si** se publica el Lote A completo.

### Coherencia con STATUS publicado (`origin/main`)

| Tema | STATUS en `origin/main` | ROADMAP Lote A | Nota |
|------|-------------------------|----------------|------|
| B6 | «aparcado» / deuda | **DEFERRED** | Mejora léxica; no contradice hechos |
| System Health | «diseño / stubs» · no código pendiente | LATER / DEFERRED · no implementación | Alineado en fondo |
| Golden Path | Landing → Hub → One → Billing | Landing → **Auth** → Hub → One → Billing (test) | ROADMAP más completo; Lote B STATUS puede alinear |
| ADR-018 | no citado en main | Proposed | Aditivo correcto |

No hay afirmación de Stripe Live comercial ni de System Health desplegado.

### Fragmentos que requieren revisión

#### 2.A — Contención P2 / códigos operativos (líneas 65–73)

```markdown
## Fuera de roadmap de producto (contención)

| Ítem | Estado |
|------|--------|
| TEMP DELETE lotes A/B/C | Sin autorización |
| KEEP / D / E | Intactos |
| P2 private archive | Congelado · **P2_RESILIENCE_PARTIAL** · **KEY_BACKUP_INDEPENDENT_PENDING** |

Detalle → [`./`](./) (FASE 5B / FASE 6).
```

**Problema:** códigos de estado internos (`P2_RESILIENCE_PARTIAL`, `KEY_BACKUP_INDEPENDENT_PENDING`), nomenclatura de lotes TEMP y enlace a `engineering/` como si hubiera un índice de proceso FASE 5B/6 público. Tras Lote A, `engineering/` solo contendrá las dos notas DEFERRED — no el resto de informes de normalización.

**Texto alternativo propuesto:**

```markdown
## Fuera de roadmap de producto (contención)

| Ítem | Estado |
|------|--------|
| Material temporal de normalización | Sin borrado hasta autorización explícita |
| Archivo / retención privada | Congelado · sin cambios de política en este ciclo |

Notas de política DEFERRED del ciclo → [`billing-b6-deferred-2026-12-11.md`](./billing-b6-deferred-2026-12-11.md) · [`hub-system-health-deferred-2026-12-11.md`](./hub-system-health-deferred-2026-12-11.md).
```

*(Si se prefiere conservar una línea TEMP sin lotes A/B/C/KEEP: «TEMP y archivo privado: sin DELETE ni reorganización hasta autorización.»)*

#### 2.B — Opcional menor (línea 18)

«Evidencia / smokes del circuito P0» es jerga operativa leve. No bloquea. Alternativa: «Validación del circuito P0 con evidencia registrada (sin abrir superficie nueva).»

### Información operativa innecesaria (resumen)

| Fragmento | Acción |
|-----------|--------|
| Códigos P2 + KEY_BACKUP… | Sustituir por formulación de contención genérica (§2.A) |
| «TEMP DELETE lotes A/B/C» / «KEEP / D / E» | Omitir o genérico (§2.A) |
| Enlace amplio a `engineering/` + «FASE 5B / FASE 6» | Apuntar solo a las dos notas públicas del lote |

---

## 3. `docs/CONTRIBUTING.md`

### Clasificación

**PUBLICATION_APPROVED_WITH_CHANGES**

### Hallazgos positivos

- Describe procedimientos reales de docs Hub (dónde editar qué, ADRs, contratos, evidencias, Gateway).
- No enlaza informes confidenciales de FASE 6 (fase6c*, evidence privadas, TEMP).
- Reglas B6 / System Health DEFERRED y ADR-018 Proposed coherentes con ROADMAP y notas.
- Evidencias: no reescribir históricas; no secretos — coherente.
- Enlaces a DOC-STANDARDS, STATUS, SYSTEMS, ARCHITECTURE, architecture/, OPERATIONS, RUNBOOKS/, SECURITY, contracts/, adr/, adr/README.md, evidence/, rules.md e `infrastructure/gateway/` **existen en `origin/main`**.
- Enlace a `ROADMAP.md` y directorio `engineering/` válidos **con Lote A conjunto** (`engineering/` quedará con las dos notas DEFERRED).

### Fragmentos que requieren revisión

#### 3.A — Regla 8 TEMP / P2 (línea 37)

```markdown
8. **TEMP / archive / P2:** no eliminar TEMP; no tocar lotes D/E/KEEP; P2 congelado hasta backup de clave independiente.
```

**Problema:** «backup de clave independiente» y lotes D/E/KEEP son detalle operativo interno para un CONTRIBUTING público.

**Texto alternativo propuesto:**

```markdown
8. **Material temporal y archivo privado:** no eliminar ni reorganizar TEMP ni el archivo privado sin autorización explícita; la política de retención permanece congelada este ciclo.
```

#### 3.B — Enlace a `engineering/` (tabla «Dónde editar qué»)

Tras Lote A el directorio existirá, pero **no** incluirá el corpus de informes de normalización. El texto actual («Proceso / normalización») puede sugerir más contenido del que se publica.

**Texto alternativo propuesto (celda):**

| Materia | Archivo / ruta | Quién |
|---------|----------------|-------|
| Notas de política DEFERRED (B6, System Health) | [`./`](./) | Eng — no sustituye STATUS |

### Observaciones no bloqueantes

- Mención «p. ej. `desktop-agent-ipc.json`» sin hipervínculo: no genera 404. El archivo puede vivir en Lote C; no exige estar en Lote A.
- `adr/README.md` en main **no** lista aún ADR-018; el ADR se publica por path directo. Actualizar el índice ADR es mejora posterior (Lote B u ops docs), no bloqueo de Lote A.
- Regla 10 («No commits ni push…») es procedural de fase documental; aceptable en Hub público o se puede acortar a «Commits/push de fases documentales solo con autorización del mantenedor.»

---

## 4. `docs/adr/ADR-018-execution-context.md`

### Clasificación

**PUBLICATION_APPROVED_WITH_CHANGES**

### Hallazgos positivos

- **Estado: Proposed** explícito; Proposed ≠ Accepted reiterado (cabecera + bloque distintivo).
- Sin afirmaciones de aceptación ni de flota migrada.
- Consecuencias y fuera de alcance arquitectónicos claros (workers/exports, no big-bang, Billing Live fuera).
- Sin credenciales, endpoints privados ni ubicaciones restringidas.
- Mapeo a almacenes y shape TypeScript son contenido ADR legítimo.

### Fragmentos que requieren revisión

#### 4.A — Referencia TEMP / H5 (líneas 67–69)

```markdown
### Relación con `TenantExecutionContext` (borrador consolidación)

El sketch H5 en TEMP consolidación (`TenantExecutionContext` con `businessId` obligatorio) queda **subsumido**: usar `DakinisExecutionContext` y exigir `businessId` en validación de producto, no un segundo tipo de plataforma.
```

**Problema:** «TEMP consolidación» apunta a material interno no publicado; innecesario para lectores públicos.

**Texto alternativo propuesto:**

```markdown
### Relación con `TenantExecutionContext` (borrador previo)

Un borrador previo (`TenantExecutionContext` con `businessId` obligatorio) queda **subsumido**: usar `DakinisExecutionContext` y exigir `businessId` en validación de producto, no un segundo tipo de plataforma.
```

#### 4.B — Consecuencia System Health (línea 75)

```markdown
- System Health / audit paneles pueden asumir `requestId` + `actorId` cuando el servicio ya emite el formato.
```

**Problema:** lectura posible de que System Health / paneles existan como producto. System Health sigue DEFERRED.

**Texto alternativo propuesto:**

```markdown
- Futuros paneles de auditoría o de salud (hoy no priorizados / DEFERRED) podrán correlacionar con `requestId` + `actorId` cuando el servicio ya emita el formato.
```

### Observaciones no bloqueantes

- Path `platform/core/api/src/lib/audit-log.js` y tablas (`tenant_audit_logs`, `meta.log_audit`) son detalle de diseño ADR; aceptable. Si se quiere máxima austeridad pública: «Helper de mapeo en Core (`toDakinisAuditEvent`); primera adopción en flujos tenant-users y Auth erase/export.»
- IDs `DEV-CTX-1`, `DEV-AUDIT-FMT`, `DEV-067`: jerga interna leve; no bloquean.

---

## 5. `docs/engineering/billing-b6-deferred-2026-12-11.md`

### Clasificación

**PUBLICATION_APPROVED**

### Confirmaciones

| Criterio | Resultado |
|----------|-----------|
| B6 permanece DEFERRED | Sí (título + estado oficial) |
| Stripe Live como disponible comercialmente | **No** — prohíbe activación; «no tratar Billing como Commercial Readiness completa» |
| Credenciales / secrets en claro | **No** — indica secret managers / Railway, nunca docs/git |
| Endpoints internos restringidos | **No** |
| Enlace `../STATUS.md` | Existe en `origin/main` |

Sin cambios obligatorios. Mención genérica de Railway como destino de secretos es ops pública habitual; no expone ubicaciones privadas concretas.

---

## 6. `docs/engineering/hub-system-health-deferred-2026-12-11.md`

### Clasificación

**PUBLICATION_APPROVED**

### Confirmaciones

| Criterio | Resultado |
|----------|-----------|
| System Health LATER / DEFERRED | Sí |
| Presentado como producto implementado / desplegado | **No** — «no implementado como producto»; no inventar dashboards |
| Endpoints internos / infra restringida | **No** — prohíbe nuevos endpoints/dashboards este ciclo |
| Confusión con SSE producto Hub | Aclarada (≠ System Health unificado) |

Sin cambios obligatorios. Referencia textual a STATUS (sin hipervínculo) es coherente; no genera 404.

---

## 7. Validación cruzada de enlaces (Lote A publicado junto)

### Matriz de destinos

| Origen | Destino relativo | ¿Válido al publicar Lote A + main? |
|--------|------------------|-------------------------------------|
| ROADMAP | `./STATUS.md`, `./SYSTEMS.md` | Sí (main) |
| ROADMAP | `./CONTRIBUTING.md` | Sí (Lote A) |
| ROADMAP | `./engineering/billing-b6-…`, `./engineering/hub-system-health-…` | Sí (Lote A) |
| ROADMAP | `./adr/ADR-018-…` | Sí (Lote A) |
| ROADMAP | `./engineering/` (dir) | Sí tras A, pero **contenido pobre** vs promesa FASE 5B/6 → cambio §2.A |
| CONTRIBUTING | STATUS, SYSTEMS, DOC-STANDARDS, ARCHITECTURE, architecture/, OPERATIONS, RUNBOOKS/, SECURITY, contracts/, adr/, adr/README, evidence/, ROADMAP | Sí (main + ROADMAP en A) |
| CONTRIBUTING | `./engineering/` | Sí tras A (solo notas DEFERRED) → matizar §3.B |
| B6 note | `../STATUS.md` | Sí (main) |
| Health note | (sin links markdown) | N/A |
| ADR-018 | (sin links markdown a otros docs) | N/A |

### Dependencias entre los cinco

```
ROADMAP ──► CONTRIBUTING, ADR-018, billing-b6, hub-health, STATUS/SYSTEMS (main)
CONTRIBUTING ──► ROADMAP (+ docs canónicos main)
billing-b6 ──► STATUS (main)
hub-health ──► (texto; STATUS implícito)
ADR-018 ──► independiente
```

**Regla de publicación:** un solo conjunto Lote A. No publicar ROADMAP solo (404 a CONTRIBUTING / notes / ADR-018).

### Enlaces que **no** deben asumirse válidos fuera del lote

| Path solo en WT / no en este lote | Uso en Lote A |
|-----------------------------------|---------------|
| Informes `fase6*.md`, evidence F6, TEMP | **No** enlazados (correcto) |
| `desktop-agent-ipc.json` | Solo ejemplo textual en CONTRIBUTING |
| Índice ADR con entrada 018 | No requerido por paths del lote |

---

## 8. Resumen de clasificaciones

| # | Documento | Clasificación |
|---|-----------|---------------|
| 1 | `docs/ROADMAP.md` | **PUBLICATION_APPROVED_WITH_CHANGES** |
| 2 | `docs/CONTRIBUTING.md` | **PUBLICATION_APPROVED_WITH_CHANGES** |
| 3 | `docs/adr/ADR-018-execution-context.md` | **PUBLICATION_APPROVED_WITH_CHANGES** |
| 4 | `docs/engineering/billing-b6-deferred-2026-12-11.md` | **PUBLICATION_APPROVED** |
| 5 | `docs/engineering/hub-system-health-deferred-2026-12-11.md` | **PUBLICATION_APPROVED** |

| Documento | PUBLICATION_BLOCKED |
|-----------|---------------------|
| — | ninguno |

---

## 9. Checklist previo a rama curada (no ejecutado aquí)

1. Aplicar textos §2.A (ROADMAP P2/TEMP/`engineering/`) — o aceptación explícita del operador de dejar el fragmento.
2. Aplicar §3.A–3.B (CONTRIBUTING regla 8 + celda engineering).
3. Aplicar §4.A–4.B (ADR TEMP + wording System Health).
4. Incluir los **cinco** paths en el mismo commit/PR curado desde `origin/main`.
5. **No** incluir en Lote A: evidence/, TEMP, archive P2, informes fase6*, ni Lote B/C.
6. Tras merge A: Lote B puede alinear STATUS «aparcado» → DEFERRED y Golden Path + Auth (fuera de este informe).

---

## 10. Parada

Informe entregado. **No** se modificaron los cinco documentos del Lote A. **No** se creó rama curada, worktree, stage, commit, push ni PR. Decisiones existentes (ADR-018 Proposed, B6/Health DEFERRED, P2 congelado) **no** alteradas.
