# Deuda técnica — Dakinis (estructura / producto)

> **Vigente** · 16 dic 2026 · no sustituye [`STATUS.md`](./STATUS.md) ni [`ROADMAP.md`](./ROADMAP.md)  
> Objetivo: dejar **explícito** qué no se implementa ahora y qué sí se puede atacar en estructura/código.  
> **STRUCT S1–S14 cerrado** (16 dic 2026). No reabrir como lote activo. ≠ #C1 ≠ #B1.

## Política

| Clase | Acción ahora |
|-------|----------------|
| **DEBT-CLIENT** | No implementar cierre humano de piloto / onboarding comercial |
| **DEBT-BILLING** | No implementar Billing E2E Live (B6) ni Stripe Live comercial |
| **STRUCT** | **Cerrado** S1–S14 (16 dic) — constancia en TECH-DEBT/STATUS/evidence; no nuevo lote grande |
| **P1-LATER** | UX transversal, Search/Knowledge plenos, etc. — backlog, **no** trabajo activo de esta pasada |

---

## DEBT-CLIENT — Clientes / piloto

| ID | Ítem | Por qué es deuda | Desbloqueo |
|----|------|------------------|------------|
| C1 | Copérnico **capa C** (feedback owner + autonomía) | Humano; no automatizable en código | Owner + jornada sin asistencia |
| C2 | Jornada operativa real sin soporte Dakinis | Validación de producto | Tras C1 |
| C3 | Seed Calle Brava / 2º negocio | Puerta 8 + B6 | No abrir 2º negocio sin evidence |
| C4 | Dominios CF + Google Workspace (Calle Brava / Ármala) | Comercial / contratación | Runbook `google-workspace-domains` |

**Regla agentes:** no inventar resultados de piloto; no marcar C1–C2 como done sin evidencia humana.

---

## DEBT-BILLING — Cobro Live

| ID | Ítem | Por qué es deuda | Desbloqueo |
|----|------|------------------|------------|
| B1 | **Billing E2E Live (B6)** | Política STATUS/ROADMAP DEFERRED | Cliente de pago real + desbloqueo explícito |
| B2 | Checkout → webhook → plan Core → degrade/restore en Live | Depende B1 | `RUNBOOKS/billing-e2e.md` |
| B3 | Portal Hub `/admin` plan Live | Depende B1 | — |
| B4 | Tratar `billing.json` `status=production` como “vendible” | Confusión de planos | Ver `contracts/README.md` — production ≠ Live |

**Modo test / dry-run:** permitido y ya en código (STATUS). No confundir con B1.

**StreamAutomator Stripe propio:** circuito **aparte**; no es B6. No unificar cobro SA→Billing platform en esta pasada.

---

## STRUCT — Hecho (16 dic 2026) · **cerrado**

