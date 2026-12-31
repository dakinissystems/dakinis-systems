# FASE 6 — Global documentation readiness (ecosistema Dakinis)

**Fecha:** 2026-12-11  
**Alcance:** auditoría documental transversal + clasificación por repositorio + propuestas  
**Base:** inventario FASE 0 [`doc-normalization-inventory-2026-12-11.md`](./doc-normalization-inventory-2026-12-11.md) · FASE 3–5 · cierre TEMP 5B (P2 congelado)

### Restricciones cumplidas en esta fase

| Restricción | Estado |
|-------------|--------|
| No eliminar TEMP | Cumplido |
| No modificar históricos originales TEMP | Cumplido |
| No modificar código funcional | Cumplido |
| No commits / push / cambio de rama / discard | Cumplido |
| No alterar evidencias `docs/evidence/` | Cumplido (solo lectura) |
| ADR-018 permanece **Proposed** (no Accepted) | Cumplido / verificado |
| System Health + Billing B6 = **DEFERRED** | Cumplido / verificado en STATUS |
| D / E / KEEP intactos | Cumplido (sin tocar lotes) |
| P2 privado congelado; sin resolver clave | Cumplido |
| No inventar funcionalidades ni verificaciones no ejecutadas | Cumplido |

### Veredicto de cierre

**El ecosistema NO está completamente normalizado.**  
Hay repositorios **BLOCKED** (WIP funcional local), documentación incompleta en la mayoría de servicios de plataforma, y varios estados **DOCUMENTATION_PENDING** / **EXPERIMENTAL** / **DEFERRED**.  
Esta fase **no aplica** cambios documentales fuera de este informe; las propuestas quedan pendientes de aprobación explícita.

---

## 1. Inventario actualizado (git roots)

Engineering Hub = repo de orquestación `dakinis-systems` + árbol `docs/` (no es git root propio).  
Gateway vive en `infrastructure/gateway` **dentro** de orquestación (no repo git separado).

| # | Path local | Remote / rol | Branch (local) | Dirty (porcelain) | Clasificación producto |
|---|------------|--------------|----------------|-------------------|------------------------|
| 1 | `dakinis-systems/` | Orquestación · Engineering Hub | `docs/focus-one-pilot` | **35** | Hub documental + gateway + contracts |
| 2 | `platform/core` | dakinis-core · One | `main` | **11** | Producto P0 |
| 3 | `platform/auth` | dakinis-auth | `main` | **4** | Plataforma |
| 4 | `platform/hub` | dakinis-hub | `main` | **9** | Producto entrada |
| 5 | `platform/billing` | dakinis-billing | `main` | **3** | Plataforma (B6 DEFERRED) |
| 6 | `platform/internal` | dakinis-internal-api | `main` | **2** | Plataforma |
| 7 | `platform/ai` | dakinis-ai | `main` | **3** | Plataforma |
| 8 | `platform/search` | dakinis-search | `main` | **2** | Plataforma |
| 9 | `platform/notifications` | dakinis-notifications | `fix/notifications-es256-actor` | **5** | Plataforma |
| 10 | `platform/knowledge` | dakinis-knowledge | `main` | **3** (docs SAFE) | Plataforma |
| 11 | `platform/shared` | dakinis-shared | `main` | **1** | Librería compartida |
| 12 | `apps/lifeflow` | lifeflow | `chore/dependabot-audit-gate` | **3** (docs SAFE) | Producto |
| 13 | `apps/messenger` | dakinis-chat (legacy name) | `main` | **1** | Producto |
| 14 | `apps/streamautomator` | dakinis-streamautomator | `main` | **2** | Producto |
| 15 | `apps/tabletop` | dakinis-tabletop | `chore/gitleaks` | **2** | Producto |
| 16 | `apps/landing` | dakinis-landing | `chore/purge-temp-docs` | **6** | Marketing |
| 17 | `apps/akoenet/Client` | akoenet-client | `feat/export-reauth-ui` | **2** | Producto |
| 18 | `apps/akoenet/Server` | akoenet-backend | `fix/workspace-search-forward-actor` | **14** | Producto |
| 19 | `apps/ashen-path` | DAKINIS-ASHEN-PATH | `main` | **32** | Experimental |
| 20 | `apps/nexus-browser` | Dakinis-Browser | `main` | **11** | Experimental |
| 21 | `apps/settlement-directive/DakinisColonyOverhaul` | colony overhaul | `main` | **63** | Experimental / parked |
| 22 | `dakinis-desktop` | dakinis-desktop | `main` | **3** (docs SAFE) | Experimental shell |
| 23 | `dakinis-device-agent` | dakinis-device-agent | `main` | **3** (docs SAFE) | Experimental / tool |
| 24 | `dakinis-os` | dakinis-os | `main` | **10** | Experimental / OS |
| 25 | `.github-org/` | org tooling | `main` | **0** | Interno (no producto) |

