# FASE 6-B.0 — Elegibilidad documental (repos de plataforma)

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **único archivo escrito:** este informe  
**Alcance:** `platform/auth` · `hub` · `core` · `billing` · `internal`  
**No aplicado:** CONTRIBUTING, commits, push, cambio de rama, reset/checkout/restore/clean/stash  

### Políticas canónicas (Engineering Hub) — vigentes

| Política | Estado | Fuente |
|----------|--------|--------|
| System Health (Hub) | **DEFERRED / LATER** | STATUS · ROADMAP · `hub-system-health-deferred-2026-12-11.md` |
| Billing B6 (Stripe Live comercial) | **DEFERRED** | STATUS · ROADMAP · `billing-b6-deferred-2026-12-11.md` |
| ADR-018 | **Proposed** ≠ Accepted | `docs/adr/ADR-018-execution-context.md` |

### Veredicto ejecutivo

**Ningún repo es `SAFE_TO_DOCUMENT`** (todos tienen WIP funcional).  
**Ninguno está `BLOCKED_BY_EXISTING_DOC_CHANGES`** (README limpio; CONTRIBUTING ausente).  
Documentación **posible solo como archivo nuevo** (`CONTRIBUTING.md`) sin tocar el WIP — salvo Hub, que requiere **decisión humana** por el WIP de System Health.

**No se aplica ninguna modificación. Se detiene para aprobación individual por repositorio.**

---

## Resumen de clasificación

| Repo | Clasificación | Motivo breve |
|------|---------------|--------------|
| **auth** | `SAFE_WITH_ADDITIVE_ONLY_CHANGES` | WIP erase/export/audit + scripts test; README limpio; CONTRIBUTING inexistente |
| **hub** | `NEEDS_HUMAN_DECISION` | WIP System Health (UI+BFF+ruta) + ephemeral UX; choca con política DEFERRED |
| **core** | `SAFE_WITH_ADDITIVE_ONLY_CHANGES` | WIP audit + hospitality UI; docs locales ausentes salvo README limpio |
| **billing** | `SAFE_WITH_ADDITIVE_ONLY_CHANGES` | WIP BILL-RECON (discrepancies); README limpio pero con frase Deploy “Stripe Live” ambigua |
| **internal** | `SAFE_WITH_ADDITIVE_ONLY_CHANGES` | WIP `platform-health` / metrics (OPS-HEALTH-1); acoplado a Hub health |

---

## Documentación canónica equivalente (Engineering Hub)

Disponible para los cinco (no duplicar tablas largas en repos):

| Materia | Path orch |
|---------|-----------|
| Estado | `docs/STATUS.md` |
| Roadmap / DEFERRED | `docs/ROADMAP.md` |
| Contribución docs | `docs/CONTRIBUTING.md` |
| Mapa | `docs/SYSTEMS.md` |
| Contratos | `docs/contracts/{auth,hub,core-api,billing,internal-api}.json` |
| System Health política | `docs/engineering/hub-system-health-deferred-2026-12-11.md` |
| B6 política | `docs/engineering/billing-b6-deferred-2026-12-11.md` |

---

## 1. platform/auth (`dakinis-auth`)

### Git

| Campo | Valor |
|-------|-------|
| Branch | `main` · tracking `origin/main` · HEAD = upstream |
| HEAD | `3036b107928af18c6a7d3f742990aa6d1f57d137` |
| Staged | vacío |
| Porcelain | 4 × ` M` |

### Archivos dirty

| Archivo | Clase | Notas |
|---------|-------|-------|
| `package.json` | configuración | scripts `test` / `test:integration` / `test:security` |
| `src/controllers/erase.controller.js` | funcional | `requestId` en erase |
| `src/controllers/export.controller.js` | funcional | metadata audit export (ADR-018 fields) |
| `src/services/erase.service.js` | funcional | audit metadata erase |

Untracked / ignored relevantes: ninguno observado en porcelain.

### Docs locales

| Artefacto | Existe | Dirty |
|-----------|--------|-------|
| README.md | Sí | **No** |
| CONTRIBUTING.md | **No** | — |

### Conflictos con docs nuevos

