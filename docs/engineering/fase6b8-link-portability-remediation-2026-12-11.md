# F6-B.8 — Remediación NOW de enlaces cross-repository

**Fecha:** 2026-12-11  
**Autorización:** corregir exclusivamente enlaces en los cinco `platform/*/CONTRIBUTING.md`  
**Plan:** [`fase6b7-link-portability-remediation-plan-2026-12-11.md`](./fase6b7-link-portability-remediation-plan-2026-12-11.md)  
**Commits / push / F6-C / publicación orch:** ninguno  

### Clasificación de enlaces (post-remediación)

| Clase | Significado |
|-------|-------------|
| `REMOTE_VALID` | URL `blob/main/…` verificada con `git cat-file -e origin/main:<path>` |
| `LOCAL_ONLY_REFERENCE` | `./README.md` (relativo al repo de servicio) |
| `PUBLICATION_PENDING` | Path orch citado en texto; **sin** URL externa (aún no en `main`) |
| `NOT_APPLICABLE` | N/A |

---

## 1. Git — antes (resumen)

| Repo | Branch | HEAD | CONTRIBUTING SHA-256 (antes) |
|------|--------|------|------------------------------|
| auth | `main` | `3036b107…` | `4A61602C…A2BC` |
| core | `main` | `8cddaf05…` | `E6FE53C4…D584` |
| billing | `main` | `232cccae…` | `AE823287…E69B` |
| internal | `main` | `b4297eca…` | `46DCF780…AFAE` |
| hub | `main` | `098dad18…` | `A9E55A6B…09B2` |

Porcelain previo: WIP funcional intacto + `?? CONTRIBUTING.md` en cada repo (billing también `?? scripts/`; hub también System Health `??`).

---

## 2. Cambios aplicados (mínimos)

Patrón URL: `https://github.com/dakinissystems/dakinis-systems/blob/main/<ruta>`

| Destino | Acción |
|---------|--------|
| `docs/STATUS.md` | → `REMOTE_VALID` URL |
| `docs/SYSTEMS.md` | → `REMOTE_VALID` URL (donde existía) |
| Contrato JSON del servicio | → `REMOTE_VALID` URL |
| `./README.md` | **sin cambio** → `LOCAL_ONLY_REFERENCE` |
| `docs/CONTRIBUTING.md` orch | sin URL → `PUBLICATION_PENDING` (texto) |
| `docs/ROADMAP.md` | sin URL → `PUBLICATION_PENDING`; contenido DEFERRED vía STATUS |
| ADR-018 | sin URL → `PUBLICATION_PENDING` + Proposed; STATUS como apoyo |
| Notas B6 / System Health engineering | sin URL → `PUBLICATION_PENDING`; política vía STATUS |

**No tocados:** README servicios, Engineering Hub docs, código, contratos, evidence, TEMP, P2.

---

## 3. Matriz por documento

### auth

| Referencia | Clase |
|------------|-------|
| STATUS / SYSTEMS / `contracts/auth.json` | `REMOTE_VALID` |
| `./README.md` | `LOCAL_ONLY_REFERENCE` |
| orch `docs/CONTRIBUTING.md` | `PUBLICATION_PENDING` |
| ADR-018 path | `PUBLICATION_PENDING` (+ STATUS `REMOTE_VALID`) |

### core

| Referencia | Clase |
|------------|-------|
| STATUS / SYSTEMS / `contracts/core-api.json` | `REMOTE_VALID` |
| `./README.md` | `LOCAL_ONLY_REFERENCE` |
| orch CONTRIBUTING · ADR-018 | `PUBLICATION_PENDING` |
| `docs/evidence/` (mención) | `PUBLICATION_PENDING` / path textual |

### billing

| Referencia | Clase |
|------------|-------|
| STATUS · `contracts/billing.json` | `REMOTE_VALID` |
| `./README.md` | `LOCAL_ONLY_REFERENCE` |
| ROADMAP · billing-b6 note · orch CONTRIBUTING | `PUBLICATION_PENDING` |
| B6 política | **DEFERRED** (vía STATUS) |

### internal

| Referencia | Clase |
|------------|-------|
| STATUS / SYSTEMS / `contracts/internal-api.json` | `REMOTE_VALID` |
| `./README.md` | `LOCAL_ONLY_REFERENCE` |
| orch CONTRIBUTING · Health note · ROADMAP | `PUBLICATION_PENDING` |
| System Health | **DEFERRED/LATER** (vía STATUS) |

### hub

| Referencia | Clase |
|------------|-------|
| STATUS / SYSTEMS / `contracts/hub.json` | `REMOTE_VALID` |
| `./README.md` | `LOCAL_ONLY_REFERENCE` |
| orch CONTRIBUTING · Health note · ROADMAP | `PUBLICATION_PENDING` |
| System Health | **DEFERRED/LATER** |

---

## 4. Git — después

| Repo | HEAD | README dirty | Solo doc nuevo/cambiado en alcance | CONTRIBUTING SHA-256 (después) |
|------|------|--------------|-------------------------------------|--------------------------------|
| auth | `3036b107…` (igual) | no | `?? CONTRIBUTING.md` | `88E3AE00…A3DC` |
| core | `8cddaf05…` | no | `?? CONTRIBUTING.md` | `95C55EB2…6AC5` |
| billing | `232cccae…` | no | `?? CONTRIBUTING.md` (+ scripts WIP previo) | `4F041ECA…7BDE` |
| internal | `b4297eca…` | no | `?? CONTRIBUTING.md` | `ADDCF85A…96CA` |
| hub | `098dad18…` | no | `?? CONTRIBUTING.md` (+ SH WIP previo) | `4A80C807…09B2` |

WIP funcional: porcelain de código **sin cambios de lista** respecto al alcance F6-B.8.  
`../../docs/` residuales: **0**.  
URLs absolutas × `origin/main`: **todas True**.  
Commits / push: **0**.

---

## 5. Políticas (sin cambio semántico)

| Política | Resultado |
|----------|-----------|
| B6 DEFERRED | **PASS** (billing) |
| System Health DEFERRED/LATER | **PASS** (hub, internal) |
| ADR-018 Proposed ≠ Accepted | **PASS** (auth, core) |
| Sin URLs 404 a docs no publicados | **PASS** |

---

## 6. Parada

F6-B.8 **cerrado**. No F6-C. No publicación de documentos orch.