**No son git roots propios:** `docs/`, `infrastructure/gateway`, fitness paths (si existen, vía parent).

---

## 2. Matriz documental (existencia de archivos)

Leyenda: **Y** = presente · **N** = ausente · Roadmap cuenta `roadmap/ROADMAP.md` o equivalentes.

| Repo | README | CONTRIBUTING | STATUS local | Roadmap | ARCH local | SEC local | OPS local | ADR local |
|------|--------|--------------|--------------|---------|------------|-----------|-----------|-----------|
| Orquestación (`docs/`) | Y (root+docs) | **N** | **Y** canónico | **N** canónico | **Y** | **Y** | **Y** | **Y** (`docs/adr`) |
| core | Y | N | N | N | N | N | N | N |
| auth | Y | N | N | N | N | N | N | N |
| hub | Y | N | N | N | N | N | N | N |
| billing | Y | N | N | N | N | N | N | N |
| internal | Y | N | N | N | N | N | N | N |
| ai | Y | N | N | N | N | N | N | N |
| search | Y | N | N | N | N | N | N | N |
| notifications | Y | N | N | N | N | N | N | N |
| knowledge | Y | **Y** (SAFE FASE5) | N | **Y** `roadmap/` | parcial vía docs | N | N | N |
| shared | Y | N | N | N | N | N | N | N |
| lifeflow | Y | **Y** | N | **Y** `roadmap/` | N | N | N | N |
| messenger | Y | N | Y (`docs/15-status`) | N | N | N | N | parcial |
| streamautomator | Y | N | N | N | N | N | N | N |
| tabletop | Y | N | N | N | N | N | N | N |
| landing | Y | N | N | N | N | N | N | N |
| akoenet Client/Server | Y | N | N | N | N | N | N | N |
| desktop / device-agent | Y | **Y** | N | **Y** `roadmap/` | N | N | N | N |
| nexus-browser | Y | N | N | parcial | Y | Y | N | Y |
| ashen-path / settlement | Y | settlement Y | N | ashen Y | N | N | N | N |
| dakinis-os | Y | N | N | N | N | N | N | N |
| .github-org | N | N | N | N | N | N | N | N |

**Regla aplicada:** no se crean documentos vacíos solo para completar plantilla.

Contratos canónicos en orquestación (`docs/contracts/`): auth, billing, core-api, hub, internal-api, knowledge, notifications, search, dakinis-ai, finance-api, streamautomator-api, akoenet-*, media, admin, studio, payroll, fitness-platform-api, **desktop-agent-ipc** (FASE5).

---

## 3. Estado documental por repositorio

Estados permitidos: `NORMALIZED` · `PARTIALLY_NORMALIZED` · `DOCUMENTATION_PENDING` · `BLOCKED` · `EXPERIMENTAL` · `DEFERRED`.

