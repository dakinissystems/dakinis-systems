# Document normalization — FASE 1 (diagnóstico) + FASE 2 (propuesta)

**Date:** 2026-12-11  
**Branch (orchestration):** `docs/focus-one-pilot` — **no checkout / no commits / no TEMP deletion**  
**Inventory (FASE 0):** [`doc-normalization-inventory-2026-12-11.md`](./doc-normalization-inventory-2026-12-11.md)  
**Status of this file:** engineering plan · **NOT** a production verification evidence  
**Home for FASE 0+1+2 reports:** `docs/engineering/` (inventory moved from `evidence/` on FASE 3 authorization)

**Human decisions applied:**

| Decision | Resolution |
|----------|------------|
| Orchestration branch | Stay on `docs/focus-one-pilot`; preserve 29 local changes; no PR to `main` yet |
| Studio / Workspace / Scout / MCP | Investigate paths; classify by verified type — do not call “inexistent” |
| Browser / OS / Ashen / Settlement | Internal Beta / Experimental as specified |

---

## A. Special paths — Studio, Workspace, Scout, MCP

| Path | Exists | Independent Git root? | Verified type | Classification |
|------|--------|----------------------|---------------|----------------|
| `projects/studio` | YES | **No** (lives in orchestration tree) | Internal project: Studio API + catalog + docs; OpenAPI; gateway `/studio/` marked **future** | **Developer Tool** / platform capability (not Commercial Product) |
| `projects/dakinis-studio-mobile` | YES | **No** | Capacitor mobile client scaffold for Studio Cloud; README links relative `../dakinis-studio-mobile` from studio | **Experimental** / Developer Tool client |
| `dakinis-studio-mobile` (repo root) | **No** | — | Broken relative link from `projects/studio/README` (`../dakinis-studio-mobile` resolves to `projects/dakinis-studio-mobile` — that path **does** exist). Root-level path missing. | N/A |
| `projects/workspace` | YES | **No** | Desktop runtime catalogs + addons scaffold; referenced from RUN-ORDER / TEMP structure docs | **Developer Tool** / platform capability (DES desktop) |
| `tools/dakinis-scout` | YES | **No** | npm tool (Wallapop opportunity alerts); own `package.json` | **Developer Tool** (ops/internal) |
| `tools/dakinis-mcp` | YES | **No** | MCP server for Cursor (health, workspaces, docs); in use via Cursor MCP | **Developer Tool** |

**UNVERIFIED / external:** No separate GitHub remotes confirmed for studio/workspace/scout/mcp as standalone org repos from this workspace. They are **directories inside orchestration** (or nested under `projects/`), not missing products.

**Settlement Directive:** `apps/settlement-directive/` is a game install tree; nested git at `DakinisColonyOverhaul` → `dakinissystems/DAKINIS-SETTLEMENT-DIRECTIVE` · dirty. Classify **Experimental / Game Project**.

---

## B. Inventory location recommendation

| File | Current | Proposed (after approval) | Why |
|------|---------|---------------------------|-----|
| FASE 0 inventory | was `docs/evidence/…` | **`docs/engineering/doc-normalization-inventory-2026-12-11.md`** | Moved in FASE 3 (authorized) |
| This FASE 1+2 plan | `docs/engineering/` | stay | Correct class |
| Real audits / smokes | `docs/evidence/` | stay | Production/ops verification |

---

## C. Cross-cutting diagnosis (all maintained surfaces)

| Issue | Severity | Notes |
|-------|----------|-------|
| Almost no `CONTRIBUTING.md` outside Browser | High | Blocks new developer onboarding |
| Almost no per-repo `roadmap/ROADMAP.md` | High | STATUS is global; products need local NOW/NEXT |
| TEMP files in `docs/` treated as peer of STATUS | High | Session rollups / audits must not be official entry points |
| Setup paths lag layout (`cd hub`, `cd finanzas`) | Medium | Breaks local setup after `platform/` + `apps/` move |
| STATUS maturity % without method | Medium | Conflicts with “no invented percentages” policy |
| ADR set strong in orchestration + Messenger; thin elsewhere | Medium | Platform decisions live centrally — OK if linked |
| Functional dirty trees | High for FASE 3 | Doc edits must avoid colliding with code WIP |
| Git clean ≠ no local noise | Medium | SAFE repos still have `node_modules`, `dist`, sqlite demo data ignored |

---

## D. FASE 1 + FASE 2 by unit

