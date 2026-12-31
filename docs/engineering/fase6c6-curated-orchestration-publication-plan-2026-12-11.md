# FASE 6-C.6 — Preparación curada de publicación Engineering Hub

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **sin** ramas/worktrees/commits/push/PR · **sin** alterar WT  
**Base de publicación propuesta:** `origin/main` (no `docs/focus-one-pilot`)

### Veredicto global

# **READY_WITH_REVIEW**

Hay un **paquete curado viable** desde `origin/main` (Lote A + reviews).  
No `READY_FOR_CURATED_BRANCH` puro: ROADMAP (P2) y Lote B exigen revisión humana.  
No `BLOCKED_BY_SENSITIVITY` global. No usar `focus-one-pilot` como PR completa (~55 paths vs main, evidence/ops).

---

## 1. Base de publicación

| Ref | SHA |
|-----|-----|
| `origin/main` | `13a3c2fb1082eddc5b1ebf5e38a64cd7fccdec25` |
| `origin/docs/focus-one-pilot` | `e7ce9de916cd09defe7205bded7b396ef9e0d8f3` |
| Branch local | `docs/focus-one-pilot` |
| HEAD local | `e7ce9de9…` (= focus remoto) |
| Porcelain local | **37** entradas |
| Diff tip `main...focus` | **~55** paths (evidence, smokes, migrations, STATUS parcial, …) |

**F6-A no está en ninguna rama remota:** ROADMAP, CONTRIBUTING orch, ADR-018, notas B6/Health, `desktop-agent-ipc.json` = solo `??` en WT.

---

## 2. Lote A — Documentos nuevos (inspección)

Todos: **ausentes** de `origin/main` y de `origin/docs/focus-one-pilot`.

### 2.1 Inventario y recomendación

| Archivo | Enlaces a destinos **aún no en main** | Sensibilidad | Coherencia políticas | Recomendación |
|---------|--------------------------------------|--------------|----------------------|---------------|
| `docs/ROADMAP.md` | CONTRIBUTING, billing-b6 note, hub-health note, ADR-018, `engineering/` | P2 estados a alto nivel (sin paths de clave) | B6/Health DEFERRED · ADR Proposed · NOW=One | **REVIEW_REQUIRED** (suavizar/omitir detalle P2 + enlace `engineering/`) |
| `docs/CONTRIBUTING.md` | ROADMAP, `engineering/` | Baja; menciona TEMP/P2 como política | Reglas reales; paths gateway/rules/DOC-STANDARDS existen | **PUBLICABLE** (ideal **junto** ROADMAP) |
| `docs/adr/ADR-018-…` | (relativos internos OK) | Baja; cita TEMP consolidación H5 | **Proposed ≠ Accepted** explícito | **PUBLICABLE** (opcional quitar path TEMP) |
| `docs/engineering/billing-b6-deferred-…` | STATUS (en main) | Baja | B6 **DEFERRED** | **PUBLICABLE** |
| `docs/engineering/hub-system-health-deferred-…` | (texto STATUS) | Baja | Health **LATER/DEFERRED**; no producto | **PUBLICABLE** |

### 2.2 Dependencias internas Lote A

```
ROADMAP ──► CONTRIBUTING, ADR-018, billing-b6, hub-health, STATUS/SYSTEMS (main)
CONTRIBUTING ──► ROADMAP, STATUS, SYSTEMS, …
billing-b6 / hub-health ──► STATUS (main)  [OK aislados]
ADR-018 ──► independiente (STATUS WT lo cita; main STATUS aún no)
```

**Publicar Lote A como un solo PR/commit-set** evita 404 relativos entre miembros del lote.

### 2.3 Coherencia con STATUS/SYSTEMS **publicados** (`origin/main`)

| Tema | En `origin/main` STATUS hoy | Lote A |
|------|----------------------------|--------|
| B6 | «aparcado» / deuda | **DEFERRED** (mejor) |
| System Health | «diseño / stubs» | **DEFERRED/LATER** |
| Golden Path | sin Auth | ROADMAP incluye Auth |
| LifeFlow | 🟢 | (STATUS WT 🟡; main aún 🟢) |
| ADR-018 | no en main | Proposed en ADR |

Lote A **mejora** el léxico respecto a main; no contradice hechos de despliegue. Tras merge A, conviene Lote B STATUS para alinear «aparcado»→DEFERRED.

### 2.4 ROADMAP — P2 (regla de contenido)

Líneas de contención: `P2_RESILIENCE_PARTIAL` / `KEY_BACKUP_INDEPENDENT_PENDING` + enlace a `engineering/`.

| Opción | Efecto |
|--------|--------|
| A | Dejar alto nivel; quitar enlace a `engineering/` o apuntar solo a «proceso interno no publicado» |
| B | Reducir a: «archivo privado / TEMP: sin DELETE hasta autorización» sin códigos P2 |

**Estado Lote A tras review P2:** apto para rama curada → `READY_FOR_CURATED_BRANCH` condicionado.

---

## 3. Lote B — Documentación mezclada

**No** preparar PR automático. Diff = **working tree vs `origin/main`** (incluye FASE3–5 + F6-A + evidence refs dic-11).

### 3.1 `docs/STATUS.md`