Separación de planos: **IMPLEMENTED** (código existe) · **DEPLOYED** (afirmado en STATUS/ops con evidencia citada) · **VERIFIED** (smoke/test ejecutado y registrado) · **ACCEPTED** (ADR/decisión) · **DEFERRED** (política explícita) · **UNVERIFIED** (no corrido en esta fase).

### Prioridad 1 — Engineering Hub (orquestación)

| Campo | Valor |
|-------|-------|
| **Estado FASE 6** | **PARTIALLY_NORMALIZED** |
| Docs | STATUS, SYSTEMS, ARCHITECTURE, SECURITY, OPERATIONS, DOC-STANDARDS, ADRs, contracts, engineering reports — **fuertes** |
| Faltantes | CONTRIBUTING canónico · ROADMAP canónico único · orquestación dirty (35) con mezcla docs/evidence/untracked |
| IMPLEMENTED | Gateway config, scripts smoke, contratos JSON |
| DEPLOYED | Afirmado en STATUS para Auth/Gateway/AI/etc. (no re-verificado aquí) |
| VERIFIED | Smokes históricos citados en STATUS/evidence — **esta fase no re-ejecutó** |
| ACCEPTED | ADRs históricos; **ADR-018 = Proposed ≠ Accepted** |
| DEFERRED | B6 · System Health · staging |
| UNVERIFIED | Redeploys actuales · cobertura total de contratos vs código live |
| Riesgo | Branch `docs/focus-one-pilot` ≠ `main`; dirty amplio; P2 TEMP resilience **PARTIAL** (clave no off-C:/D:) |

### Prioridad 2 — Gateway y Auth

| Repo | Estado | Notas planos |
|------|--------|--------------|
| Gateway (vía orch) | **PARTIALLY_NORMALIZED** | README borde + evidence `gateway-routes-20261211.txt` citada en STATUS · doc deploy en OPERATIONS · sin repo propio |
| Auth | **BLOCKED** | README claro (prod URL) · **dirty funcional** (erase/export controllers) · sin CONTRIBUTING/roadmap · no tocar sin autorización |

### Prioridad 3 — Hub y Core

| Repo | Estado | Notas planos |
|------|--------|--------------|
| Hub | **BLOCKED** | README «Mi día» OK · **dirty funcional** + WIP local `AdminSystemHealthPage.jsx` / `system-health-api.js` **contradice** política STATUS System Health = DEFERRED (código local ≠ doc canónica; no verificado en prod) |
| Core | **BLOCKED** | README One vs orch OK · **dirty funcional** (API/web hospitality) · docs de dominio viven en orch `docs/architecture/` · sin CONTRIBUTING local |

### Prioridad 4 — Servicios compartidos

| Repo | Estado | Notas |
|------|--------|-------|
| Billing | **BLOCKED** + política **DEFERRED** (B6) | README existe · dirty menor · Live comercial DEFERRED · test mode afirmado en STATUS |
| Internal | **BLOCKED** | Dirty · sin onboarding local · contrato `internal-api.json` en orch |
| AI | **BLOCKED** | Dirty · STATUS 🟢 AI — DEPLOYED afirmado / VERIFIED no re-corrido |
| Search | **BLOCKED** | Dirty · madurez 🟠 · worker/pgvector ops pendientes (STATUS) |
| Notifications | **BLOCKED** | Dirty en branch feature · Resend live ops pendiente |
| Knowledge | **PARTIALLY_NORMALIZED** | SAFE FASE5 (README/CONTRIBUTING/roadmap) · smoke/deploy **UNVERIFIED** |
| Shared | **DOCUMENTATION_PENDING** | README mínimo · dirty 1 · no producto de usuario |

### Prioridad 5 — Knowledge (arriba), LifeFlow, Desktop, Device Agent

