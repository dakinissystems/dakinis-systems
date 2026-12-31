# FASE 6-C.0 — Preparación de publicación documental

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **único archivo escrito:** este informe  
**Sin:** stage · commit · push · PR · cambio de rama · reset/checkout/restore/clean/stash · modificación de código/contratos/evidence  
**P2 / TEMP:** congelados / intactos (excluidos de publicación automática)

### Veredicto global

# **PARTIALLY_READY**

- Los cinco `CONTRIBUTING.md` de servicio son **publicables de forma independiente** (archivo único, sin WIP).  
- Engineering Hub tiene candidatos **limpios (untracked nuevos)** y archivos **`M` con diff mezclado** (STATUS, README, parcialmente SYSTEMS) que **exigen revisión humana** — no publicación automática del árbol completo.  
- No `READY_FOR_REVIEW` global (orch bloquea parcialmente). No `BLOCKED_BY_SENSITIVITY` global (hay lote seguro).  

---

## 1. Repositorios de servicio

Todos: branch `main` = `origin/main` (HEAD alineado). `CONTRIBUTING.md` = `??` untracked. Enlaces absolutos a STATUS/SYSTEMS/contracts en `origin/main` = **válidos**. `../../docs/` = **0**.

### Matriz servicios

| Repo | HEAD | Porcelain (excl. CONTRIBUTING) | CONTRIBUTING solo | Enlaces abs | Sensibilidad | ¿Commit solo CONTRIBUTING? |
|------|------|--------------------------------|-------------------|-------------|--------------|----------------------------|
| **auth** | `3036b107…` | 4× `M` erase/export/audit + package.json | `?? CONTRIBUTING.md` | STATUS, SYSTEMS, auth.json | **PUBLICABLE** | **Sí** — excluir los 4 `M` |
| **core** | `8cddaf05…` | 11× `M` audit + hospitality + package.jsons | `??` | STATUS, SYSTEMS, core-api.json | **PUBLICABLE** | **Sí** |
| **billing** | `232cccae…` | 2× `M` BILL-RECON + `?? scripts/` | `??` | STATUS, billing.json | **PUBLICABLE** | **Sí** — excluir routes/repo/scripts |
| **internal** | `b4297eca…` | 2× `M` platform-health/metrics | `??` | STATUS, SYSTEMS, internal-api.json | **PUBLICABLE** | **Sí** |
| **hub** | `098dad18…` | 6× `M` + `??` System Health UI/API + test HUB-401 | `??` | STATUS, SYSTEMS, hub.json | **PUBLICABLE** | **Sí** — **excluir todo** WIP SH / HUB-401 |

### WIP funcional a excluir (obligatorio)

| Repo | Excluir del commit documental |
|------|-------------------------------|
| auth | `package.json`, erase/export controllers, `erase.service.js` |
| core | todos los `api/**` / `web/**` / package.jsons dirty |
| billing | `src/repository.js`, `src/routes.js`, `scripts/**` |
| internal | `platform-health.js`, `platform-metrics.js` |
| hub | `server.js`, App/Layout, session/Dashboard, **`AdminSystemHealthPage.jsx`**, **`system-health-api.js`**, `hub-ephemeral-clear.test.js` |

### Diff CONTRIBUTING vs HEAD

No hay diff staged: el archivo **no existe en HEAD**. Publicar = **add** del único archivo. Contenido post-F6-B.8: políticas B6/Health/ADR-018 intactas; `PUBLICATION_PENDING` textual para docs orch no en `main`.

### Recomendación servicios

| Repo | Recomendación |
|------|----------------|
| auth…hub ×5 | **Aprobar revisión humana → commit aislado `docs: add CONTRIBUTING.md`** por repo (autorización F6-C.x futura). Secuencia independiente entre sí. |

**Veredicto servicios:** listos para **review** · no auto-push.

---

## 2. Engineering Hub (`dakinis-systems`)

**Branch:** `docs/focus-one-pilot` (= `origin/docs/focus-one-pilot`) · **HEAD:** `e7ce9de9…`  
**No** está en `main` local.

### Matriz individual (candidatos §3)