| ID | Ítem | Estado |
|----|------|--------|
| S1 | `docs/TECH-DEBT.md` (este archivo) | ✅ |
| S2 | `docs/contracts/README.md` — vocabulario status | ✅ |
| S3 | Notas `status`/deuda en contratos platform + productos | ✅ |
| S4 | Eng Hub → enlace SoT (no 2ª arquitectura) | ✅ |
| S5 | Mirror DES: regla no-editar (`packages/` + `dakinis-shared`) | ✅ |
| S6 | Script `scripts/smoke-f0-coherence.ps1` + evidence F0 | ✅ |
| S7 | Audit legal sync → `engineering/legal-sync-audit-2026-12-16.md` | ✅ (L5 diagnosticado; sync cuerpos = LATER) |
| S8 | AkoeNet SoT: client ACTIVE · monorepo HISTORICAL banners | ✅ |
| S9 | Creative Campaign-01 `CANONICAL.md` → `Campaign-01-FINAL-launch` | ✅ |
| S10 | `scripts/audit-des-mirror.ps1` + punteros ROADMAP/DOC-STANDARDS/evidence | ✅ |
| S11 | Links docs rotos (gateway path, RUN-ORDER, sales ANALYSIS/KPIS, eng self-links) | ✅ 16 dic |
| S12 | Banners AkoeNet root+legal · creative CANONICAL/FINAL SUPERSEDED · Eng Hub links SoT | ✅ 16 dic |
| S13 | `packages/README` orchestration extras · audit lista extras + evidence timestamped | ✅ 16 dic |
| S14 | `generate-docs-catalog.ps1` (headers #{1,6}, evidence no-overwrite) · STATUS header 16 dic · cierre docs | ✅ 16 dic |

### Precisiones de cierre (no reinterpretar)

| Tema | Significa | No significa |
|------|-----------|--------------|
| **Link check PASS** | **0 enlaces relativos Markdown rotos dentro del alcance inspeccionado** (`catalog-links-*`, script `-CheckLinks`) | Validación de anchors `#…`, HTML `<a>`, reference-style `[id]:`, URLs externas, ni destinos fuera del alcance del script (excluye TEMP*/archive/ según script) |
| **Auditoría DES** | Extras documentados en `packages/README` §B + reportados por `audit-des-mirror.ps1` | Sync/migración a `dakinis-shared`. **Decisión de este lote: no migrar** extras a shared |

### Backlog anterior resuelto (lista de 12 leftovers — **archivada**)

No son tareas abiertas. Mapa exploración → cierre:

| # | Leftover (exploración) | Cierre |
|---|------------------------|--------|
| 1 | Gateway links `ARCHITECTURE` / `rules` (+ ADR-003 · `media-api`) | **Resuelto** (S11) |
| 2 | `RUN-ORDER` → provision SQL path | **Resuelto** (S11) |
| 3 | `sales/ANALYSIS.md` (sync o stub) | **Resuelto** (S11) |
| 4 | `company/KPIS.md` para STRATEGY | **Resuelto** (S11) |
| 5 | Banner HISTORICAL `AkoNet/README.md` | **Resuelto** (S12) |
| 6 | Banner HISTORICAL `AkoNet/docs/legal/README.md` | **Resuelto** (S12) |
| 7 | Creative `CANONICAL` + SUPERSEDED `FINAL/` | **Resuelto** (S12) |
| 8 | Eng Hub links SoT + Capas congeladas | **Resuelto** (S12) |
| 9 | fase6c7 `./engineering/` self-links | **Resuelto** (S11) |
| 10 | STATUS header coherencia 16 dic | **Resuelto** (S14) |
| 11 | Documentar extras orchestration en `packages/README` | **Documentado** (S13) — sin migrar a shared |
| 12 | Ampliar `audit-des-mirror.ps1` (extras no-DES) | **Ampliado** (S13) |

---

## P1-LATER (backlog — no trabajo activo)

| ID | Ítem | Ref |
|----|------|-----|
| L1 | Search worker + pgvector | STATUS · `search.json` scaffold |
| L2 | Knowledge ingest masivo | `knowledge.json` scaffold |
| L3 | Notifications Resend live | `notifications.json` scaffold |
| L4 | UX transversal profunda; **migración** extras mirror→shared (documentar ≠ migrar; no migrar en lote STRUCT) | TEMP §13 · packages README §B · audit extras |
| L5 | Sync legal-base ↔ copias producto | TEMP catálogo §0.3 |
| L6 | ADR-018 Accepted (execution context async) | Proposed ≠ Accepted |
| L7 | System Health Hub unificado | DEFERRED explícito |
| L8 | AkoeNet Assistant full (≠ event bridge) | scaffold_with_event_bridge |

---

## Cómo citar

En PRs / TEMP / agentes: `TECH-DEBT#B1` o `TECH-DEBT#C1`.  
STRUCT cerrado: `TECH-DEBT` STRUCT S1–S14.  
Hechos de madurez siguen en STATUS; este archivo solo clasifica **deuda deliberada**.