- Crear `CONTRIBUTING.md` **no** colisiona con paths dirty.
- Editar README o código = **fuera** de elegibilidad segura.

### CONTRIBUTING mínimo (si se aprueba)

1. Rol: IdP compartido · prod URL.  
2. SoT estado → orch STATUS · contrato → `docs/contracts/auth.json`.  
3. Local: `.env` / `npm run dev` · no secretos.  
4. WIP local (erase/export audit) = **no documentar como VERIFIED** hasta merge/evidencia.  
5. ADR-018: Proposed; campos audit ≠ Accepted.

### Clasificación

**`SAFE_WITH_ADDITIVE_ONLY_CHANGES`**

| Pueden crearse / tocarse | Deben permanecer intactos |
|--------------------------|---------------------------|
| Solo **nuevo** `CONTRIBUTING.md` (y opcionalmente `roadmap/` nuevo vacío-no: no crear vacíos) | Todos los `M` listados · README.md |

---

## 2. platform/hub (`dakinis-hub`) — revisión especial System Health

### Git

| Campo | Valor |
|-------|-------|
| Branch | `main` · `origin/main` · HEAD = upstream |
| HEAD | `098dad18abff3df1d4f269941a6d14db3a1dfae4` |
| Staged | vacío |
| Porcelain | 6 × ` M` · 3 × `??` |

### Archivos dirty

| Archivo | Clase | Notas |
|---------|-------|-------|
| `server.js` | **funcional** | `GET /api/hub/system-health` → proxy Internal `/platform/health` (OPS-HEALTH-1) |
| `src/App.jsx` | **funcional** | ruta lazy `system-health` |
| `src/pages/admin/AdminLayout.jsx` | **funcional** | nav “System Health” |
| `src/config/session-storage.js` | funcional | clear ephemeral UI (HUB-401-UX) |
| `src/context/SessionContext.jsx` | funcional | llama clear ephemeral |
| `src/pages/DashboardPage.jsx` | funcional | reset estado dashboard en error/sesión |
| `?? src/pages/admin/AdminSystemHealthPage.jsx` | **funcional WIP** | página admin System Health |
| `?? src/services/system-health-api.js` | **funcional WIP** | `fetch /api/hub/system-health` |
| `?? test/hub-ephemeral-clear.test.js` | tests | ephemeral clear |

### Declaración obligatoria — System Health

> La presencia de `AdminSystemHealthPage.jsx`, `system-health-api.js`, la ruta en `App.jsx`/`AdminLayout.jsx` y el endpoint BFF en `server.js` en el **working tree local**:
>
> 1. **No cambia** la política canónica **System Health = DEFERRED / LATER**.  
> 2. **No demuestra** que System Health esté **DEPLOYED**, **VERIFIED**, **ACCEPTED** ni publicado en producción.  
> 3. Es WIP **IMPLEMENTED** solo a nivel de árbol local (parcial; **UNVERIFIED** en prod).  
> 4. No debe moverse, eliminarse ni “completarse” en esta fase documental.  
> 5. Cualquier CONTRIBUTING/README futuro debe remitir a orch STATUS/ROADMAP y a `hub-system-health-deferred-2026-12-11.md`, y etiquetar este WIP como no-canónico.

### Docs locales

README existe y **no** está dirty · CONTRIBUTING ausente.

### Conflictos

- Documentar System Health como feature del Hub = **contradicción política**.  
- Incluso un CONTRIBUTING “seguro” puede malinterpretarse si no lleva bloque DEFERRED explícito.  
- El WIP mezcla System Health con HUB-401-UX (ephemeral) — distinto propósito; no fusionar en narrativa.

### CONTRIBUTING mínimo (solo si humano aprueba Hub)

1. Rol Mi día / entrada ecosistema · no es Internal API.  
2. SoT → STATUS · contrato `hub.json`.  
3. **System Health: DEFERRED** — WIP local no cuenta como shipped.  
4. No listar `/admin/system-health` como capacidad de producto.  
5. Enlace engineering deferred note.

### Clasificación

**`NEEDS_HUMAN_DECISION`**

