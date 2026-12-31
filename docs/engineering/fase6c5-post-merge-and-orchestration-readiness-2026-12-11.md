# FASE 6-C.5 — Verificación post-merge y preparación Engineering Hub

**Fecha:** 2026-12-11  
**Modo:** solo lectura · fetch de refs remotos únicamente · **sin** pull/merge/rebase/reset/checkout · **sin** stage/commit/push/PR  
**`gh`:** no disponible — estado MERGED inferido por commits en `origin/main` (`docs: add CONTRIBUTING.md (#N)`)

### Conclusiones

| Ámbito | Veredicto |
|--------|-----------|
| Servicios (×5) | **`SERVICE_MERGES_VERIFIED`** |
| Engineering Hub | **`HUB_PARTIALLY_READY`** |

No `HUB_READY_FOR_PR`: `docs/focus-one-pilot` **no** es publicable como PR completa; candidatos F6-A siguen en working tree local (`??` / `M`), **ausentes** de `origin/main` y de `origin/docs/focus-one-pilot`.

---

## Parte A — Cinco servicios

Los commits F6-C.2 **no** son ancestros de `origin/main` (probable **squash merge**). El tip de `main` es un commit nuevo `#N` con el **mismo blob** de `CONTRIBUTING.md` que el working tree local (`git hash-object` match).

| Repo | PR (mensaje en main) | `origin/main` SHA | Solo `CONTRIBUTING.md` en merge tip | Blob = local WT | WIP local intacto |
|------|----------------------|-------------------|--------------------------------------|-----------------|-------------------|
| **auth** | `docs: add CONTRIBUTING.md (#9)` | `a22f86210428379106bf8ccd39676fa43a884e5b` | **Sí** | **Sí** `b593aaa6…` | 4× `M` erase/export |
| **core** | `docs: add CONTRIBUTING.md (#86)` | `ce6e1709245007b7c96cd3dd4211b1f0b9ce115f` | **Sí** | **Sí** `d7387bdc…` | 11× `M` hospitality/audit |
| **billing** | `docs: add CONTRIBUTING.md (#6)` | `48aa3fbf839f3b2c4a1ad66cfe8fad2518e33dbf` | **Sí** | **Sí** `233c1dc5…` | 2× `M` + `?? scripts/` |
| **internal** | `docs: add CONTRIBUTING.md (#15)` | `117c5b47378fe3360cfeb058ed5cf2cb567f7618` | **Sí** | **Sí** `207ef0a8…` | 2× `M` health/metrics |
| **hub** | `docs: add CONTRIBUTING.md (#26)` | `e33867d4f2fef504629880ac8ed3dc507b82a0cb` | **Sí** | **Sí** `caa29d30…` | 6× `M` + SH `??` + test |

### Checks Parte A

| Check | Resultado |
|-------|-----------|
| MERGED (evidencia en main + `#N`) | **PASS** ×5 · API PR **UNVERIFIED** (`gh` ausente) |
| `CONTRIBUTING.md` en `origin/main` | **PASS** ×5 |
| Contenido = documento revisado (blob WT) | **PASS** ×5 |
| Merge tip sin código funcional extra | **PASS** ×5 |
| WIP no alterado por merge/sync | **PASS** ×5 (sin pull/checkout) |
| Rama `docs/add-contributing` remota | Aún existe apuntando al SHA F6-C.2 (opcional borrar después) |

**Nota:** local `main` tip puede seguir en el commit pre-merge (ahead/behind distinto); **no** se sincronizó a propósito.

---

## Parte B — Engineering Hub (`dakinis-systems`)

| Ref | SHA |
|-----|-----|
| Local branch | `docs/focus-one-pilot` |
| HEAD local | `e7ce9de916cd09defe7205bded7b396ef9e0d8f3` |
| `origin/docs/focus-one-pilot` | `e7ce9de9…` (= HEAD) |
| `origin/main` | `13a3c2fb1082eddc5b1ebf5e38a64cd7fccdec25` |

### Historial `origin/main..origin/docs/focus-one-pilot`

- **30 commits** (evidence puertas, ADR-017, smokes, migrations 063–065, STATUS parcial, etc.).
- **Reverse** `focus..main`: **0**.
- Diff tip-a-tip: **~55 paths** — mayormente `docs/evidence/**`, scripts smoke, migrations, STATUS; **no** incluye ROADMAP/CONTRIBUTING orch/ADR-018/engineering deferred F6-A.

