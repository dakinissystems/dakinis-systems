# Engineering Hub — planning & normalization

Documentos de **proceso de ingeniería** (inventarios, planes de normalización documental).  
No son evidencias de smoke/prod: esas viven en [`../evidence/`](../evidence/).

| Documento | Rol |
|-----------|-----|
| [doc-normalization-inventory-2026-12-11.md](./doc-normalization-inventory-2026-12-11.md) | FASE 0 — inventario de repos |
| [doc-normalization-fase1-fase2-2026-12-11.md](./doc-normalization-fase1-fase2-2026-12-11.md) | FASE 1–2 — diagnóstico + propuesta |
| [doc-normalization-fase3-report-2026-12-11.md](./doc-normalization-fase3-report-2026-12-11.md) | FASE 3 — informe de ejecución |
| [doc-normalization-fase4-validation-2026-12-11.md](./doc-normalization-fase4-validation-2026-12-11.md) | FASE 4 — validación |
| [doc-normalization-fase5-report-2026-12-11.md](./doc-normalization-fase5-report-2026-12-11.md) | FASE 5 — remediación |
| [fase6-global-documentation-readiness-2026-12-11.md](./fase6-global-documentation-readiness-2026-12-11.md) | FASE 6 — readiness documental global (auditoría) |
| [fase6a-execution-2026-12-11.md](./fase6a-execution-2026-12-11.md) | FASE 6A — ejecución lote F6-A (Engineering Hub) |
| [temp-cleanup-plan-2026-12-11.md](./temp-cleanup-plan-2026-12-11.md) | Plan TEMP (sin borrado definitivo) |
| [temp-cleanup-final-review-2026-12-11.md](./temp-cleanup-final-review-2026-12-11.md) | Revisión final pre-borrado (aprobación humana) |
| [temp-migration-archive-report-2026-12-11.md](./temp-migration-archive-report-2026-12-11.md) | FASE 5B.1 — migrate + archive |
| [temp-migration-final-readiness-2026-12-11.md](./temp-migration-final-readiness-2026-12-11.md) | FASE 5B.2 — cierre migrate + readiness DELETE |
| [temp-migration-security-batch-readiness-2026-12-11.md](./temp-migration-security-batch-readiness-2026-12-11.md) | FASE 5B.3 — seguridad archive + fichas A/B/C |
| [temp-archive-containment-recoverability-2026-12-11.md](./temp-archive-containment-recoverability-2026-12-11.md) | FASE 5B.4 — contención + recovery |
| [temp-archive-final-disposition-2026-12-11.md](./temp-archive-final-disposition-2026-12-11.md) | FASE 5B.5 — disposición final (sin DELETE) |
| [temp-archive-human-disposition-decision-2026-12-11.md](./temp-archive-human-disposition-decision-2026-12-11.md) | Decisión humana post-5B.5 (P2 pendiente) |
| [temp-archive-private-preservation-2026-12-11.md](./temp-archive-private-preservation-2026-12-11.md) | FASE 5B.6 — P2 local cifrado verificado |
| [temp-archive-resilience-final-2026-12-11.md](./temp-archive-resilience-final-2026-12-11.md) | FASE 5B.7 — clave offline + redundancia física |
| [temp-archive-key-independent-backup-2026-12-11.md](./temp-archive-key-independent-backup-2026-12-11.md) | FASE 5B.8 — clave independiente (**KEY_BACKUP_INDEPENDENT_PENDING**) |
| [session-rollup-extract-2026-12-11.md](./session-rollup-extract-2026-12-11.md) | Extracto rollup (no narrativa completa) |
| [h4-h8-consolidation-snapshot-2026-12-10.md](./h4-h8-consolidation-snapshot-2026-12-10.md) | Snapshot H1–H8 histórico |
| [audit-evidence-crosswalk-2026-12-11.md](./audit-evidence-crosswalk-2026-12-11.md) | Crosswalk TEMP↔evidence |
| [tmp-readmes-extract-2026-12-11.md](./tmp-readmes-extract-2026-12-11.md) | Extracto `.tmp-readmes` |
| [messenger-product-backlog-from-temp-2026-12-11.md](./messenger-product-backlog-from-temp-2026-12-11.md) | Backlog Messenger (sin legal) |
| [backlog-recommendations-from-temp-2026-12-11.md](./backlog-recommendations-from-temp-2026-12-11.md) | Recomendaciones extraídas (no ADR) |
| [messenger-legal-drafts-note-2026-12-11.md](./messenger-legal-drafts-note-2026-12-11.md) | Puntero a archive legal Messenger |
| [historical-temp-pointers-2026-12-11.md](./historical-temp-pointers-2026-12-11.md) | Mapa ID → archive |
| [billing-b6-deferred-2026-12-11.md](./billing-b6-deferred-2026-12-11.md) | B6 DEFERRED + condiciones de desbloqueo |
| [hub-system-health-deferred-2026-12-11.md](./hub-system-health-deferred-2026-12-11.md) | System Health Hub = LATER/DEFERRED |
| [legal-sync-audit-2026-12-16.md](./legal-sync-audit-2026-12-16.md) | Audit legal base ↔ productos (TECH-DEBT L5) |
| [des-mirror-audit-2026-12-16.md](./des-mirror-audit-2026-12-16.md) | Audit DES shared vs packages mirror (L4 · documentar ≠ migrar) |
| [`../TECH-DEBT.md`](../TECH-DEBT.md) | Deuda deliberada · **STRUCT S1–S14 cerrado** 16 dic |

### Cierre STRUCT (16 dic 2026)

| Artefacto | Rol |
|-----------|-----|
| [`../TECH-DEBT.md`](../TECH-DEBT.md) STRUCT S1–S14 + lista-12 archivada | Constancia de cierre (≠ #C1 ≠ #B1) |
| [`../evidence/struct-s1-s14-close-20261216.txt`](../evidence/struct-s1-s14-close-20261216.txt) | Evidence de cierre + hung search = no evidence |
| [`../evidence/catalog-links-20261216-021917Z.txt`](../evidence/catalog-links-20261216-021917Z.txt) | Link check PASS (alcance script) |
| TEMP estructura §17 | Hecho vs 4 pendientes menores (siguiente ciclo) |

No duplicar SYSTEMS/ARCHITECTURE aquí.

### Contención TEMP / P2 (estado 2026-12-11)

| Clave | Valor |
|-------|-------|
| **P2_RESILIENCE** | **PARTIAL** (ciphertext D:+C: · clave en C: · sin backup independiente off C:/D:) |
| **KEY_BACKUP_INDEPENDENT** | **PENDING** |
| TEMP DELETE A/B/C · D · E · KEEP | Sin autorización · intactos |
| P2 private store | Congelado — no resolver clave en FASE 6 |

Archive histórico: [`../archive/`](../archive/) (no SoT).  
Canónicos: [`STATUS`](../STATUS.md) · [`ROADMAP`](../ROADMAP.md) · [`CONTRIBUTING`](../CONTRIBUTING.md) · [`SYSTEMS`](../SYSTEMS.md) · [`DOC-STANDARDS`](../DOC-STANDARDS.md) · [`../contracts/`](../contracts/).