| Archivo | Git | vs `origin/main` | Origen del delta | Clasificación | Dependencias | Riesgos | Recomendación |
|---------|-----|------------------|------------------|---------------|--------------|---------|---------------|
| `docs/ROADMAP.md` | `??` untracked | ausente en main | F6-A (nuevo) | **PUBLICABLE_WITH_REVIEW** | STATUS/SYSTEMS/CONTRIBUTING relativos | Menciona TEMP/P2 a alto nivel (sin paths de clave) | Revisar bloque P2 → **publicar** en PR docs |
| `docs/CONTRIBUTING.md` | `??` | ausente | F6-A | **PUBLICABLE** | STATUS, ROADMAP, contracts | Política TEMP/P2 OK | **Publicar** |
| `docs/STATUS.md` | ` M` tracked | 43+/44− vs main | **Mezcla** FASE3–5 (B6/Health/puertas) + F6-A (Golden Path Auth, LifeFlow 🟡, enlace ROADMAP) | **PUBLICABLE_WITH_REVIEW** | ROADMAP, ADR-018 (enlaces relativos aún no en main) | **Diff mezclado**; publicar STATUS antes que ADR-018/ROADMAP → links rotos en GitHub | **Revisión humana del diff completo** · preferir publicar ADR-018+ROADMAP **en el mismo PR** o justo antes |
| `docs/SYSTEMS.md` | ` M` | +18 líneas | FASE5 (layout, Desktop/Device Agent, golden path Auth) | **PUBLICABLE_WITH_REVIEW** | `desktop-agent-ipc.json` (¿en main?), archive (no publicar) | Cita archive histórico; contrato IPC puede ser `??` | Revisar; no publicar archive; asegurar contrato IPC si se enlaza |
| `docs/README.md` | ` M` | 10+/6− | FASE5 (IPC/engineering) + F6-A (ROADMAP/CONTRIBUTING filas) | **PUBLICABLE_WITH_REVIEW** | ROADMAP, CONTRIBUTING, engineering/, IPC | Diff mezclado; índice engineering puede abrir lote INTERNAL | Publicar **con** ROADMAP/CONTRIBUTING; no añadir `engineering/**` completo |
| `docs/adr/ADR-018-…` | `??` | ausente | FASE5/doc | **PUBLICABLE** | STATUS menciona ADR-018 | Proposed ≠ Accepted (ya en doc) | **Publicar** (Proposed explícito) |
| `docs/engineering/billing-b6-deferred-…` | `??` | ausente | FASE3–5 | **PUBLICABLE** | STATUS B6 | Sin secretos | **Publicar** (política) |
| `docs/engineering/hub-system-health-deferred-…` | `??` | ausente | FASE3–5 | **PUBLICABLE** | STATUS Health | Sin secretos | **Publicar** (política) |

### Diffs mezclados (exigen humano)

| Archivo | Por qué `BLOCKED_BY_MIXED_DIFF` si se publica a ciegas |
|---------|------------------------------------------------------|
| `docs/STATUS.md` | Un solo diff mezcla léxico DEFERRED, puertas evidencia dic-11, F6-A Golden Path/LifeFlow/ROADMAP |
| `docs/README.md` | FASE5 IPC/engineering + F6-A ROADMAP/CONTRIBUTING/reglas |

SYSTEMS es aditivo más limpio, pero enlaza IPC/archive → review.

### `docs/engineering/` — no asumir publicable

| Subconjunto | Clasificación | Acción |
|-------------|----------------|--------|
| `billing-b6-deferred-…`, `hub-system-health-deferred-…` | PUBLICABLE | Candidatos §3 |
| Informes F6-A/B/C.0 proceso | **INTERNAL** | Publicar solo si se quiere historial eng; no requerido para cerrar enlaces servicio |
| `temp-archive-*`, `temp-migration-*`, key/P2 reports | **CONFIDENTIAL** / **SECURITY_RESTRICTED** | **Excluir** (ubicaciones/resilience/clave) |
| `audit-evidence-crosswalk`, session-rollup, etc. | **INTERNAL** | Excluir de auto-publish |
| `README.md` engineering | **INTERNAL** o PUBLICABLE_WITH_REVIEW | No publicar índice completo si lista P2 reports |