| Repo | Estado | Notas |
|------|--------|-------|
| LifeFlow | **PARTIALLY_NORMALIZED** | SAFE FASE5 · contradicción STATUS: madurez **🟢** vs cutover PG aún **migración** · API surface documentada; E2E **UNVERIFIED** |
| Desktop | **EXPERIMENTAL** + docs **PARTIALLY_NORMALIZED** | SAFE FASE5 · IPC contrato en orch · E2E/privacy.set Tauri **UNVERIFIED** |
| Device Agent | **EXPERIMENTAL** + docs **PARTIALLY_NORMALIZED** | SAFE FASE5 · contrato ⊂ código (FASE5) · `cargo test` **UNVERIFIED** |

### Prioridad 6 — Productos secundarios

| Repo | Estado | Notas |
|------|--------|-------|
| Messenger | **PARTIALLY_NORMALIZED** | README oficial + status local · remote legacy `dakinis-chat` documentado · CONTRIBUTING/roadmap N |
| StreamAutomator | **DOCUMENTATION_PENDING** | README · dirty · lockfile ops ⏸ en STATUS · contrato en orch |
| AkoeNet Client | **DOCUMENTATION_PENDING** / **BLOCKED** por dirty feature branch | Assistant scaffolds ≠ live (STATUS) |
| AkoeNet Server | **BLOCKED** | Dirty alto (14) · sin docs de onboarding |
| Tabletop | **DOCUMENTATION_PENDING** | Dirty · SQLite→Supabase migración (STATUS 🟠) |
| Landing | **DOCUMENTATION_PENDING** | Dirty en branch purge-temp · parte golden path |

### Prioridad 7 — Experimentales / herramientas internas

| Repo | Estado |
|------|--------|
| ashen-path | **EXPERIMENTAL** |
| nexus-browser | **EXPERIMENTAL** (docs más densas que la media) |
| settlement-directive | **EXPERIMENTAL** |
| dakinis-os | **EXPERIMENTAL** / **DOCUMENTATION_PENDING** |
| .github-org | **DEFERRED** (fuera de producto; sin README) |

### Resumen de conteos (25 roots)

| Estado | Count (aprox.) |
|--------|----------------|
| NORMALIZED | **0** |
| PARTIALLY_NORMALIZED | ~7 (orch, gateway-via-orch, knowledge, lifeflow, messenger, desktop docs, device-agent docs) |
| DOCUMENTATION_PENDING | ~6 |
| BLOCKED | ~10 (WIP funcional / feature branches) |
| EXPERIMENTAL | ~5 (solape con docs parciales) |
| DEFERRED | B6 + System Health (políticas) + .github-org como no-producto |

---

## 4. Coherencia transversal

### 4.1 Nombres oficiales

| Concepto | Canónico | Observación |
|----------|----------|-------------|
| Empresa | Dakinis Systems | OK SYSTEMS |
| One vs Core | Comercial **One** · repo **Core** | README Core alineado |
| Messenger vs chat | Producto **Messenger** · remote **dakinis-chat** | Documentado en README Messenger |
| Auth / Hub / Gateway / Billing / Internal / Knowledge | Nombres SYSTEMS | OK |
| LifeFlow | finance URLs en SYSTEMS | OK |
| Internal path | `platform/internal` · remote `dakinis-internal-api` | Naming path ≠ npm name — documentar en CONTRIBUTING futuro |

### 4.2 Relaciones Gateway → Auth → Hub → Core

- SYSTEMS diagrama: Landing → **Auth** → Hub → One → Billing.  
- STATUS Golden Path: Landing → Hub → One → Billing (**omite Auth** en la frase corta).  
- **Contradicción menor** de narrativa (no de arquitectura): unificar redacción.

### 4.3 Identidad y tenant

- Auth IdP + JWT afirmado STATUS 🟢.  
- ADR-016 Org→Venture→Location: SQL prod ✅ · seed Calle Brava ⬜.  
- ADR-018 execution context: **Proposed** — no tratar como Accepted.  
- Hub widgets Core+LifeFlow: STATUS **PASS** (evidencia previa; no re-verificado FASE 6).

### 4.4 Contratos