Legend for proposal columns: **Keep** · **Update** · **Create** · **Consolidate** · **TEMP migrate later** · **TEMP delete later** · **Roadmap** · **Human** · **Risk**

---

### 1. Orchestration — `dakinis-systems`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure (+ documentation hub) |
| **Git** | `docs/focus-one-pilot` · dirty **29** · **PRESERVE ALL** |
| **Keep** | README, DOC-STANDARDS, SYSTEMS, ARCHITECTURE, STATUS, SECURITY, OPERATIONS, contracts, RUNBOOKS, adr/ADR-001…017, evidence audits |
| **Update** | README (layout paths), SYSTEMS (add Studio/Workspace/Scout/MCP/Browser/OS as classified), DOC-STANDARDS (link engineering/), STATUS (replace subjective % with CONFIRMED/UNVERIFIED language — **human approve wording**), adr/README (include ADR-018 when accepted) |
| **Create** | `CONTRIBUTING.md`; `docs/engineering/README.md` (index of engineering plans); optional `roadmap/ROADMAP.md` for **orchestration-only** work (gateway/contracts/SQL) |
| **Consolidate** | Overlap TEMP-estructura ↔ SYSTEMS; session-rollup actionable bits → STATUS/SYSTEMS/engineering only after mapping |
| **TEMP migrate later** | All `docs/TEMP-*.md`, `.tmp-readmes/TEMP-*`, unique items in `TEMP-recomendaciones-*` / auditorías → evidence or STATUS/SYSTEMS |
| **TEMP delete later** | Only after migrate + link check; **never** delete `focus-one-pilot/TEMP` scripts until reclassified to `scripts/` or evidence |
| **Roadmap** | Create orchestration roadmap (infra/docs only); do not duplicate Core commercial roadmap |
| **Human** | Wording of STATUS % removal; whether ADR-018 is Accepted; move inventory out of evidence |
| **Risk** | High — dirty tree + active pilot branch; only additive/new files or carefully scoped doc edits |

**Diagnosis highlights:** Strong canonical spine; contaminated by TEMP peers; missing CONTRIBUTING; setup docs may still say `docker/` at root vs `infrastructure/docker`.

---

### 2. Core — `platform/core` (dakinis-core)

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product (Dakinis One) |
| **Git** | main · dirty **11** (api/web code) · **BLOCK code files** |
| **Keep** | README (honest maturity links) |
| **Update** | README setup paths; link fiscal module + hospitality floor as CONFIRMED-in-code / UNVERIFIED-in-prod where STATUS says so |
| **Create** | `CONTRIBUTING.md`; `docs/README.md`; `docs/development/setup.md` (from real scripts: `dev`, `dev:full`, `test`, `lint`); `roadmap/ROADMAP.md` (piloto Copérnico / fiscal / floor — pull from STATUS, not invent dates) |
| **Consolidate** | Avoid duplicating full SYSTEMS; link orchestration |
| **TEMP** | None major in-repo CONFIRMED |
| **Roadmap** | **Must create** — primary commercial product |
| **Human** | Which hospitality/fiscal items are ACCEPTED vs IMPLEMENTED-only |
| **Risk** | High collision with dirty comandas/audit code — prefer **new files only** until code lands |

---

### 3. Auth — `platform/auth`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | main · dirty **4** |
| **Keep** | README (ownership table good) |
| **Update** | Local setup; link Messenger auth docs as consumer contracts |
| **Create** | CONTRIBUTING; docs/development/testing.md (scripts: `test`, `test:integration`, `test:security`); roadmap thin (session revoke / fail-open already ADR-017) |
| **TEMP** | None CONFIRMED |
| **Human** | None blocking |
| **Risk** | Medium — dirty; new docs only |

---

### 4. Billing — `platform/billing`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | main · dirty **3** |
| **Keep** | README (correctly marks E2E live ⬜) |
| **Update** | Ops note: secret rotation procedure link (no secret values); webhook endpoint |
| **Create** | CONTRIBUTING; roadmap (B6 E2E live = DEFERRED/BLOCKED until paying customer — match STATUS) |
| **TEMP** | None |
| **Human** | Confirm B6 remains parked |
| **Risk** | Low–medium |

---

### 5. Hub — `platform/hub`

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product (shell) / Infrastructure UX |
| **Git** | main · dirty **9** (system health WIP) |
| **Keep** | README |
| **Update** | **Fix setup paths** (`platform/hub` not `cd hub`); DES sync script path |
| **Create** | CONTRIBUTING; roadmap (Mi día, admin, system health — mark stubs UNVERIFIED) |
| **TEMP** | None |
| **Human** | Whether System Health UI is NEXT or LATER (STATUS says stubs) |
| **Risk** | High — dirty health pages; do not rewrite those files as “docs” |