| Si se aprueba solo aditivo | Intactos obligatorios |
|----------------------------|----------------------|
| Únicamente `CONTRIBUTING.md` nuevo con bloque DEFERRED | Todos los `M` y `??` de System Health + ephemeral · README |

**No** clasificar como SAFE_TO_DOCUMENT ni afirmar System Health deployado.

---

## 3. platform/core (`dakinis-core`)

### Git

| Campo | Valor |
|-------|-------|
| Branch | `main` · HEAD = `origin/main` |
| HEAD | `8cddaf0552ca8311b90dac19139c0ce4c80781e5` |
| Staged | vacío |
| Porcelain | 11 × ` M` |

### Archivos dirty

| Archivo | Clase |
|---------|-------|
| `api/package.json`, `package.json`, `web/package.json` | configuración |
| `api/src/api/tenant-users.js` | funcional |
| `api/src/lib/audit-log.js` | funcional (audit fmt) |
| `api/test/audit-log.test.js` | tests |
| `web/src/components/RestaurantComandasPanels.jsx` | funcional UI |
| `web/src/components/restaurantComandasReducer.js` | funcional |
| `web/src/hooks/useRestaurantComandasSection.js` | funcional |
| `web/src/locales/en.js`, `es.js` | funcional i18n |

### Docs locales

README limpio (One vs orch). Arquitectura de dominio vive en orch `docs/architecture/`. CONTRIBUTING ausente.

### CONTRIBUTING mínimo (si se aprueba)

1. One = comercial · Core = repo.  
2. SoT STATUS · contrato `core-api.json` · ADR-018 Proposed.  
3. Local web/api · no secretos.  
4. No afirmar VERIFIED sobre WIP comandas/audit local.

### Clasificación

**`SAFE_WITH_ADDITIVE_ONLY_CHANGES`**

| Crear | Intactos |
|-------|----------|
| `CONTRIBUTING.md` nuevo | Los 11 `M` · README.md |

---

## 4. platform/billing (`dakinis-billing`) — revisión especial B6

### Git

| Campo | Valor |
|-------|-------|
| Branch | `main` · HEAD = `origin/main` |
| HEAD | `232cccae0d57498ddf0ccc62fc3f25606e20f6d7` |
| Staged | vacío |
| Porcelain | 2 × ` M` · `?? scripts/` |

### Archivos dirty

| Archivo | Clase | Notas |
|---------|-------|-------|
| `src/repository.js` | funcional | `listBillingDiscrepancies` BILL-RECON; comentario «Live aparcado» |
| `src/routes.js` | funcional | `GET /v1/admin/discrepancies` |
| `?? scripts/list-discrepancies.mjs` | scripts / tooling | untracked |

### Docs locales — B6

| Check | Resultado |
|-------|-----------|
| README madurez «Cobro E2E producción validado | ⬜» | **Alineado** con no-Live comercial |
| README «ciclo de cobro E2E live pendiente» + link STATUS | **OK** |
| README Deploy paso 4: «Webhook Stripe Live → …» | **Ambiguo** — parece instrucción ops de endpoint Live, **no** afirma B6 cerrado, pero puede leerse como Live disponible |
| Orch STATUS / ROADMAP / billing-b6 note | **B6 DEFERRED** canónico |
| Código WIP | `liveParked: true` · sin sync Stripe Dashboard |

**Confirmación:** la documentación **canónica** mantiene B6 DEFERRED y **no** presenta Stripe Live como funcionalidad comercial disponible.  
El README del repo es mayormente correcto; el bullet Deploy «Stripe Live» es **riesgo de wording** (no evidencia de B6 Accepted). Cualquier edit de README exigiría aprobación explícita y reforzar «B6 DEFERRED».

### CONTRIBUTING mínimo (si se aprueba)

1. Rol planes/webhooks · gateway `/billing/`.  
2. **B6 = DEFERRED** · enlace `billing-b6-deferred` + STATUS.  
3. BILL-RECON / discrepancies = WIP local / test — **no** Live comercial.  
4. Contrato `billing.json`.  
5. No documentar Stripe Live checkout como listo.

### Clasificación

**`SAFE_WITH_ADDITIVE_ONLY_CHANGES`**

