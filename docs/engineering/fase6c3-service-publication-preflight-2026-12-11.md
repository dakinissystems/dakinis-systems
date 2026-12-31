# F6-C.3 — Auditoría previa a publicación (cinco commits CONTRIBUTING)

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **sin** stage/commit/push/PR · **sin** tocar WIP  
**Referencia hashes:** [`fase6c2-service-contributing-commits-2026-12-11.md`](./fase6c2-service-contributing-commits-2026-12-11.md)

### Veredicto por repositorio

| Repo | Clasificación |
|------|----------------|
| auth | **READY_FOR_PR** |
| core | **READY_FOR_PR** |
| billing | **READY_FOR_PR** |
| internal | **READY_FOR_PR** |
| hub | **READY_FOR_PR** |

Ninguno `REMOTE_ADVANCED`. Ninguno `BLOCKED_BY_BRANCH_POLICY` (protección **UNVERIFIED**).  
**Direct push a `main`:** no clasificado `READY_FOR_DIRECT_PUSH` — `gh` no disponible; política de rama **UNVERIFIED** (no interpretar como “sin protección”).

---

## Comprobaciones transversales

| Check | Resultado ×5 |
|-------|----------------|
| HEAD = hash F6-C.2 | **PASS** |
| `git show HEAD` solo `CONTRIBUTING.md` | **PASS** |
| Mensaje `docs: add CONTRIBUTING.md` | **PASS** |
| `origin/main..HEAD` = exactamente 1 commit | **PASS** |
| behind `origin/main` | **0** |
| `ls-remote origin main` = `origin/main` local | **PASS** (remoto no avanzó) |
| Push / PR en esta fase | **No ejecutados** |
| Protección `main` (GitHub API) | **UNVERIFIED** (`gh` no instalado / no en PATH) |

---

## 1. auth (`dakinis-auth`)

| Campo | Valor |
|-------|-------|
| HEAD (commit docs) | `80d02f39888cb576598e248c0b2f88cc5d6e098e` |
| Padre | `3036b107928af18c6a7d3f742990aa6d1f57d137` |
| Match F6-C.2 | **Sí** |
| Archivos en HEAD | **solo** `CONTRIBUTING.md` |
| `origin/main` / remoto | `3036b107…` |
| ahead / behind | **1** / **0** |
| Commits extra locales | **No** (solo el docs) |
| Clasificación | **READY_FOR_PR** |

**WIP working tree (excluido del commit; intacto):**

- `M package.json`
- `M src/controllers/erase.controller.js`
- `M src/controllers/export.controller.js`
- `M src/services/erase.service.js`

**Publicación:** push de `main` empujaría solo el commit docs (WIP no tracked en commit). Política rama **UNVERIFIED** → preferir PR. Opción PR: crear rama desde HEAD actual **sin** incluir WIP (requiere autorización y creación de rama futura; no hecha aquí).

---

## 2. core (`dakinis-core`)

| Campo | Valor |
|-------|-------|
| HEAD | `effa78e7dc5e1973f2e6a89983ac0ef9ff052c23` |
| Padre | `8cddaf0552ca8311b90dac19139c0ce4c80781e5` |
| Match F6-C.2 | **Sí** |
| Archivos HEAD | solo `CONTRIBUTING.md` |
| remoto main | `8cddaf05…` |
| ahead / behind | **1** / **0** |
| Clasificación | **READY_FOR_PR** |

**WIP:** 11× `M` (api/web package.jsons, audit-log, tenant-users, RestaurantComandas*, locales).

---

## 3. billing (`dakinis-billing`)

| Campo | Valor |
|-------|-------|
| HEAD | `ca83a966b40a43ef6cc1496cea643c635214f884` |
| Padre | `232cccae0d57498ddf0ccc62fc3f25606e20f6d7` |
| Match F6-C.2 | **Sí** |
| Archivos HEAD | solo `CONTRIBUTING.md` |
| remoto main | `232cccae…` |
| ahead / behind | **1** / **0** |
| Clasificación | **READY_FOR_PR** |

**WIP:** `M src/repository.js`, `M src/routes.js`, `?? scripts/`.

---

## 4. internal (`dakinis-internal-api`)

| Campo | Valor |
|-------|-------|
| HEAD | `5c1fdd268e1663accbd2bf18fbb85e3f12a80ed2` |
| Padre | `b4297ecaa5499e11927834411fca3b86b886e176` |
| Match F6-C.2 | **Sí** |
| Archivos HEAD | solo `CONTRIBUTING.md` |
| remoto main | `b4297eca…` |
| ahead / behind | **1** / **0** |
| Clasificación | **READY_FOR_PR** |

**WIP:** `M platform-health.js`, `M platform-metrics.js`.

---

## 5. hub (`dakinis-hub`)

| Campo | Valor |
|-------|-------|
| HEAD | `61b8685c2e901a0081e06b49506e21f32df4fdb6` |
| Padre | `098dad18abff3df1d4f269941a6d14db3a1dfae4` |
| Match F6-C.2 | **Sí** |
| Archivos HEAD | solo `CONTRIBUTING.md` |
| remoto main | `098dad18…` |
| ahead / behind | **1** / **0** |
| Clasificación | **READY_FOR_PR** |

**WIP (System Health / HUB-401 — no en commit):**

- `M` server.js, App.jsx, session-storage, SessionContext, DashboardPage, AdminLayout  
- `??` AdminSystemHealthPage.jsx, system-health-api.js, hub-ephemeral-clear.test.js  

---

## Opción PR (evaluación; no creada)

| Paso | Nota |
|------|------|
| 1 | Desde cada repo: rama nueva apuntando al commit docs (p. ej. `docs/add-contributing`) **sin** stagear WIP |
| 2 | Push de esa rama + `gh pr create` (cuando `gh` esté disponible y haya autorización) |
| 3 | Base `main` = padre del commit docs (igual que `origin/main` hoy) |
| 4 | Diff del PR = solo `CONTRIBUTING.md` |

**Direct push** `git push origin main`: técnicamente el tip incluye solo el commit docs; WIP no viaja. **No recomendado** hasta verificar branch protection (hoy **UNVERIFIED**).

---

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| Protección de `main` exige PR | Usar flujo PR; no forzar push |
| Push accidental con WIP staged | No stagear nada; push solo tip limpio |
| Remoto avanza antes de publicar | Re-chequear `ls-remote` / fetch en la fase de publicación |

---

## Parada

Nada publicado. Esperar autorización explícita de **push** o **PR** por repo (o lote).