---

### 6. Internal — `platform/internal`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | main · dirty **2** |
| **Keep** | README if present |
| **Update** | Document admin APIs used by MCP/Hub |
| **Create** | CONTRIBUTING; short architecture; roadmap (orchestration only) |
| **Risk** | Medium |

---

### 7. AI — `platform/ai`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | main · dirty **3** |
| **Keep** | README |
| **Update** | Quotas / tool-calling gated = document as limitation |
| **Create** | CONTRIBUTING; roadmap |
| **Risk** | Medium |

---

### 8. Search — `platform/search`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | main · dirty **2** |
| **Keep** | README |
| **Update** | Worker ops; STATUS “Search worker” ops gap |
| **Create** | CONTRIBUTING; roadmap |
| **Risk** | Low–medium |

---

### 9. Notifications — `platform/notifications`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | `fix/notifications-es256-actor` · dirty **5** |
| **Keep** | README |
| **Update** | After branch merges — actor/ES256 notes |
| **Create** | CONTRIBUTING; roadmap |
| **Risk** | **High** — active feature branch; docs-only new files; no merge advice as “done” |

---

### 10. Knowledge — `platform/knowledge` ★ SAFE git

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | main · dirty **0** · ignored: `node_modules/` only |
| **Keep** | README, existing `docs/` |
| **Update** | README; docs index |
| **Create** | **CONTRIBUTING.md**; **roadmap/ROADMAP.md**; docs/development/setup.md (`dev`, `dev:worker`, `health`) |
| **Consolidate** | Link contract knowledge.json |
| **TEMP** | None CONFIRMED |
| **Roadmap** | Priority CREATE (RAG consumers, worker) |
| **Human** | None |
| **Risk** | **Low** — preferred FASE 3 starter |

---

### 11. Shared — `platform/shared` (dakinis-shared)

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure (shared library) / Developer Tool |
| **Git** | main · dirty **1** |
| **Keep** | README |
| **Update** | How products consume DES packages; versioning |
| **Create** | CONTRIBUTING; note packages also mirrored under orchestration `packages/` |
| **Risk** | Medium — dual location confusion |

---

### 12. StreamAutomator — `apps/streamautomator`

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product |
| **Git** | main · dirty **2** |
| **Keep** | README (+ en), `docs/` legal/user |
| **Update** | Align “Disponible vs planificado” with STATUS; billing unified vs legacy Stripe |
| **Create** | CONTRIBUTING; roadmap/ROADMAP.md (from README sections + STATUS ops lockfile) |
| **TEMP** | Check docs for TEMP — none flagged in inventory |
| **Risk** | Low–medium |

---

### 13. AkoeNet Client — `apps/akoenet/Client`

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product |
| **Git** | `feat/export-reauth-ui` · dirty **2** |
| **Keep** | README, `docs/` (legal, desktop updater) |
| **Update** | Desktop updater / version truth |
| **Create** | CONTRIBUTING; roadmap |
| **Risk** | Medium — feature branch |

---

### 14. AkoeNet Server — `apps/akoenet/Server`

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product |
| **Git** | `fix/workspace-search-forward-actor` · dirty **14** |
| **Keep** | README |
| **Update** | — after code stabilizes |
| **Create** | `docs/README.md`; CONTRIBUTING; roadmap; architecture overview |
| **Risk** | **High** — large dirty; **new docs only** |

---

### 15. Landing — `apps/landing`

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product (marketing) |
| **Git** | `chore/purge-temp-docs` · dirty **6** |
| **Keep** | README |
| **Update** | Hero/showcase claims must match STATUS commercial readiness |
| **Create** | CONTRIBUTING; thin roadmap |
| **Risk** | Medium — already on purge-temp branch; coordinate |

---

### 16. LifeFlow — `apps/lifeflow` ★ SAFE git

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product (MVP) |
| **Git** | `chore/dependabot-audit-gate` · dirty **0** · ignored: `api/data/`, `node_modules`, `web/dist` |
| **Keep** | README, docs/PRODUCTO, CONSIDERACIONES, RAILWAY, FINANZAS |
| **Update** | README paths (`apps/lifeflow` not `finanzas`); maturity MVP honest |
| **Create** | CONTRIBUTING; roadmap/ROADMAP.md from `PENDIENTES-PRODUCTO-TEMP.md` **after** migrate mapping |
| **TEMP migrate later** | `docs/PENDIENTES-PRODUCTO-TEMP.md` → roadmap + product docs |
| **TEMP delete later** | Only after migrate |
| **Human** | PG cutover timing (STATUS: on demand) |
| **Risk** | **Low** for new files; TEMP name already signals non-canonical |

