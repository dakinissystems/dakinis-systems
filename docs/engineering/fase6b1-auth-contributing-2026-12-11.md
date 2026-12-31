# F6-B.1 — CONTRIBUTING Dakinis Auth

**Fecha:** 2026-12-11  
**Autorización:** crear exclusivamente `platform/auth/CONTRIBUTING.md`  
**Rama auth:** `main` (sin cambio)  
**Commits / push:** ninguno  

---

## 1. Git — antes

```
 M package.json
 M src/controllers/erase.controller.js
 M src/controllers/export.controller.js
 M src/services/erase.service.js
```

Diffstat WIP: `4 files changed, 28 insertions(+), 6 deletions(-)`.  
`CONTRIBUTING.md` no existía.

SHA-256 WIP (antes):

| Archivo | SHA-256 |
|---------|---------|
| `package.json` | `230360FD…1392FEC` |
| `src/controllers/erase.controller.js` | `E6FD2565…C38DEBB` |
| `src/controllers/export.controller.js` | `D039E867…E086CF5` |
| `src/services/erase.service.js` | `EBB02C2C…82C471B4` |

---

## 2. Cambio aplicado

| Acción | Path |
|--------|------|
| **Creado** | `platform/auth/CONTRIBUTING.md` |

Contenido cubre: responsabilidad IdP · SoT STATUS + `auth.json` · local vía README / `.env` sin secretos · WIP erase/export/audit = UNVERIFIED · ADR-018 Proposed · seguridad.

**No tocados:** README, `package.json`, erase/export controllers, `erase.service.js`, tests, contratos, config, ROADMAP.

---

## 3. Git — después

```
 M package.json
 M src/controllers/erase.controller.js
 M src/controllers/export.controller.js
 M src/services/erase.service.js
?? CONTRIBUTING.md
```

| Check | Resultado |
|-------|-----------|
| Diffstat WIP idéntico (28+/6−) | **PASS** |
| SHA-256 de los 4 `M` sin cambio | **PASS** |
| Único archivo nuevo en porcelain auth | **PASS** (`?? CONTRIBUTING.md`) |
| Branch | `main` |
| Commits / push | ninguno |

---

## 4. Validación de enlaces (relativos)

| Enlace | Resultado |
|--------|-----------|
| `../../docs/STATUS.md` | OK |
| `../../docs/contracts/auth.json` | OK |
| `../../docs/SYSTEMS.md` | OK |
| `../../docs/CONTRIBUTING.md` | OK |
| `./README.md` | OK |
| `../../docs/adr/ADR-018-execution-context.md` | OK |

Rotos: **0**

---

## 5. Secretos y afirmaciones

| Check | Resultado |
|-------|-----------|
| Secretos / tokens / valores `.env` | **PASS** — ninguno |
| WIP declarado VERIFIED / DEPLOYED / ACCEPTED | **PASS** — explícitamente **No** |
| ADR-018 | **Proposed** (no Accepted) |
| WIP | **UNVERIFIED** hasta evidencia |

---

## 6. Parada

F6-B.1 **cerrado**. No se inicia otro repositorio sin autorización individual.