**Conclusión:** abrir PR `docs/focus-one-pilot` → `main` **no** es un lote documental F6-A limpio; mezclaría evidence/ops masivos. **No** asumir publicable como PR completa.

### Candidatos documentales (matriz)

| Archivo | WT | En `origin/main` | En `origin/docs/focus-one-pilot` | Clasificación | Notas |
|---------|-----|------------------|----------------------------------|---------------|-------|
| `docs/ROADMAP.md` | `??` | No | No | PUBLICABLE_WITH_REVIEW | Solo local; review P2 wording |
| `docs/CONTRIBUTING.md` | `??` | No | No | PUBLICABLE | Solo local |
| `docs/adr/ADR-018-…` | `??` | No | No | PUBLICABLE | Solo local · Proposed |
| `docs/engineering/billing-b6-deferred-…` | `??` | No | No | PUBLICABLE | Solo local |
| `docs/engineering/hub-system-health-deferred-…` | `??` | No | No | PUBLICABLE | Solo local |

### Revisión individual (diff mezclado / committed)

| Archivo | WT | Tip focus vs main (committed) | WT vs HEAD | Riesgo |
|---------|-----|-------------------------------|------------|--------|
| `docs/STATUS.md` | `M` | Sí, delta en focus tip | + dirty F6-A/local | **MIXED** — no auto-PR |
| `docs/SYSTEMS.md` | `M` | No en diff tip (cambio solo WT) | +18 líneas layout/IPC | Enlace a `desktop-agent-ipc` + archive |
| `docs/README.md` | `M` | No en diff tip | dirty F6-A + IPC/engineering | Depende de ROADMAP/CONTRIBUTING/engineering |

### Contrato IPC y enlaces

| Ítem | Estado |
|------|--------|
| `docs/contracts/desktop-agent-ipc.json` | `??` local · **no** en main ni focus remoto |
| SYSTEMS (WT) enlaza IPC | Publicar SYSTEMS **sin** el JSON → enlace roto |
| STATUS (WT) enlaza ROADMAP + ADR-018 | Publicar STATUS antes que esos archivos → enlaces rotos en GitHub |
| Service CONTRIBUTING `PUBLICATION_PENDING` | Sigue válido hasta existir paths en `main` |

### Exclusiones (siguen vigentes)

| Path | Acción |
|------|--------|
| `docs/archive/**`, TEMP, focus-one-pilot TEMP | **Excluir** |
| Informes P2 / key bajo `engineering/` | **Excluir** / CONFIDENTIAL |
| `docs/evidence/**` | **Excluir** de lote F6-A (salvo review individual futura) |
| WIP System Health (hub repo) | N/A Hub docs |

### Working tree orch (relevante)

Además de candidatos: `?? docs/engineering/` (lote mixto INTERNAL/CONFIDENTIAL), `?? docs/archive/`, evidence dic-11, `.gitignore`/`ci.yml` dirty, checkouts untracked desktop/os, etc. — **no** meter en PR documental F6.

---

## Preparación Hub — secuencia recomendada (sin ejecutar)

1. **No** PR de `docs/focus-one-pilot` completo.  
2. Crear (cuando se autorice) rama limpia desde `origin/main` con **solo** archivos PUBLICABLE del lote F6-A.  
3. Commits separados sugeridos: (a) ROADMAP+CONTRIBUTING+ADR-018+2 deferred notes; (b) STATUS/README/SYSTEMS tras review humana; (c) `desktop-agent-ipc.json` si SYSTEMS lo requiere.  
4. Tras merge a `main`: remediación URLs `PUBLICATION_PENDING` en CONTRIBUTING de servicios (fase futura).

---

## Veredictos finales

| Código | Aplicación |
|--------|------------|
| **`SERVICE_MERGES_VERIFIED`** | Auth, Core, Billing, Internal, Hub — CONTRIBUTING en `main`, solo ese archivo, contenido alineado, WIP intacto |
| **`HUB_PARTIALLY_READY`** | Inventario y clasificaciones claros; candidatos locales listos para **curar**; Hub **no** listo para PR único desde focus |

No `HUB_READY_FOR_PR`. No `HUB_BLOCKED` absoluto (hay camino curado). No `SERVICE_MERGES_PARTIAL`.

---

## Parada

Informe cerrado. Sin publicación adicional ni cambios locales.
