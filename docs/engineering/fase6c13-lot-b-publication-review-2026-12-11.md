# F6-C.13 — Revisión de publicación del Lote B

**Fecha:** 2026-12-11 (entrega 2026-12-12)  
**Modo:** solo lectura · **sin** editar STATUS/README/SYSTEMS · **sin** rama/worktree/stage/commit/push/PR  
**Única escritura:** este informe (no existía previamente)

### Veredicto global

# **LOT_B_READY_WITH_WARNINGS**

Tras Lote A en `main`, hay un **subconjunto publicable** de Lote B si se curate explícitamente.  
**No** publicar el working tree completo de STATUS/README/SYSTEMS: mezcla F6-A con afirmaciones de puerta 8 + enlaces a `evidence/` y a IPC/archive **ausentes** de `origin/main`.

---

## 0. Anclas Git

| Ref | SHA |
|-----|-----|
| `origin/main` (fetch) | `79e44b76bf6ad6ee552eef76d85418f56c14dacc` |
| Branch original | `docs/focus-one-pilot` |
| HEAD original | `e7ce9de916cd09defe7205bded7b396ef9e0d8f3` |
| Lote A | PR #118 · F6-C.12 `AUDIT_PASS` |

### Diffstat (working tree vs `origin/main`)

| Archivo | Diffstat |
|---------|----------|
| `docs/STATUS.md` | ~87 líneas tocadas (28+/29− netas en cabecera; diff completo más amplio) |
| `docs/README.md` | 16 líneas (+/−) |
| `docs/SYSTEMS.md` | +18 líneas |
| **Total** | **3 files, 71 insertions(+), 50 deletions(−)** |

### Capas de cambio (no todo es FASE 6)

| Capa | Dónde | Contenido típico |
|------|-------|------------------|
| A — ya en `HEAD` focus | `origin/main...HEAD` STATUS | Fecha 8 dic · P0 One · reorden P0 · **tabla puerta 1–7 con ✅ + evidence** |
| B — solo WT dirty | `HEAD` → WT STATUS/README/SYSTEMS | Léxico **DEFERRED** · dual score → planos · Golden Path+Auth · ADR-018 · LifeFlow 🟡 · README Lote A · SYSTEMS layout/IPC |
| C — ya en `main` (Lote A) | — | ROADMAP, CONTRIBUTING, ADR-018, notas B6/Health |

**Base de revisión Lote B:** working tree actual vs `origin/main` (lo que se publicaría si se copiara sin curar).

---

## 1. Políticas (check)

| Política | ¿Respetada en el WT candidato? | Nota |
|----------|--------------------------------|------|
| ADR-018 Proposed | **Sí** (enlace; no dice Accepted) | «audit fmt adoptado parcial» OK si no se lee como Accepted |
| B6 / Stripe Live DEFERRED | **Sí** (aparcado→DEFERRED) | Alineado Lote A |
| System Health LATER/DEFERRED | **Sí** | No se presenta como producto |
| `/platform/health` ≠ System Health | **N/A** | No aparece en los tres candidatos |
| PILOT-071 no como validación cerrada | **Sí** | Solo «validación jornada real (PILOT-071)» pendiente |
| Sin TEMP/P2 internos / secrets | **Parcial** | SYSTEMS cita TEMP+archive; STATUS menciona «P2» (Overview/Activity) |
| Enlaces solo a publicados | **No** (STATUS/README/SYSTEMS) | Ver §3–5 |
| No alterar decisiones Lote A | **Sí** | Refuerza DEFERRED / Proposed |

---

## 2. `docs/README.md`

### Clasificación documento

**PUBLICATION_APPROVED_WITH_CHANGES**

### Diff (resumen)

- + filas índice: `ROADMAP.md`, `CONTRIBUTING.md`
- Contratos: HTTP → HTTP/IPC + enlace `desktop-agent-ipc.json`
- + fila `engineering/`
- Reglas: separar STATUS vs ROADMAP; Proposed≠Accepted; B6/Health DEFERRED; engineering vs evidence

### Clasificación por cambio