- 19 JSON en `docs/contracts/`.  
- IPC desktop-agent: creado FASE5 desde código; E2E **UNVERIFIED**.  
- Paridad contrato↔código live: **UNVERIFIED** en esta fase (no se reabrió diff masivo).

### 4.5 Despliegue

- OPERATIONS + STATUS listan URLs/madurez.  
- Redeploy/lockfile SA, Resend, Search worker = ops pendientes.  
- Staging ⏸.  
- **No** se ejecutaron health checks live en FASE 6.

### 4.6 Roadmaps y dependencias

- No hay `docs/ROADMAP.md` canónico único.  
- Roadmaps locales SAFE: knowledge, lifeflow, desktop, device-agent bajo `roadmap/ROADMAP.md`.  
- Dependencias P0 piloto One ↔ Auth/Hub/Billing(test) coherentes; B6 no es siguiente foco.

### 4.7 STATUS ↔ SYSTEMS ↔ ROADMAP

| Check | Resultado |
|-------|-----------|
| B6 DEFERRED en STATUS | **PASS** |
| System Health DEFERRED/LATER en STATUS | **PASS** (texto) |
| System Health vs WIP Hub local | **FAIL coherencia código↔doc** (local untracked UI) |
| ADR-018 Proposed | **PASS** |
| LifeFlow 🟢 vs cutover PG pendiente | **WARN** — madurez sobre-estima migración |
| Golden Path Auth omitido en STATUS L45 | **WARN** |
| ROADMAP canónico | **MISSING** |
| Evidence no alterada esta fase | **PASS** |

---

## 5. Contradicciones encontradas

1. **System Health:** STATUS = DEFERRED; Hub working tree contiene página/API admin System Health **sin merge/verificación** → riesgo de drift si se documenta o mergea por error.  
2. **Golden Path:** SYSTEMS incluye Auth; STATUS one-liner no.  
3. **LifeFlow 🟢** con cutover PG aún abierto (migración).  
4. **ADR-018 Proposed** vs tentación de tratar ensayo DEV-CTX como Accepted (ya advertido en el ADR).  
5. **Engineering Hub dirty (35)** mezcla normalización docs, evidence nuevas, untracked desktop/os, archive — dificulta declarar orch NORMALIZED.  
6. **Remote Messenger `dakinis-chat`** vs nombre producto (mitigado en README; aún confunde índices externos).  
7. **P2 resilience PARTIAL** (FASE 5B.8): ciphertext D:+C: · clave solo C: · backup independiente **PENDING** — no bloquea docs, sí bloquea DELETE TEMP.

---

## 6. Documentación faltante (priorizada)

No inventar archivos vacíos. Solo gaps reales:

| Prioridad | Gap | Dónde |
|-----------|-----|-------|
| P0 | CONTRIBUTING.md canónico (cómo contribuir a docs/contracts/gateway) | orquestación |
| P0 | ROADMAP.md canónico (NOW/NEXT/LATER + DEFERRED B6/Health) | `docs/` |
| P0 | Política explícita “no merge System Health” hasta desbloqueo | orch STATUS o nota engineering (ya hay nota; reforzar enlace desde Hub cuando se autorice) |
| P1 | CONTRIBUTING mínimo Auth, Hub, Core, Billing, Internal (cuando dirty = 0 o autorización) | repos plataforma |
| P1 | Alinear frase Golden Path STATUS↔SYSTEMS | STATUS |
| P1 | Matizar LifeFlow 🟢 → 🟡 o nota “prod sync parcial / PG cutover abierto” | STATUS |
| P2 | Roadmap/onboarding SA, Tabletop, Landing, AkoeNet | apps |
| P2 | Messenger CONTRIBUTING + enlace a backlog engineering TEMP | messenger |
| P3 | Experimentales: banner EXPERIMENTAL + no-golden-path | ashen/nexus/settlement/os |
| — | No crear ARCH/SEC/OPS vacíos en cada repo | — (apuntar a canónicos orch) |

---

## 7. Riesgos

