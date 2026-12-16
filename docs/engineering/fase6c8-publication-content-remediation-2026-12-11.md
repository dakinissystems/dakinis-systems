# FASE 6-C.8 — Remediación de contenido público Lote A

**Fecha:** 2026-12-11  
**Modo:** edición limitada a 3 archivos autorizados · **sin** rama / worktree / stage / commit / push / PR  
**Origen:** ajustes F6-C.7 (`fase6c7-public-documentation-review-2026-12-11.md`)

### Veredicto

# **REMEDIATION_PASS**

Exactamente **cinco** ajustes aplicados. Notas B6 y System Health intactas. Políticas ADR-018 Proposed / B6 DEFERRED / System Health DEFERRED sin cambio de decisión. Sin rama curada ni publicación.

---

## 1. Ajustes aplicados (5/5)

| # | Archivo | Ajuste | Estado |
|---|---------|--------|--------|
| 1 | `docs/ROADMAP.md` | Bloque contención P2/TEMP/lotes/`engineering/` → redacción pública + enlaces B6/Health | Aplicado |
| 2 | `docs/CONTRIBUTING.md` | Regla 8 → material temporal / archivo privado | Aplicado |
| 3 | `docs/CONTRIBUTING.md` | Celda `engineering/` → enlaces directos a notas B6 y System Health (no índice interno) | Aplicado |
| 4 | `docs/adr/ADR-018-execution-context.md` | «TEMP consolidación» → «borrador previo» | Aplicado |
| 5 | `docs/adr/ADR-018-execution-context.md` | Consecuencia System Health → futuro condicional + DEFERRED explícito | Aplicado |

---

## 2. Archivos intactos (verificado)

| Path | Resultado |
|------|-----------|
| `docs/engineering/billing-b6-deferred-2026-12-11.md` | Sin edición en C.8 |
| `docs/engineering/hub-system-health-deferred-2026-12-11.md` | Sin edición en C.8 |
| `docs/STATUS.md` / `SYSTEMS.md` / `README.md` | No tocados en C.8 (pueden figurar `M` en WT por trabajo previo F6-A) |
| Contratos JSON / desktop-agent IPC | No tocados |
| `docs/evidence/**` · `docs/archive/**` · TEMP · P2 | No tocados |

**Diff de remediación C.8:** limitado a los tres archivos autorizados (`ROADMAP`, `CONTRIBUTING`, `ADR-018`).

---

## 3. Validación de políticas

| Política | Comprobación |
|----------|--------------|
| ADR-018 **Proposed** ≠ Accepted | Cabecera intacta; sin aceptación |
| B6 **DEFERRED** | Nota B6 intacta; ROADMAP DEFERRED + enlace; CONTRIBUTING regla 4 |
| System Health **LATER/DEFERRED** | Nota Health intacta; ROADMAP; ADR consecuencia reitera DEFERRED |
| NOW/NEXT/LATER/DEFERRED One | ROADMAP prioridades de One sin cambio |

---

## 4. Sensibilidad / referencias internas

Escaneo post-remediación en los cinco docs del Lote A: **sin** `P2_RESILIENCE_*`, `KEY_BACKUP_*`, lotes A/B/C/D/E/KEEP, «TEMP consolidación», «backup de clave», ni «FASE 5B» en el bloque remedado.

Enlaces genéricos a ``engineering/`` (path relativo incorrecto desde docs raíz) eliminados de ROADMAP y de la tabla «Dónde editar qué» de CONTRIBUTING; sustituidos por paths a las dos notas públicas.

*(CONTRIBUTING sigue mencionando `engineering/` en la tabla de evidencias como contraste proceso≠smoke — no como índice de informes.)*

---

## 5. Enlaces (Lote A conjunto)

| Destino | ROADMAP | CONTRIBUTING | Notas | ADR-018 |
|---------|---------|--------------|-------|---------|
| `STATUS` / `SYSTEMS` (main) | sí | sí | B6→STATUS | — |
| CONTRIBUTING / ROADMAP (Lote A) | sí | sí | — | — |
| `billing-b6-deferred-…` | sí | sí | self | — |
| `hub-system-health-deferred-…` | sí | sí | self | — |
| `ADR-018-…` | sí (tabla DEFERRED) | — | — | self |

Publicar los cinco paths juntos sigue siendo el requisito de no-404.

---

## 6. Restricciones respetadas

- Sin cambio de rama, worktree, stage, commit, push ni PR.
- Sin alterar decisiones arquitectónicas del ADR (solo redacción TEMP/Health).
- Sin crear rama curada ni publicar.

---

## 7. Siguiente (no ejecutado)

Rama curada Lote A desde `origin/main` tras autorización explícita (F6-C.6 plan).