| Aspecto | Detalle |
|---------|---------|
| Git | `M` vs main |
| Heredado FASE3–5 | DEFERRED B6/Health; lectura de planos; puertas 1–8 con evidence; Hub/Billing filas |
| Atribuible F6-A | Enlace ROADMAP; Golden Path +Auth; LifeFlow 🟡 + E2E UNVERIFIED; ref ADR-018 |
| Otros | Fecha 8 dic; P0 narrativa; gateway-routes evidence; discrepancies Billing |
| Dependencias | `ROADMAP.md`, `ADR-018`, evidence `gateway-routes-20261211.txt` y varias dic-11 (**muchas `??`**) |
| Rotos si STATUS solo | ROADMAP, ADR-018, varios evidence no en main |
| Sensible | Inventario ops/puertas (sin secretos en diff tipico); refs a evidence |
| Recomendación | **REVIEW_REQUIRED** · publicar **después** Lote A · **no** incluir evidence no revisada · o recortar filas que apuntan a evidence ausentes |

### 3.2 `docs/README.md`

| Aspecto | Detalle |
|---------|---------|
| Diff vs main | Filas ROADMAP/CONTRIBUTING; IPC + `desktop-agent-ipc.json`; engineering/; reglas 1/3/6–9 |
| FASE5 | IPC + engineering index |
| F6-A | ROADMAP/CONTRIBUTING + B6/Health en reglas |
| Dependencias | Lote A; opcional IPC (Lote C); `engineering/` (no publicar árbol completo) |
| Rotos si README solo | ROADMAP, CONTRIBUTING, IPC, engineering/ |
| Recomendación | **REVIEW_REQUIRED** · publicar **con** Lote A; fila IPC solo si Lote C; fila engineering → README engineering mínimo o omitir |

### 3.3 `docs/SYSTEMS.md`

| Aspecto | Detalle |
|---------|---------|
| Diff vs main | Layout monorepo; golden path Auth; Device Agent + Desktop + enlace IPC; cita `docs/archive/…` |
| Dependencias | **`desktop-agent-ipc.json` (Lote C)**; archive (**excluir**) |
| Rotos | IPC si SYSTEMS sin contrato; archive path no publicar |
| Sensible | Baja; mención archive |
| Recomendación | **REVIEW_REQUIRED** · quitar/neutralizar enlace archive · acoplar a Lote C o no añadir filas Desktop/IPC |

**Estado Lote B:** `BLOCKED_BY_DEPENDENCY` hasta Lote A (+ C si se mantienen filas IPC).

---

## 4. Lote C — Contrato IPC

| Campo | Valor |
|-------|-------|
| Path | `docs/contracts/desktop-agent-ipc.json` |
| Remotos | **No** en main ni focus |
| Naturaleza | Wire-spec **derivada del código** (`status: wire-spec-from-code`) |
| UNVERIFIED | `desktopTauriE2E`, `privacySetTauriCommand`, consumer E2E |
| Dependencia | SYSTEMS (filas Desktop/Device Agent); README contracts |
| Sensibilidad | Baja (endpoints locales pipe/socket; sin secretos) |
| Recomendación | **REVIEW_REQUIRED** independiente · **no** auto-publicar con Lote A |

**Estado Lote C:** `READY_WITH_REVIEW` (contenido ya declara límites UNVERIFIED).

---

## 5. Exclusiones (confirmadas)

| Excluir | Motivo |
|---------|--------|
| `docs/archive/**` | TEMP histórico |
| `docs/evidence/**` | Review individual; muchas `??` |
| `docs/engineering/**` salvo 2 notas deferred del Lote A | P2/TEMP/F6 reports INTERNAL/CONFIDENTIAL |
| `docs/focus-one-pilot/**` TEMP | KEEP/sin DELETE |
| WIP Hub System Health | Otro repo |
| Scripts/migrations/CI del diff focus | Ops, fuera de F6-A |
| PR completo `docs/focus-one-pilot` → main | Historial mixto |

---

## 6. Secuencia sugerida de publicación (futura autorización)

```text
0. Base: branch nueva desde origin/main (13a3c2fb…) — NO desde focus-one-pilot
1. Review ROADMAP P2 / enlace engineering
2. PR1 / Lote A: ROADMAP + CONTRIBUTING + ADR-018 + billing-b6 + hub-health
   → Estado esperado: READY_FOR_CURATED_BRANCH tras review P2
3. Review humana STATUS (recortar evidence ausentes o publicar evidence seleccionada aparte)
4. PR2 / Lote B parcial: STATUS (+ README sin IPC/engineering completo)
5. Review IPC → PR3 / Lote C: desktop-agent-ipc.json
6. PR4 opcional: SYSTEMS (sin archive) + README fila IPC
7. Post-merge: absolutizar PUBLICATION_PENDING en CONTRIBUTING de servicios
```

Copiar archivos desde WT a la rama curada **sin** llevar archive/evidence/engineering masivo.

---

## 7. Estados por unidad

| Unidad | Estado |
|--------|--------|
| Lote A (tras review P2) | → `READY_FOR_CURATED_BRANCH` |
| Lote A (ahora) | `READY_WITH_REVIEW` |
| Lote B STATUS/README/SYSTEMS | `BLOCKED_BY_DEPENDENCY` + `READY_WITH_REVIEW` |
| Lote C IPC | `READY_WITH_REVIEW` |
| PR focus-one-pilot completo | **No** · implícito bloqueo por mezcla |
| **Global F6-C.6** | **`READY_WITH_REVIEW`** |

---

## 8. Riesgos

| Riesgo | Mitigación |
|--------|------------|
| Publicar focus tip | Evitar; 55 paths + evidence |
| STATUS con evidence `??` | Recortar o evidencia en PR aparte |
| SYSTEMS → archive/IPC | Quitar archive; coordinar C |
| ROADMAP → engineering/ | No publicar índice engineering completo |
| WT dirty paralelo | Al crear rama curada: add **path-by-path** solo Lote A |

---

## 9. Parada

Plan listo. **No** crear rama/worktree/commit/push/PR en esta fase.