| Crear | Intactos |
|-------|----------|
| `CONTRIBUTING.md` nuevo (con B6 DEFERRED) | `src/repository.js`, `src/routes.js`, `scripts/*`, README.md (salvo autorización futura de wording) |

---

## 5. platform/internal (`dakinis-internal-api`)

### Git

| Campo | Valor |
|-------|-------|
| Branch | `main` · HEAD = `origin/main` |
| HEAD | `b4297ecaa5499e11927834411fca3b86b886e176` |
| Staged | vacío |
| Porcelain | 2 × ` M` |

### Archivos dirty

| Archivo | Clase | Notas |
|---------|-------|-------|
| `src/services/platform-health.js` | funcional | campos OPS-HEALTH-1 (commitShort, redis, restore note, opsLinks) |
| `src/services/platform-metrics.js` | funcional | propagación build/redis/database/webhook en probes |

### Relación con System Health

Hub BFF proxya Internal `/platform/health`. Este WIP **alimenta** el panel System Health local del Hub.  
**No** implica System Health producto ACCEPTED/DEPLOYED. Política DEFERRED intacta.

### Docs locales

README limpio · CONTRIBUTING ausente · contrato orch `internal-api.json`.

### CONTRIBUTING mínimo (si se aprueba)

1. S2S only · no browser.  
2. SoT STATUS · contrato.  
3. `/platform/health` = ops/probe interno; **≠** System Health producto Hub (DEFERRED).  
4. No documentar OPS-HEALTH-1 como dashboard publicado.

### Clasificación

**`SAFE_WITH_ADDITIVE_ONLY_CHANGES`**

| Crear | Intactos |
|-------|----------|
| `CONTRIBUTING.md` nuevo | `platform-health.js`, `platform-metrics.js`, README.md |

---

## Matriz: qué tocar vs qué no (futuro F6-B, si se aprueba)

| Repo | Autorizable sin WIP | Prohibido sin decisión extra |
|------|---------------------|------------------------------|
| auth | `CONTRIBUTING.md` (create) | cualquier `src/**`, `package.json`, README |
| hub | solo tras **decisión humana**; si sí → `CONTRIBUTING.md` create con DEFERRED | System Health files `??`/`M`, ephemeral WIP, README |
| core | `CONTRIBUTING.md` (create) | api/web dirty, package.jsons, README |
| billing | `CONTRIBUTING.md` (create) + B6 DEFERRED | repository/routes/scripts, README (Live wording) |
| internal | `CONTRIBUTING.md` (create) + Health ≠ producto | platform-health/metrics, README |

---

## Condiciones recomendadas para aprobación individual

1. Aprobar **un repo por mensaje** (no lote ciego).  
2. Solo creación de `CONTRIBUTING.md` (aditivo).  
3. **Hub:** exigir texto explícito System Health DEFERRED + WIP local UNVERIFIED.  
4. **Billing:** exigir B6 DEFERRED; no editar README salvo segundo OK.  
5. **Internal:** no describir `/platform/health` como System Health de producto.  
6. Sin commits/push hasta F6-C autorizado.  
7. No tocar ADR-018, contratos JSON, evidence, TEMP, P2.

---

## Validaciones ejecutadas (6-B.0)

| ID | Check | Resultado |
|----|-------|-----------|
| V1 | Branch/HEAD/upstream/porcelain ×5 | PASS |
| V2 | Clasificación funcional/docs/config/tests | PASS |
| V3 | README dirty? | PASS — ninguno |
| V4 | CONTRIBUTING existe? | PASS — ninguno |
| V5 | Hub System Health WIP inventariado | PASS — no modificado |
| V6 | Política Health DEFERRED vs WIP | PASS — WIP ≠ política |
| V7 | B6 canónico DEFERRED; README billing ambiguo menor | PASS + warning wording |
| V8 | Contratos orch presentes | PASS |
| V9 | Código/docs de producto alterados esta fase | PASS — solo este informe |

---

## Parada

**F6-B no autorizado a ejecutar.**  
Esperar aprobación **individual** por repositorio con clasificación aceptada o denegada.