| Riesgo | Severidad | Mitigación propuesta |
|--------|-----------|----------------------|
| Normalizar docs sobre repos **BLOCKED** pisa WIP | Alta | Autorización por repo; solo diffs documentales aislados |
| Merge accidental System Health UI | Alta | Mantener DEFERRED; no documentar como shipped; revisar untracked Hub |
| Declarar ecosistema NORMALIZED prematuro | Alta | Veredicto FASE 6: **no** |
| P2 clave no off-site | Media (TEMP) | Congelado; A/B/C DELETE no autorizados |
| Evidence/audit untracked en orch | Media | Clasificar en PR docs dedicado; no editar contents |
| Contratos desactualizados vs APIs | Media | Auditoría contrato↔OpenAPI/código en fase posterior |
| Branch orch ≠ main | Media | PR de docs cuando se aprueben cambios |

---

## 8. Dependencias

```
TEMP DELETE (A/B/C) ──depends──► KEY_BACKUP_INDEPENDENT (5B.8) + aprobación humana
Doc NORMALIZED Hub/Auth/Core ──depends──► autorización + working tree limpio o stash acordado
ADR-018 Accepted ──depends──► revisión consecuencias (explícita; no esta fase)
B6 Live ──depends──► cliente real + desbloqueo comercial
System Health ──depends──► desbloqueo producto (hoy DEFERRED)
Piloto One capa C ──depends──► feedback humano (STATUS ⬜)
FASE 7 (aplicación docs) ──depends──► aprobación de §10 de este informe
```

---

## 9. Validaciones ejecutadas (FASE 6)

| ID | Validación | Resultado |
|----|------------|-----------|
| V1 | Re-inventario git roots bajo `D:\dakinis-systems` | **PASS** — 25 roots |
| V2 | Matriz README/CONTRIBUTING/STATUS/roadmap/ARCH/SEC/OPS/ADR | **PASS** (existencia FS) |
| V3 | STATUS B6 = DEFERRED | **PASS** |
| V4 | STATUS System Health = LATER/DEFERRED | **PASS** (texto) |
| V5 | ADR-018 Estado Proposed | **PASS** |
| V6 | Contratos listados en `docs/contracts/` | **PASS** — 19 archivos |
| V7 | Coherencia Golden Path STATUS vs SYSTEMS | **WARN** |
| V8 | Coherencia LifeFlow madurez vs cutover | **WARN** |
| V9 | Hub porcelain vs System Health DEFERRED | **FAIL** coherencia local |
| V10 | SAFE FASE5 artifacts (CONTRIBUTING + roadmap/) knowledge/lifeflow/desktop/device-agent | **PASS** presentes |
| V11 | Re-ejecución smokes prod / cargo test / E2E IPC | **UNVERIFIED** (no ejecutados) |
| V12 | Alteración evidence / TEMP / P2 / código | **PASS** — no realizados |

---

## 10. Cambios documentales **propuestos** (requieren aprobación)

Ninguno aplicado salvo la creación de **este informe**.

### Lote F6-A — Orquestación (Engineering Hub) — recomendado primero

1. Añadir `docs/ROADMAP.md` canónico (NOW = piloto One; DEFERRED = B6 + System Health; LATER = Search worker, etc.) enlazado desde `docs/README.md` y STATUS.  
2. Añadir `CONTRIBUTING.md` en raíz orch o `docs/CONTRIBUTING.md` (dónde editar STATUS/SYSTEMS/contracts; prohibido evidence inventada; ADR Proposed vs Accepted).  
3. Unificar Golden Path en STATUS a: `Landing → Auth → Hub → One → valor → Billing`.  
4. Matizar fila LifeFlow en tabla servicios (madurez o nota cutover).  
5. Índice engineering: enlace a este informe FASE 6 + nota P2_RESILIENCE_PARTIAL / KEY_BACKUP_INDEPENDENT_PENDING.

### Lote F6-B — Solo cuando dirty funcional = 0 o autorización explícita

