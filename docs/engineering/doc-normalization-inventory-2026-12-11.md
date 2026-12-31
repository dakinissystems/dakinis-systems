# Evidence — Document normalization inventory (FASE 0)

**Date:** 2026-12-11  
**Status:** CONFIRMED (filesystem + `git status` local)  
**Scope:** All Git roots discovered under `D:\dakinis-systems` (depth ≤ 3) + canonical docs in orchestration  
**Constraints honored:** no commits, no push, no functional code changes, no TEMP deletion yet  
**Location:** `docs/engineering/` (moved from `docs/evidence/` during FASE 3 — not a production test evidence)

> Engineering Hub for this work = orchestration repo `dakinis-systems` + `docs/` (no separate “Engineering Hub” git root found).

---

## 1. Layout (working tree)

| Path | Role | Git |
|------|------|-----|
| `dakinis-systems/` | Orquestación (gateway, docker, contracts, SQL, legal, docs canónicas) | Yes → `dakinissystems/dakinis-systems` |
| `docs/` | Docs canónicas (vive dentro de orquestación; **no** es repo Git propio) | Via parent |
| `infrastructure/` | Gateway + Docker + Cloudflare notes | Via parent |
| `platform/*` | Checkouts de servicios de plataforma | Cada uno suele ser repo propio |
| `apps/*` | Productos / apps | Mayoría repos propios |
| `packages/` | DES / shared (canónico compartido) | Via parent / `dakinis-shared` |
| `projects/` | Archive / experiments | Algunos con `.git` |
| `tools/`, `scripts/`, `backups/` | Ops tooling | Via parent |

---

## 2. Git roots inventariados

### Plataforma (mantenidos)

| Local path | Remote (origin) | Branch | Dirty | README | CONTRIBUTING | CHANGELOG | Roadmap | ADR | `docs/` |
|------------|-----------------|--------|-------|--------|--------------|-----------|---------|-----|---------|
| `platform/core` | dakinis-core | main | **11** | Y | N | N | N | N | N |
| `platform/auth` | dakinis-auth | main | **4** | Y | N | N | N | N | N |
| `platform/billing` | dakinis-billing | main | **3** | Y | N | N | N | N | N |
| `platform/hub` | dakinis-hub | main | **9** | Y | N | N | N | N | N |
| `platform/internal` | dakinis-internal-api | main | **2** | Y | N | N | N | N | N |
| `platform/ai` | dakinis-ai | main | **3** | Y | N | N | N | N | N |
| `platform/search` | dakinis-search | main | **2** | Y | N | N | N | N | N |
| `platform/notifications` | dakinis-notifications | fix/notifications-es256-actor | **5** | Y | N | N | N | N | N |
| `platform/knowledge` | dakinis-knowledge | main | **0** | Y | N | N | N | N | Y |
| `platform/shared` | dakinis-shared | main | **1** | Y | N | N | N | N | N |

### Productos

| Local path | Remote | Branch | Dirty | README | Roadmap | ADR | `docs/` | Clasificación |
|------------|--------|--------|-------|--------|---------|-----|---------|---------------|
| `apps/streamautomator` | dakinis-streamautomator | main | **2** | Y | N | N | Y | Producto activo |
| `apps/akoenet/Client` | akoenet-client | feat/export-reauth-ui | **2** | Y | N | N | Y | Producto activo |
| `apps/akoenet/Server` | akoenet-backend | fix/workspace-search-forward-actor | **14** | Y | N | N | N | Producto activo |
| `apps/landing` | dakinis-landing | chore/purge-temp-docs | **6** | Y | N | N | N | Marketing |
| `apps/lifeflow` | lifeflow | chore/dependabot-audit-gate | **0** | Y | N | N | Y | Producto |
| `apps/tabletop` | dakinis-tabletop | chore/gitleaks | **2** | Y | N | N | Y | Producto |
| `apps/messenger` | dakinis-chat | main | **1** | Y | N | Y | Y | Producto / chat |
| `apps/nexus-browser` | Dakinis-Browser | main | **11** | Y | Y | Y | Y | Experimental / browser |
| `apps/ashen-path` | DAKINIS-ASHEN-PATH | main | **32** | Y | Y | N | N | Experimental / game mod |

### Desktop / OS / agentes

| Local path | Remote | Branch | Dirty | Notes |
|------------|--------|--------|-------|-------|
| `dakinis-desktop` | dakinis-desktop | main | 0 | Checkout; aparece untracked bajo orquestación |
| `dakinis-device-agent` | dakinis-device-agent | main | 0 | Idem |
| `dakinis-os` | dakinis-os | main | **10** | OS image; docs parciales |