| Cambio | Clase | Aislable | Motivo |
|--------|-------|----------|--------|
| Enlaces ROADMAP + CONTRIBUTING | `PUBLIC_SAFE` | Sí | Existen en `origin/main` (Lote A) |
| Reglas STATUS/ROADMAP + Proposed≠Accepted + B6/Health DEFERRED | `PUBLIC_SAFE` | Sí | Alineado Lote A |
| Fila `engineering/` genérica | `NEEDS_REWORDING` | Sí | En main solo hay las 2 notas DEFERRED; no es índice de informes F6 |
| Enlace `desktop-agent-ipc.json` | `NEEDS_REWORDING` / defer Lote C | Sí | **Ausente** de `origin/main` → 404 |
| Mención `TEMP-*` en regla no versionar | `PUBLIC_SAFE` | Sí | Política pública habitual |

### Dependencias

- Ideal **junto** a Lote A (ya cumplido en main).
- Fila IPC → Lote C o omitir.
- Fila engineering → apuntar a notas B6/Health o texto «notas de política DEFERRED».

### Propuesta publicable (sin editar originales)

Publicar README con: filas ROADMAP/CONTRIBUTING + reglas DEFERRED/Proposed; **omitir** hipervínculo IPC (o «pendiente de contrato publicado»); **reword** engineering a las dos notas o «ver engineering/billing-b6… y hub-system-health…».

---

## 3. `docs/SYSTEMS.md`

### Clasificación documento

**PUBLICATION_APPROVED_WITH_CHANGES** (layout/IPC → decisión humana si se incluyen)

### Diff (resumen)

1. Sección **Árbol de repositorio (layout)** (+ tabla carpetas + Golden Path con Auth).
2. Filas catálogo: **Device Agent** + **Desktop** con enlace IPC.

### Clasificación por cambio

| Cambio | Clase | Aislable | Motivo |
|--------|-------|----------|--------|
| Golden Path `Landing → Auth → Hub → One → …` | `PUBLIC_SAFE` | Sí | Alinea ROADMAP Lote A; coherente con STATUS WT |
| Tabla layout (roles de carpetas) sin TEMP/archive | `PUBLIC_SAFE` (si se limpia procedencia) | Sí | Hechos de layout genéricos |
| Texto «snapshot TEMP…» + `docs/archive/2026-12-11/` | `INTERNAL_ONLY` | Sí (omitir frase) | Archive **no** en main; TEMP interno |
| Filas Device Agent / Desktop + `desktop-agent-ipc.json` | `NEEDS_HUMAN_DECISION` | Sí | Depende Lote C; Experimental OK, pero enlace 404 hoy |
| Nodo mermaid `System Health` | *(ya en main)* | — | No es cambio Lote B; no confundir con producto (STATUS DEFERRED lo aclara) |

### Dependencias

- Golden Path ↔ STATUS ↔ ROADMAP.
- Filas Desktop/IPC ↔ Lote C.
- No publicar path archive.

### Propuesta publicable

Layout **sin** procedencia TEMP/archive + Golden Path Auth.  
**Omitir** filas Device/Desktop hasta Lote C, **o** publicar filas sin hipervínculo al JSON.

---

## 4. `docs/STATUS.md`

### Clasificación documento

**NEEDS_HUMAN_DECISION** (WT completo) · subconjunto léxico F6-A = `PUBLICATION_APPROVED_WITH_CHANGES` si se curate

### Diff vs `origin/main` — grupos

#### G1 — Alineación Lote A / léxico (mayormente WT dirty)

| Cambio | Clase |
|--------|-------|
| Link `ROADMAP.md` en cabecera | `PUBLIC_SAFE` |
| B6 «aparcado»/deuda → **DEFERRED** (tablas, Done, R3, residual) | `PUBLIC_SAFE` |
| System Health → **LATER/DEFERRED** (backlog, Core, Hub) | `PUBLIC_SAFE` |
| Dual score % → «Lectura de estado» planos verificables + nota histórica % | `PUBLIC_SAFE` |
| Golden Path + **Auth** · link SYSTEMS | `PUBLIC_SAFE` |
| LifeFlow 🟢→🟡 · E2E **UNVERIFIED** | `PUBLIC_SAFE` (más honesto) |
| Link ADR-018 + «audit fmt adoptado parcial» | `PUBLIC_SAFE` si se deja claro Proposed (ADR en main) |
| PILOT-071 como ítem pendiente de jornada | `NEEDS_REWORDING` | ID interno; no afirma cierre — OK semántica |

