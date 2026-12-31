# F6-B.2 — CONTRIBUTING Dakinis Core

**Fecha:** 2026-12-11  
**Autorización:** crear exclusivamente `platform/core/CONTRIBUTING.md`  
**Rama:** `main` · **HEAD:** `8cddaf0552ca8311b90dac19139c0ce4c80781e5` (sin cambio)  
**Commits / push:** ninguno  

---

## 1. Git — antes

**Porcelain:**

```
 M api/package.json
 M api/src/api/tenant-users.js
 M api/src/lib/audit-log.js
 M api/test/audit-log.test.js
 M package.json
 M web/package.json
 M web/src/components/RestaurantComandasPanels.jsx
 M web/src/components/restaurantComandasReducer.js
 M web/src/hooks/useRestaurantComandasSection.js
 M web/src/locales/en.js
 M web/src/locales/es.js
```

**Diffstat funcional:** `11 files changed, 150 insertions(+), 24 deletions(-)`.  
`CONTRIBUTING.md` no existía.

**SHA-256 (11 archivos, prefijo):**

| Archivo | SHA-256 (inicio) |
|---------|------------------|
| `api/package.json` | `58CAB656…` |
| `api/src/api/tenant-users.js` | `70A6CF1C…` |
| `api/src/lib/audit-log.js` | `B18B351C…` |
| `api/test/audit-log.test.js` | `D5E8148F…` |
| `package.json` | `49BB2ABB…` |
| `web/package.json` | `2E305B01…` |
| `web/src/components/RestaurantComandasPanels.jsx` | `30DC47BB…` |
| `web/src/components/restaurantComandasReducer.js` | `52F1CC2C…` |
| `web/src/hooks/useRestaurantComandasSection.js` | `68718EE1…` |
| `web/src/locales/en.js` | `B68C766F…` |
| `web/src/locales/es.js` | `70A9AA5F…` |

---

## 2. Contenido creado

**Path:** `platform/core/CONTRIBUTING.md`

Incluye: One vs Core · SoT STATUS + `core-api.json` · API/Web según README (`web/`, `api/`, `shared/`, comandos README) · audit como convención sin WIP VERIFIED · hospitality comandas WIP UNVERIFIED · ADR-018 Proposed · sin secretos/`.env`.

**No tocados:** README, package.json(s), `api/src/**`, `api/test/**`, `web/src/**`, contratos, evidence, ROADMAP.

---

## 3. Git — después

```
 M … (mismos 11)
?? CONTRIBUTING.md
```

| Check | Resultado |
|-------|-----------|
| HEAD / branch | `main` · `8cddaf05…` sin cambio |
| Diffstat WIP | **PASS** — 150+/24− idéntico |
| Hashes 11/11 | **PASS** |
| Único nuevo | **PASS** — `?? CONTRIBUTING.md` |
| Commits / push | ninguno |

---

## 4. Enlaces relativos

| Enlace | Resultado |
|--------|-----------|
| `../../docs/STATUS.md` | OK |
| `../../docs/contracts/core-api.json` | OK |
| `../../docs/SYSTEMS.md` | OK |
| `../../docs/CONTRIBUTING.md` | OK |
| `./README.md` | OK |
| `../../docs/adr/ADR-018-execution-context.md` | OK |

Rotos: **0**

---

## 5. Secretos y afirmaciones

| Check | Resultado |
|-------|-----------|
| Secretos / credenciales / valores `.env` | **PASS** — ninguno |
| Audit / hospitality como VERIFIED o DEPLOYED | **PASS** — explícitamente no |
| ADR-018 | **Proposed** |
| WIP | **UNVERIFIED** |

---

## 6. Incidencias

Ninguna. Warning CRLF de Git en `audit-log.js` preexistente (sin alterar el archivo).

---

## 7. Parada

F6-B.2 **cerrado**. No se inicia otro repositorio sin autorización individual.