### Orquestación

| Local path | Remote | Branch | Dirty | Notes |
|------------|--------|--------|-------|-------|
| `dakinis-systems` (root) | dakinis-systems | **docs/focus-one-pilot** | **29** | Docs canónicas + evidence + TEMP; **no está en main** |

### Otros Git roots detectados

| Path | Classification |
|------|----------------|
| `.github-org/` | Org tooling / profile clone — no producto |
| `apps/settlement-directive/DakinisColonyOverhaul` | Experimental / parked |
| `projects/archive/ai-legacy-checkout` | Archive |
| `projects/experiments/proyecto-stock` | Experiment |

### No inventados / no encontrados como repo local

- **Gateway** = código bajo `infrastructure/gateway` (orquestación), no repo Git separado.
- **Dakinis Studio / Workspace / Scout / MCP** = no hay Git roots con esos nombres en el árbol inventariado (UNVERIFIED fuera de este disk).
- Carpeta `apps/akoenet` = contenedor; Git está en Client/Server.
- `docs/` = no es repo Git independiente.

---

## 3. Documentación canónica (orquestación)

Presente y en uso (CONFIRMED):

- `docs/DOC-STANDARDS.md` — vocabulario + madurez + plantilla
- `docs/SYSTEMS.md`, `docs/ARCHITECTURE.md`, `docs/STATUS.md`, `docs/SECURITY.md`, `docs/OPERATIONS.md`
- `docs/adr/` (+ README; ADR-018 untracked en working tree)
- `docs/evidence/` — muchas evidencias 2026-12-11 untracked
- `docs/RUNBOOKS/`, contracts, supabase migrations
- `docs/README-TEMPLATE-SERVICE.md`

**Gaps globales vs estándar pedido:**