#### G2 — Afirmaciones operativas / endpoints (WT)

| Cambio | Clase |
|--------|-------|
| Gateway → evidence `gateway-routes-20261211.txt` | `UNVERIFIED` *para publicar ahora* | Archivo **no** en main |
| Billing `GET /v1/admin/discrepancies` | `NEEDS_HUMAN_DECISION` | Endpoint admin; ¿exponer en STATUS público? |
| Hub «clear ephemeral 401» | `NEEDS_REWORDING` | Detalle smoke; sin evidence en main |
| «Overview/Activity = P2» | `NEEDS_REWORDING` | Jerga P2 interna |

#### G3 — Prioridades P0 + producto (mezcla HEAD + WT)

| Cambio | Clase |
|--------|-------|
| Producto activo P0 / capa C humana | `PUBLIC_SAFE` | Alineado ROADMAP |
| «Plataforma/ciclo de vida = código cerrado; queda evidencia» | `NEEDS_REWORDING` | Puede sobre-afirmar; matizar |
| P0 ítems 1–5 (capa B ✅, export workspace ✅, export/wipe ✅) | `NEEDS_HUMAN_DECISION` | Hechos de código vs evidencia; parte ya en HEAD focus |

#### G4 — Tabla puerta 8 condiciones (HEAD + WT) — **bloque principal**

WT/HEAD marcan condiciones 1–7 con ✅/🟡 y citan muchos `docs/evidence/*.txt` **que no están en `origin/main`** (main solo tiene `evidence/README.md` + `one-jornada-20261207.txt`).

| Aspecto | Clase |
|---------|-------|
| Publicar tabla puerta tal cual (con links evidence) | `PUBLICATION_BLOCKED` / `INTERNAL_ONLY` hasta publicar evidence o quitar links |
| Afirmar ✅ aislamiento/RBAC/restore/etc. sin evidence en el mismo PR | `UNVERIFIED` *en el repo público* |
| Condición 8 «no PASS hasta suplente» | Más prudente; aún cita evidence local |
| Dejar texto **main** de puerta (pendiente genérico) + solo léxico DEFERRED fuera | `PUBLIC_SAFE` vía curado |

**Evidencias enlazadas en STATUS WT y ausentes de `origin/main` (muestra):**  
`gateway-routes-20261211.txt`, `isolation-export-20261210.txt`, `search-ab-isolation-20261210.txt`, `rbac-role-20261210.txt`, `auth-h2-combo-…`, `secret-rotation-jwt-e2e-…`, `billing-webhook-*-20261210.txt`, `restore-20261210-fresh.md`, `audit-supabase-free-…`, `puerta8-sole-operator-…`, más las de capa HEAD (`auth-session-revoke-…`, `secret-rotation-service-key-…`, `audit-app-…`, `audit-railway-…`).

### Qué se puede aislar sin el resto

| Paquete curado sugerido | Incluye | Excluye |
|-------------------------|---------|---------|
| **B-lite (recomendado)** | G1 léxico DEFERRED + planos + Golden Path Auth + LifeFlow 🟡 + link ROADMAP/ADR-018 | Toda G4 con filenames evidence; G2 links rotos; P2; discrepancias admin si no se quiere |
| **B-full** | WT entero | Requiere PR paralelo de evidence seleccionada + Lote C si IPC en otros docs |

### Dependencias STATUS

- ROADMAP / ADR-018 / notas B6-Health: **ya en main**.
- SYSTEMS Golden Path Auth: conviene publicar SYSTEMS (parcial) en el mismo lote curado.
- Evidence: **fuera** de Lote B salvo autorización aparte.
- README: independiente si se curate IPC.

---

## 5. Coherencia cruzada