---

## 3. Exclusiones obligatorias (confirmadas)

| Exclusión | Estado local | En propuesta auto-publish |
|-----------|--------------|---------------------------|
| `docs/archive/**` | `??` | **Excluir** |
| TEMP / focus-one-pilot / bundles | `??` | **Excluir** |
| Informes P2 / key backup | bajo `engineering/` | **Excluir** |
| `docs/evidence/**` | mix `M`/`??` | **Excluir** sin review individual |
| WIP System Health (hub) | `??`/`M` en hub | **Excluir** |
| Credenciales / PII / infra restringida | — | **Excluir** (ningún CONTRIBUTING las contiene) |

---

## 4. Estrategia de publicación propuesta (sin autorización)

### Fase A — Servicios (5 commits separados, 5 repos)

1. Por cada repo: `git add CONTRIBUTING.md` **solo** → commit docs → (push/PR solo con OK explícito).  
2. Orden sugerido: auth → core → billing → internal → hub (o paralelo).  
3. **No** incluir WIP.

### Fase B — Engineering Hub (orch, preferible PR desde `docs/focus-one-pilot` o cherry-pick a main)

**Commit / lote 1 — nuevos limpios (separables):**

- `docs/ROADMAP.md` (tras review P2 wording)  
- `docs/CONTRIBUTING.md`  
- `docs/adr/ADR-018-execution-context.md`  
- `docs/engineering/billing-b6-deferred-2026-12-11.md`  
- `docs/engineering/hub-system-health-deferred-2026-12-11.md`  

**Commit / lote 2 — diffs mezclados (revisión humana obligatoria):**

- `docs/STATUS.md`  
- `docs/README.md`  
- `docs/SYSTEMS.md` (y si aplica `docs/contracts/desktop-agent-ipc.json` si se mantiene el enlace)  

**No** mezclar lote 2 con evidence/archive/engineering TEMP/P2.

### Fase C — URLs `PUBLICATION_PENDING` en CONTRIBUTING de servicios

Tras existan en **`main`** remoto: remediación absoluta (como F6-B.8) para ROADMAP, orch CONTRIBUTING, ADR-018, notas B6/Health → nuevos commits docs en servicios (autorización futura).

### Qué puede ser commit separado vs requiere humano

| Separable limpio | Requiere revisión humana del diff |
|------------------|-----------------------------------|
| CONTRIBUTING ×5 servicios | STATUS.md |
| ROADMAP, orch CONTRIBUTING, ADR-018, 2 notas deferred | README.md |
| | SYSTEMS.md (+ dependencia IPC) |

---

## 5. Veredictos por unidad

| Unidad | Veredicto |
|--------|-----------|
| auth CONTRIBUTING | `READY_FOR_REVIEW` |
| core CONTRIBUTING | `READY_FOR_REVIEW` |
| billing CONTRIBUTING | `READY_FOR_REVIEW` |
| internal CONTRIBUTING | `READY_FOR_REVIEW` |
| hub CONTRIBUTING | `READY_FOR_REVIEW` (excl. WIP SH) |
| ROADMAP / orch CONTRIBUTING / ADR-018 / 2 deferred notes | `READY_FOR_REVIEW` (ROADMAP with review) |
| STATUS.md | `BLOCKED_BY_MIXED_DIFF` (hasta review) |
| README.md | `BLOCKED_BY_MIXED_DIFF` (hasta review) |
| SYSTEMS.md | `READY_FOR_REVIEW` / cautela IPC-archive |
| engineering/** completo | `BLOCKED_BY_SENSITIVITY` |
| **Global F6-C.0** | **`PARTIALLY_READY`** |

---

## 6. Condición de cierre

| Criterio | ¿OK? |
|----------|------|
| Inventario servicios + Hub | Sí |
| Exclusiones TEMP/P2/evidence/SH WIP | Sí |
| Secuencia A→B→C propuesta | Sí |
| Sin stage/commit/push/PR | Sí |
| Autorización de publicar | **No asumida** |

**Veredicto final: `PARTIALLY_READY`**

Detenerse. Esperar autorización explícita por lote (servicio o Hub) antes de cualquier commit.