| Artefacto | Estado |
|-----------|--------|
| CONTRIBUTING.md (casi todos los repos) | Ausente |
| CHANGELOG.md | Ausente en la mayoría |
| roadmap/ROADMAP.md por repo | Solo Nexus Browser + Ashen Path (y STATUS global) |
| docs/architecture/* por servicio | Casi ausente; detalle vive en docs canónicas o README |
| Separación TEMP / oficial | **Incompleta** — varios TEMP en `docs/` |

---

## 4. TEMP / borradores detectados (orquestación)

| Path | Nota preliminar |
|------|-----------------|
| `docs/TEMP-auditoria-paquete-2026-12-09.md` | Auditoría — migrar hallazgos → evidence/STATUS |
| `docs/TEMP-consolidacion-h4-h8-2026-12-09.md` | Consolidación — filtrar decisiones |
| `docs/TEMP-estructura-sistemas.md` | Posible overlap con SYSTEMS.md |
| `docs/TEMP-hallazgos-inspeccion-2026-12-09.md` | Hallazgos — evidence |
| `docs/TEMP-recomendaciones-mejora-implementacion-2026-12-11.md` | Recomendaciones — no ADR sin aprobación |
| `docs/TEMP-session-rollup-2026-12-11.md` | Session rollup — no docs oficiales |
| `docs/focus-one-pilot/TEMP/*` | Scripts/SQL staging — **no borrar** sin reclasificar (utilidad operativa) |
| `.tmp-readmes/TEMP-*.md` | Borradores README — fuera de índice oficial |

**Política:** no eliminar hasta migrar contenido único; `focus-one-pilot/TEMP` scripts → evaluar move a `scripts/` o `docs/evidence/`.

---

## 5. Riesgos de reorganización

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Orquestación en `docs/focus-one-pilot` + dirty 29 | Mezclar docs con WIP piloto | Trabajar solo docs/evidence/TEMP; no tocar functional; no force main |
| Core/Hub/Auth/Notifications/AkoeNet Server dirty **código** | Doc PR no debe pisar cambios funcionales | Solo README/docs nuevos; no editar archivos ya modificados salvo docs |
| Ashen Path dirty 32 + DLL | Experimental | Documentar como experimental; no “normalizar” como producto P0 |
| Nexus Browser dirty + APK untracked | Experimental | Idem |
| Checkouts `dakinis-desktop/os/device-agent` untracked en orquestación | Confusión de ownership | No añadir al remoto orquestación sin decisión |
| Paths canónicos CI (`docs/STATUS.md`, gateway, contracts) | Romper scripts | No mover sin actualizar referencias |

---

## 6. Posibilidad de trabajar sin afectar cambios pendientes

| Prioridad | Repos | Trabajo documental seguro |
|-----------|-------|---------------------------|
| **SAFE (dirty 0)** | knowledge, lifeflow, dakinis-desktop, dakinis-device-agent | Crear CONTRIBUTING, roadmap, docs structure |
| **CAREFUL (dirty docs/code)** | orquestación, landing, SA, tabletop, messenger, shared, search, internal, billing, ai, auth | Solo archivos docs no tocados / nuevos |
| **BLOCKED / HIGH RISK** | core, hub, notifications, akoenet Server/Client, nexus-browser, ashen-path, dakinis-os | No editar archivos ya dirty; PRs docs separadas; confirmar con humano antes de reorganizar |

---

## 7. Mapa SYSTEMS ↔ repos (coherencia)

| Sistema (SYSTEMS.md) | Repo local CONFIRMED |
|----------------------|----------------------|
| Hub | `platform/hub` |
| Core / One | `platform/core` |
| LifeFlow | `apps/lifeflow` |
| AkoeNet | `apps/akoenet/{Client,Server}` |
| StreamAutomator | `apps/streamautomator` |
| Tabletop | `apps/tabletop` |
| Billing | `platform/billing` |
| Internal | `platform/internal` |
| Gateway | `infrastructure/gateway` (orquestación) |
| Auth | `platform/auth` |
| AI | `platform/ai` |
| Knowledge | `platform/knowledge` |
| Search | `platform/search` |
| Notifications | `platform/notifications` |
| Landing | `apps/landing` |
| DES / shared | `platform/shared` (+ `packages/` en orquestación) |
| Browser | `apps/nexus-browser` (experimental) |
| OS | `dakinis-os` (experimental) |
| Messenger/Chat | `apps/messenger` |

---

## 8. Next (FASE 1–2)

1. Diagnóstico documental por repo (duplicados, contradicciones STATUS↔README, TEMP).
2. Propuesta explícita de create/update/merge/delete por repo **antes** de borrar TEMP.
3. Implementación empezando por **SAFE** + orquestación (índices, CONTRIBUTING plantilla, TEMP migration), sin commits automáticos.

**Decisiones humanas pendientes (no inventar):**

- ¿Branch base para docs orquestación: seguir `docs/focus-one-pilot` o PR a `main`?
- ¿Studio / Workspace / Scout / MCP existen en otra máquina/org y deben listarse UNVERIFIED?
- ¿Ashen Path / Nexus / OS entran en el estándar “producto mantenido” o solo “experimental parked”?

---

## 9. FASE 1 — Diagnóstico preliminar (parcial)

### Patrones transversales

| Hallazgo | Evidencia |
|----------|-----------|
| Casi ningún `CONTRIBUTING.md` / `CHANGELOG.md` | Inventario §2 |
| Roadmaps por repo ausentes (salvo Browser/Ashen) | Inventario §2 |
| READMEs de plataforma ya enlazan STATUS (bien) | Core, Billing, Knowledge, SA |
| TEMP oficiales en `docs/` mezclados con canónicos | §4 |
| Orquestación no está en `main` | branch `docs/focus-one-pilot` |
| Paths de setup desactualizados en algunos README | Hub: `cd hub` (layout actual `platform/hub`); LifeFlow: `cd finanzas` (layout `apps/lifeflow`) |
| Messenger tiene la docs más completa (ADR/status) | Modelo a imitar, no duplicar ciegamente |
| STATUS usa % subjetivos de madurez | Contradice política “no inventar %” del brief — marcar para revisión |
| Fiscal VERI*FACTU / hospitality 059–060 | En STATUS/ops; no deben quedar solo en TEMP |

### Por clase

| Clase | Diagnóstico |
|-------|-------------|
| Orquestación | Rica en canónicos; contaminada por TEMP + evidence untracked; falta CONTRIBUTING |
| Platform services | README cortos útiles; falta onboarding/contrib/roadmap local; dirty code en varios |
| Productos activos (SA, AkoeNet, LifeFlow, Tabletop) | README OK; docs legales/user en SA; AkoeNet Server sin `docs/` |
| Messenger | Mejor base documental del ecosistema |
| Experimental (Browser, OS, Ashen) | Documentar como experimental; no mezclar con P0 One |
| Archive/experiments | Solo índice “parked” |

### Bloqueos FASE 3

No editar todavía archivos **ya dirty** en Core/Hub/Notifications/AkoeNet/Nexus/Ashen/OS salvo acuerdo explícito. Preferir archivos nuevos (`CONTRIBUTING.md`, `roadmap/ROADMAP.md`, `docs/README.md`) en repos SAFE primero.
