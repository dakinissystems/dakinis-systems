# F6-B.3 — CONTRIBUTING Dakinis Billing

**Fecha:** 2026-12-11  
**Autorización:** crear exclusivamente `platform/billing/CONTRIBUTING.md`  
**Rama:** `main` · **HEAD:** `232cccae0d57498ddf0ccc62fc3f25606e20f6d7` (sin cambio)  
**Commits / push:** ninguno  

---

## 1. Git — antes

**Porcelain:**

```
 M src/repository.js
 M src/routes.js
?? scripts/
```

**Diffstat:** `2 files changed, 91 insertions(+), 1 deletion(-)`.

**Untracked:** `scripts/list-discrepancies.mjs`  
**CONTRIBUTING.md:** no existía.

**SHA-256:**

| Archivo | SHA-256 |
|---------|---------|
| `src/repository.js` | `6B8879C951BFD867081344EB01FC503C9F20CD0B30FC09D718A579858B1975A7` |
| `src/routes.js` | `3E64E8802BF744DDECCA1F89F072AFF838E67A55FE6E5877EED00EE130B4C303` |
| `scripts/list-discrepancies.mjs` | `85EC5F2BA68BBBF535508B99BD5ACDC78D1F6AD27C3ED7063925D9A0AD1379C1` |

---

## 2. Contenido creado

**Path:** `platform/billing/CONTRIBUTING.md`

Incluye: responsabilidad planes/suscripciones/webhooks · SoT STATUS + ROADMAP + `billing.json` + nota B6 · local solo vía README · **B6 DEFERRED** (Stripe Live comercial no disponible) · BILL-RECON WIP UNVERIFIED sin sync Dashboard · **advertencia** sobre wording «Stripe Live» del README sin modificarlo · seguridad sin claves Stripe/`.env`.

**No tocados:** README.md, `src/repository.js`, `src/routes.js`, `scripts/**`, package.json, tests, contratos, ROADMAP local.

---

## 3. Git — después

```
 M src/repository.js
 M src/routes.js
?? CONTRIBUTING.md
?? scripts/
```

| Check | Resultado |
|-------|-----------|
| Branch / HEAD | `main` · `232cccae…` sin cambio |
| Diffstat WIP | **PASS** — 91+/1− idéntico |
| Hashes `repository.js` + `routes.js` | **PASS** |
| Hash `scripts/list-discrepancies.mjs` | **PASS** |
| Único archivo **nuevo** documentado | **PASS** — `?? CONTRIBUTING.md` (`scripts/` ya era untracked) |
| Commits / push | ninguno |

---

## 4. Enlaces relativos

| Enlace | Resultado |
|--------|-----------|
| `../../docs/STATUS.md` | OK |
| `../../docs/ROADMAP.md` | OK |
| `../../docs/contracts/billing.json` | OK |
| `../../docs/engineering/billing-b6-deferred-2026-12-11.md` | OK |
| `../../docs/CONTRIBUTING.md` | OK |
| `./README.md` | OK |

Rotos: **0**

---

## 5. Secretos y afirmaciones

| Check | Resultado |
|-------|-----------|
| Claves Stripe / webhook / `.env` values | **PASS** — ninguno |
| B6 / Stripe Live comercial como disponible o VERIFIED | **PASS** — DEFERRED + advertencia README |
| BILL-RECON como reconciliación operativa VERIFIED | **PASS** — UNVERIFIED |

---

## 6. Incidencias

Ninguna. README con bullet Deploy «Stripe Live» **intacta** (fuera de alcance); mitigada solo por advertencia en CONTRIBUTING.

---

## 7. Parada

F6-B.3 **cerrado**. No se inicia otro repositorio sin autorización individual.