---

### 17. Tabletop — `apps/tabletop`

| Field | Value |
|-------|-------|
| **Classification** | Commercial Product (MVP) / Experimental edge |
| **Git** | `chore/gitleaks` · dirty **2** |
| **Keep** | README, docs |
| **Update** | Link ADR-007 |
| **Create** | CONTRIBUTING; roadmap |
| **Risk** | Low–medium |

---

### 18. Messenger — `apps/messenger` (dakinis-chat)

| Field | Value |
|-------|-------|
| **Classification** | Internal Beta (Alpha controlada — per README) |
| **Git** | main · dirty **1** |
| **Keep** | Excellent docs set (01–31), CHANGELOG, adr/, operations |
| **Update** | docs/README index; ensure `_temp/` not linked from official index |
| **Create** | Root CONTRIBUTING if missing (or point to docs); ensure roadmap points to `09-roadmap.md` + `15-status.md` |
| **TEMP migrate later** | `docs/_temp/*`, `_TEMP-*.md` at docs root |
| **TEMP delete later** | After migrate |
| **Consolidate** | Multiple status docs (15, 21, alpha) — index which is canonical |
| **Risk** | Low–medium — richest docs; careful not to delete history |

---

### 19. Dakinis Browser — `apps/nexus-browser`

| Field | Value |
|-------|-------|
| **Classification** | **Internal Beta** |
| **Git** | main · dirty **11** + APK untracked |
| **Keep** | README, CONTRIBUTING, ROADMAP, CURRENT-STATUS, SECURITY, extensive docs |
| **Update** | Ensure commercial claims stay “internal beta”; no public GA language |
| **Create** | Minimal — already exceeds standard |
| **TEMP** | None primary |
| **Risk** | Medium dirty; do not treat as One-tier commercial docs |

---

### 20. Ashen Path — `apps/ashen-path`

| Field | Value |
|-------|-------|
| **Classification** | **Experimental / Game Project** |
| **Git** | main · dirty **32** + DLL |
| **Keep** | README, ROADMAP |
| **Update** | Mark experimental prominently; no ecosystem P0 language |
| **Create** | Optional thin CONTRIBUTING for modders |
| **Risk** | High dirty — **defer FASE 3** or new files only |

---

### 21. Settlement Directive — nested `DakinisColonyOverhaul`

| Field | Value |
|-------|-------|
| **Classification** | **Experimental / Game Project** |
| **Git** | nested remote DAKINIS-SETTLEMENT-DIRECTIVE · dirty |
| **Keep** | Existing changelog / mod docs |
| **Update** | Parent `apps/settlement-directive` is game install tree — document as **not** a product monorepo |
| **Create** | Short ARCHIVED/EXPERIMENTAL note at parent README if missing |
| **Risk** | High — avoid documenting shipping game binaries |

---

### 22. Dakinis Desktop — `dakinis-desktop`

| Field | Value |
|-------|-------|
| **Classification** | Experimental / Developer Tool (Tauri shell; README still template) |
| **Git** | main · dirty **0** · ignored dist/node_modules |
| **Keep** | — |
| **Update** | **Replace template README** with Dakinis-specific purpose + relation to Workspace |
| **Create** | CONTRIBUTING; roadmap (thin) |
| **Risk** | Low git · content currently **undocumented product intent** |

---

### 23. Device Agent — `dakinis-device-agent`

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure / Developer Tool (OS agent) |
| **Git** | main · dirty **0** |
| **Keep** | README (IPC contract link good) |
| **Update** | Link OS + desktop consumers |
| **Create** | CONTRIBUTING; testing section (`cargo` commands as in README) |
| **Risk** | **Low** — SAFE starter |

---

### 24. Dakinis OS — `dakinis-os`

| Field | Value |
|-------|-------|
| **Classification** | **Experimental / Infrastructure** |
| **Git** | main · dirty **10** |
| **Keep** | docs/ALPHA validation if present |
| **Update** | Replace BlueBuild template README with Dakinis OS identity |
| **Create** | CONTRIBUTING; roadmap experimental |
| **Risk** | Medium dirty |

---

### 25–28. In-tree tools / projects (no separate git)