6. CONTRIBUTING stub Auth / Hub / Core / Billing / Internal → apuntan a docs canónicos orch + contrato JSON.  
7. **No** documentar System Health como feature; si se toca Hub docs, declarar WIP local UNVERIFIED / DEFERRED.  
8. Billing README: bloque visible **B6 DEFERRED**.

### Lote F6-C — SAFE ya tocados (commit futuro, no ahora)

9. Commit/PR documental knowledge, lifeflow, desktop, device-agent (README/CONTRIBUTING/roadmap) cuando el usuario lo pida.  
10. Commit/PR orch: contracts IPC + engineering reports + STATUS/SYSTEMS ya modificados en fases previas.

### Lote F6-D — Productos secundarios (después)

11. Messenger: CONTRIBUTING corto + link backlog engineering.  
12. StreamAutomator / Tabletop / Landing / AkoeNet: README “fuente de verdad de estado = docs/STATUS.md orch”.  
13. Experimentales: banner EXPERIMENTAL en README (ashen, nexus, settlement, os).

### Explicitamente **no** propuestos

- Eliminar TEMP / lotes A–B–C.  
- Accepted ADR-018.  
- Implementar o documentar System Health como delivered.  
- Activar Billing Live.  
- Resolver clave P2.  
- Vaciar plantillas ARCH/SEC/OPS por repo.

---

## 11. Lista de tareas pendientes

| # | Tarea | Bloqueo |
|---|-------|---------|
| T1 | Aprobar o rechazar lotes F6-A…D | Usuario |
| T2 | Aplicar F6-A tras aprobación | T1 |
| T3 | Autorizar repos BLOCKED uno a uno para F6-B | Usuario + dirty |
| T4 | Commits/PRs documentales SAFE + orch | Pedido explícito usuario |
| T5 | KEY_BACKUP_INDEPENDENT (5B.8) | Medio off C:/D: |
| T6 | Decisión humana DELETE lotes A/B/C | T5 + aprobación |
| T7 | Re-smoke circuit / gateway / Hub widgets (opcional) | Tiempo + credenciales |
| T8 | `cargo test` device-agent + registro evidence | Autorización runtime |
| T9 | Paridad contratos ↔ código (FASE futura) | — |
| T10 | ADR-018 revisión Accepted | Proceso ADR |
| T11 | Mantener D/E/KEEP; P2 frozen | Continuo |

---

## 12. Separación de estados globales (ecosistema)

| Plano | Estado FASE 6 |
|-------|----------------|
| **IMPLEMENTED** | Amplia superficie (Auth, Gateway, Hub Mi día, Core hospitality, Billing test, contratos, IPC agent, …) — según STATUS y código; no re-auditoría línea a línea |
| **DEPLOYED** | Afirmado en STATUS para varios servicios Railway/CF — **no re-confirmado** en FASE 6 |
| **VERIFIED** | Smokes/evidencias históricas citadas; **FASE 6 no añade nuevas verificaciones runtime** |
| **ACCEPTED** | ADRs previos; **ADR-018 no** |
| **DEFERRED** | Billing B6 · System Health · staging · Search worker ops · Resend live |
| **UNVERIFIED** | E2E IPC desktop · privacy.set Tauri · Knowledge/LifeFlow smokes esta sesión · paridad total contratos · System Health WIP Hub |

---

## 13. Condición de cierre FASE 6

| Criterio | ¿Cumple? |
|----------|----------|
| Informe creado en path pedido | **Sí** |
| Inventario + estados + contradicciones + propuestas | **Sí** |
| Ecosistema declarado completamente NORMALIZED | **No** (correcto: hay BLOCKED + gaps) |
| Sin eliminaciones / commits / push / P2 key work | **Sí** |
| Parada para aprobación de modificaciones | **Sí — aquí** |

**Siguiente paso esperado:** aprobación (total/parcial) de §10; hasta entonces no aplicar F6-A/B/C/D.