| Tema | STATUS WT | README WT | SYSTEMS WT | Lote A / main |
|------|-----------|-----------|------------|---------------|
| B6 DEFERRED | Sí | Sí | — | Sí |
| System Health DEFERRED | Sí | Sí | Nodo SH histórico en mermaid (main) | Nota Health DEFERRED |
| Golden Path + Auth | Sí | — | Sí (nuevo) | ROADMAP sí |
| ADR-018 | Enlace | Proposed≠Accepted | — | Proposed en main |
| LifeFlow madurez | 🟡 UNVERIFIED | — | — | main aún 🟢 — B-lite corrige |
| engineering/ | — | Índice genérico | — | Solo 2 notas |
| IPC | — | Link | Filas + link | **No** en main |

Contradicción principal si se publica WT STATUS sin evidence: **STATUS afirmaría PASS con links 404**.

---

## 6. Propuesta de contenido publicable (texto guía — no aplicado)

### README (curado)

- Mantener filas ROADMAP + CONTRIBUTING y reglas 1–9 con DEFERRED/Proposed.
- Contratos: «HTTP / IPC» **sin** enlace al JSON, o «IPC: pendiente de publicación del contrato».
- Engineering: enlazar solo  
  `engineering/billing-b6-deferred-2026-12-11.md` y  
  `engineering/hub-system-health-deferred-2026-12-11.md`.

### SYSTEMS (curado)

```markdown
## Árbol de repositorio (layout)

| Carpeta | Rol |
| … platform/ apps/ packages/ infrastructure/ docs/ … |

Golden path: Landing → Auth → Hub → One → uso → Billing.
```

Omitir procedencia TEMP/archive. Omitir filas Device/Desktop hasta Lote C.

### STATUS (B-lite)

- Aplicar solo G1 (DEFERRED, planos, Golden Path Auth, LifeFlow 🟡, ROADMAP, System Health, ADR-018 pendiente).
- **No** traer filas puerta 1–8 del WT/HEAD que citan evidence no publicada; conservar redacción de `origin/main` para esa tabla **o** resumen sin filenames («ensayos registrados localmente; no publicados en este PR»).
- Evitar «P2», links gateway-routes, y endpoints admin salvo decisión explícita.
- PILOT-071 → «validación de jornada real del piloto» (sin código interno) si se publica.

---

## 7. Autorizaciones posteriores requeridas

1. **¿Publicar evidence de puerta 8 en un lote aparte?** (sí/no + lista exacta de archivos).  
2. **¿Incluir en STATUS los ✅ de condiciones 1–7** solo tras (1)?  
3. **¿Exponer `GET /v1/admin/discrepancies` y smokes Hub (ephemeral 401) en STATUS público?**  
4. **¿SYSTEMS: layout solo vs layout+Device/Desktop?** (Desktop implica Lote C).  
5. **¿README: IPC ahora (con Lote C) o más tarde?**  
6. **¿Aprobar paquete B-lite sin puerta/evidence** para curated worktree?

---

## 8. Veredictos por documento

| Documento | Veredicto |
|-----------|-----------|
| `README.md` | **PUBLICATION_APPROVED_WITH_CHANGES** |
| `SYSTEMS.md` | **PUBLICATION_APPROVED_WITH_CHANGES** |
| `STATUS.md` | **NEEDS_HUMAN_DECISION** (WT completo); B-lite → **PUBLICATION_APPROVED_WITH_CHANGES** tras curado |

### Global

**LOT_B_READY_WITH_WARNINGS** — apto para preparar worktree curado **solo** tras:

- decisión humana §7 (mínimo: B-lite vs B-full+evidence), y  
- remediación de enlaces rotos (IPC, archive, evidence) en el paquete elegido.

**No** `LOT_B_READY_FOR_CURATED_WORKTREE` puro: STATUS WT no es publicable íntegro.  
**No** `LOT_B_BLOCKED`: existe camino B-lite claro alineado con Lote A.

---

## 9. Restricciones respetadas

Sin editar STATUS/README/SYSTEMS. Sin rama/worktree nuevos. Sin stage/commit/push/PR/merge. Sin checkout/reset/rebase/clean. Sin TEMP/P2/archive/evidence tocados. Sin correcciones in-place.

**Parada:** informe listo para revisión humana.