| Unit | Classification | Proposal summary |
|------|----------------|------------------|
| `projects/studio` | Developer Tool | Keep README/docs; fix mobile path clarity; add to SYSTEMS; thin CONTRIBUTING via orchestration; roadmap = LATER gateway `/studio/` |
| `projects/dakinis-studio-mobile` | Experimental / Dev Tool | Keep VISION/ARCHITECTURE; mark scaffold; no commercial claims |
| `projects/workspace` | Developer Tool | Keep catalogs/docs; link DES; not P0 commercial |
| `tools/dakinis-scout` | Developer Tool | Keep README; CONTRIBUTING optional; warn Discord webhook secrets |
| `tools/dakinis-mcp` | Developer Tool | Keep README; already operator-facing |

### 29. Archive / experiments

| Unit | Classification | Proposal |
|------|----------------|----------|
| `projects/archive/*` | Archived | Index only in orchestration SYSTEMS or projects README — do not apply commercial template |
| `projects/experiments/*` | Experimental | Keep experiments README; no product roadmaps |

### 30. Gateway / Docker (`infrastructure/`)

| Field | Value |
|-------|-------|
| **Classification** | Infrastructure |
| **Git** | Via orchestration |
| **Keep** | gateway/README, docker/README |
| **Update** | Paths in orchestration README |
| **Create** | Covered by orchestration CONTRIBUTING + ops |

---

## E. Priority order for FASE 3 (when approved)

1. **SAFE / low risk:** knowledge, device-agent, lifeflow (new files + TEMP mapping plan), desktop README rewrite  
2. **Orchestration additive:** `docs/engineering/README.md`, CONTRIBUTING.md, SYSTEMS updates for tools/projects — **without deleting TEMP**  
3. **Careful new-files-only:** billing, search, auth, SA, tabletop, messenger index cleanup  
4. **Defer until code quiet:** core, hub, notifications, akoenet server/client, browser, ashen, os  

---

## F. TEMP mapping (prepare only — no migrate/delete)

| Origin | Unique content hypothesis | Candidate destination | Delete after? |
|--------|---------------------------|----------------------|---------------|
| `docs/TEMP-estructura-sistemas.md` | Layout taxonomy | SYSTEMS.md + engineering | Yes if fully merged |
| `docs/TEMP-session-rollup-2026-12-11.md` | Session narrative + tool table | engineering notes / STATUS bullets only if CONFIRMED | Mostly delete after extract |
| `docs/TEMP-auditoria-*` / hallazgos / consolidacion | Audit findings | `docs/evidence/` (keep as evidence) or STATUS risks | TEMP wrapper delete; keep evidence |
| `docs/TEMP-recomendaciones-mejora-implementacion-*` | Recommendations | NOT ADR unless approved — engineering backlog | Keep until human triage |
| `docs/focus-one-pilot/TEMP/*` | Staging scripts/SQL | `scripts/` or evidence — **operational** | **No blind delete** |
| `.tmp-readmes/TEMP-*` | README drafts | Merge into target READMEs or discard | Yes after merge |
| LifeFlow `PENDIENTES-PRODUCTO-TEMP.md` | Product backlog | `roadmap/ROADMAP.md` | Yes after migrate |
| Messenger `docs/_temp/` + `_TEMP-*` | Legal/monetization drafts | evidence or product docs | After triage |

---

## G. Human approvals still required before FASE 3

1. Move FASE 0 inventory from `evidence/` → `engineering/`?  
2. STATUS: remove/replace percentage bars with qualitative CONFIRMED language?  
3. ADR-018 status: Proposed vs Accepted?  
4. Hub System Health: document as stub/LATER vs IN_PROGRESS?  
5. Billing B6: confirm remains DEFERRED?  
6. Authorize FASE 3 starting with SAFE four + orchestration additive files only?

---

## H. Explicit non-actions this phase

- No TEMP deleted  
- No TEMP content migrated  
- No commits / push  
- No branch changes  
- No functional code edits  
- No ADR accepted/rejected without evidence  
- Inventory file **not** moved yet  

---

## I. Acceptance of this phase

FASE 1+2 is **COMPLETE for planning** when you can review:

1. Classification of all inventoried units (including Studio/Workspace/Scout/MCP).  
2. Per-repo Keep/Update/Create/Consolidate/TEMP/Roadmap/Risk tables.  
3. SAFE priority and deferred high-risk list.  
4. TEMP mapping table without execution.  
5. Human gate questions.

**FASE 3 = NOT STARTED** until you authorize.
