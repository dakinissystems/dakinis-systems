# Legal sync audit — 2026-12-16

**Scope:** Platform `*-base` / `*-base.en.md` in `dakinis-systems/docs/legal/` vs product legal trees.  
**Debt:** [TECH-DEBT.md](../TECH-DEBT.md) **L5** — Sync legal-base ↔ copias producto (TEMP catálogo §0.3).  
**Constraint:** Audit only — no legal body edits.

**Repos:** SA = `dakinis-streamautomator`, AC = `akoenet-client`, AN = `AkoNet`, Chat = `dakinis-chat`.  
**Status:** **ACTIVE** = current publish/source tree · **HISTORICAL** = legacy/diverged tree (do not treat as SoT).

---

## Summary table

| Topic | Base (ES / EN bytes · H1) | SA | AC | AN | Chat | Verdict |
|-------|---------------------------|----|----|----|------|---------|
| Privacy | 2923 / 2776 · corporativo | ✅ 2017 / 2931 · StreamAutomator | ✅ 4212 / 3576 · AkoeNet | ✅ 5134 / 4741 · AkoeNet (older) | HTML only (no `docs/legal`) | **Fork** (product SoT); align facts from `company.json` |
| Terms | 493 / 461 · corporativo | ✅ 2513 / 2243 · ToS producto (+ stub `TERMS_OF_SERVICE.md` 282) | ✅ 2450 / 2218 | ✅ 4262 / 4026 | HTML only | **Fork**; base ≠ product ToS |
| Cookies | 834 / 757 · corporativo | ✅ 641 / 1687 | ✅ 1958 / 1658 | ✅ 3749 / 3031 | `storage*.html` | **Fork**; SA ES lagging EN |
| Legal notice | 1200 / 1056 · aviso LSSI | ~via PROTECCION | PROTECCION ≠ same | PROTECCION (large) | `legal-notice*.html` | Base = corporate; product **PROTECCION** = IP notice **fork** |
| Copyright complaints | 908 / 803 | stub `COPYRIGHT_NOTICE` 227 | — | — | — | Base ACTIVE; SA stub **HISTORICAL**/thin |
| Transparency DSA | 809 / 749 · AkoeNet | — | ✅ 827 / 725 (**near-identical**) | — | — | **Link or sync base → AC** |
| Security | 1486 / 1386 · ecosistema | — | ✅ 1102 / 983 · AkoeNet fork | — | — | Prefer **base → AC** + product deltas |
| Privacy requests | 1195 / 1134 | — | — | — | HTML only | Base + Chat HTML; no SA/AC/AN md |
| Refund / SLA / Retention / AI / WhatsApp Meta | base only | — | — | — | — | Platform-only; **link** from products if needed |
| Tenant access | `TENANT-ACCESS-*` (not `*-base`) | — | — | — | — | Platform ACTIVE |
| Child safety | **no base** | ✅ 1371 / 1137 | ✅ 1339 / 1104 | ✅ 1177 / 985 | — | Product-owned; consider base template |
| Account deletion | **no base** | ✅ | ✅ | ✅ | — | Product-owned |
| Content moderation | **no base** | ✅ | ✅ | ✅ | — | Product-owned (DSA) |
| Protection checklist/summary | — | ✅ SA-only | — | — | — | SA internal ACTIVE |
| AkoeNet↔SA contract | — | ✅ `AKOENET_CONTRACT.md` | — | — | — | Integration ACTIVE |
| RGPD Art.30 / DPIA templates | — | — | — | ✅ plantillas | — | Internal; AN |

---

## Recommended sync direction

| Direction | Topics |
|-----------|--------|
| **Link / sync base → product** | Transparency DSA (AC); Security (AC thin fork of ecosystem base); corporate facts (`company.json`) into product privacy/terms headers |
| **Keep product fork** (service name, URLs, data categories) | Privacy, Terms, Cookies, PROTECCION_LEGAL, Child safety, Account deletion, Moderation |
| **Base only — no product copy required** | Refund, SLA, Retention, AI automation, WhatsApp/Meta terms, Privacy-requests (except Chat HTML), Tenant access |
| **Do not sync AN → AC blindly** | AN copies are larger, older dates, placeholders → treat **AN `docs/legal` as HISTORICAL** vs **AC ACTIVE** unless proven published |

**Chat:** No `docs/legal/`. Public HTML under `apps/web/public/legal/` (privacy, terms, legal-notice, privacy-requests, storage). Treat as ACTIVE publish surface; reconcile with base separately from SA/AC markdown forks.

---

## HISTORICAL vs ACTIVE

| Location | Mark | Notes |
|----------|------|-------|
| `dakinis-systems/docs/legal/*-base*` + `company.json` | **ACTIVE** SoT for corporate / shared | README: products sync or link |
| `dakinis-streamautomator/docs/legal/` | **ACTIVE** product | Public privacy URL cited; product ToS |
| `akoenet-client/docs/legal/` | **ACTIVE** product | DSA matches base; dates ~2026-05 |
| `AkoNet/docs/legal/` | **HISTORICAL / legacy tree** | Older privacy (2026-03), placeholders; supersize vs AC |
| SA `TERMS_OF_SERVICE.md`, thin `COPYRIGHT_NOTICE` / `LEGAL_PROTECTION` | **HISTORICAL stubs** | Prefer full `TERMINOS_*` / base copyright |
| `dakinis-chat` `docs/` | No legal pack | Engineering docs only |
| `dakinis-chat` `public/legal/*.html` | **ACTIVE** ship surface | Not markdown mirrors |

---

## Top findings (for L5)

1. **Dual AkoeNet trees:** AC vs AN privacy/terms/cookies diverge in size and date; pick **AC as ACTIVE**, freeze AN as HISTORICAL until one SoT.
2. **DSA is the only near-byte match** — safest immediate **link/sync base → AC**.
3. **Corporate base ≠ product ToS/privacy** — base is sitio corporativo (~0.5–3 KB); product docs are service policies — do not overwrite.
4. **Gaps both ways:** Child safety / deletion / moderation lack `*-base`; refund/SLA/retention/WhatsApp lack product copies.
5. **Chat is HTML-only** outside `docs/legal/` — L5 scope must include that publish path or remain incomplete.

---

## Next actions (engineering, not legal rewrite)

1. Document SoT matrix in legal README (base vs product-owned topics).  
2. Replace AC DSA (+ optionally security) with link or generated copy from base.  
3. Mark AN legal HISTORICAL in AN README; stop dual edits.  
4. Inventory Chat HTML vs `*-base` in a follow-up pass.  
5. Close or split **L5** once SoT + sync script/checklist exist.
