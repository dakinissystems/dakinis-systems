# F6-B.7 — Plan de corrección de portabilidad documental

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **único archivo escrito:** este informe  
**Base:** [`fase6b6-cross-repository-contributing-audit-2026-12-11.md`](./fase6b6-cross-repository-contributing-audit-2026-12-11.md)  
**Repo canónico orch:** `https://github.com/dakinissystems/dakinis-systems`  
**Restricciones:** sin modificar CONTRIBUTING/README/Hub docs · sin commits/push/publicación · sin código/contratos/evidence/TEMP/P2  

### Veredicto

# **PARTIALLY_READY**

Se pueden proponer ya URLs absolutas GitHub (`blob/main/…`) para destinos **ya en `origin/main`**.  
Los enlaces a ROADMAP, CONTRIBUTING orch, ADR-018 y notas engineering **dependen de publicación previa (F6-C u otra autorización)** — no inventar que estén publicados.

---

## Convención de URL propuesta

Patrón (alineado con README de servicio / knowledge):

```text
https://github.com/dakinissystems/dakinis-systems/blob/main/<ruta-desde-raíz-orch>
```

Ejemplo: `docs/STATUS.md` →  
`https://github.com/dakinissystems/dakinis-systems/blob/main/docs/STATUS.md`

**No** usar `../../docs/` en CONTRIBUTING de repos de servicio si el objetivo es portabilidad en clone standalone.

---

## 1. Enlaces a destinos **ya en `origin/main`**

Confirmado vía `git cat-file -e origin/main:<path>` (2026-12-11). Repo canónico: **dakinissystems/dakinis-systems**.

| Ruta exacta | En `origin/main` | URL absoluta propuesta | Sensibilidad | ¿Info restringida? |
|-------------|------------------|------------------------|--------------|--------------------|
| `docs/STATUS.md` | **Sí** | `…/blob/main/docs/STATUS.md` | **PUBLICABLE** (ya público) | No secretos en enlace; STATUS es SoT operativo público del repo |
| `docs/SYSTEMS.md` | **Sí** | `…/blob/main/docs/SYSTEMS.md` | **PUBLICABLE** | Mapa de sistemas; sin secretos en path |
| `docs/contracts/auth.json` | **Sí** | `…/blob/main/docs/contracts/auth.json` | **PUBLICABLE** | Contrato HTTP; sin claves |
| `docs/contracts/core-api.json` | **Sí** | `…/blob/main/docs/contracts/core-api.json` | **PUBLICABLE** | Idem |
| `docs/contracts/billing.json` | **Sí** | `…/blob/main/docs/contracts/billing.json` | **PUBLICABLE** | Idem |
| `docs/contracts/internal-api.json` | **Sí** | `…/blob/main/docs/contracts/internal-api.json` | **PUBLICABLE** | S2S surface; sin service keys en JSON típico |
| `docs/contracts/hub.json` | **Sí** | `…/blob/main/docs/contracts/hub.json` | **PUBLICABLE** | Idem |

**Acción ahora (tras autorización de remediación de enlaces, no F6-C):** sustituir `../../docs/<…>` → URL `blob/main` anterior en los cinco CONTRIBUTING.  
**Nota:** working tree local puede tener STATUS/SYSTEMS dirty respecto a `main`; la URL apunta al **contenido publicado**, no al dirty local.

`./README.md` permanece relativo local (`LOCAL_VALID` / `REMOTE_VALID` del propio servicio) — **no** requiere cambio.

---

## 2. Enlaces **pendientes de publicación**

Destinos referenciados por CONTRIBUTING que **no** están en `origin/main` (local `??` / untracked). **No** afirmar URL live.

| Documento | Ruta local | En `origin/main` | URL futura (solo tras publish) | Usado por |
|-----------|------------|------------------|--------------------------------|-----------|
| ROADMAP | `docs/ROADMAP.md` | **No** | `…/blob/main/docs/ROADMAP.md` | billing, internal, hub |
| CONTRIBUTING orch | `docs/CONTRIBUTING.md` | **No** | `…/blob/main/docs/CONTRIBUTING.md` | auth, core, billing, internal, hub |
| ADR-018 | `docs/adr/ADR-018-execution-context.md` | **No** | `…/blob/main/docs/adr/ADR-018-execution-context.md` | auth, core |
| Nota Billing B6 | `docs/engineering/billing-b6-deferred-2026-12-11.md` | **No** | `…/blob/main/docs/engineering/billing-b6-deferred-2026-12-11.md` | billing |
| Nota System Health | `docs/engineering/hub-system-health-deferred-2026-12-11.md` | **No** | `…/blob/main/docs/engineering/hub-system-health-deferred-2026-12-11.md` | internal, hub |
| Otros engineering (índice, F6-*, TEMP/P2 reports) | `docs/engineering/**` | **No** (árbol) | n/a para estos CONTRIBUTING | no enlazados por los cinco |

Hasta publicación: **no** corregir CONTRIBUTING apuntando a `blob/main/…` de estos paths (404). Opciones temporales (requieren autorización explícita de remediación):

1. Enlazar solo a **STATUS** / **ROADMAP sección vía STATUS** ya publicado (p. ej. B6/Health ya nombrados en STATUS `main`).  
2. Dejar el enlace relativo monorepo + nota «solo checkout monorepo» hasta F6-C.  
3. Publicar el doc (F6-C / PR docs) y **después** poner URL absoluta.

---

## 3. Revisión de publicación pública (pendientes)

Clasificación **sin** copiar contenido sensible. Criterios: ¿ya encaja en repo público orch? ¿expone ops internas, rutas de máquina, claves, P2?

| Documento | Clasificación | Sensible (resumen) | Recomendación |
|-----------|---------------|--------------------|---------------|
| `docs/ROADMAP.md` | **PUBLICABLE** con **revisión** | Prioridades producto; menciona contención TEMP/P2 a alto nivel (sin material de clave) | **Revisar** una pasada → **publicar** en orch si se acepta F6-A en PR; alternativa: recortar bloque P2 a “ver engineering interno” |
| `docs/CONTRIBUTING.md` | **PUBLICABLE** | Reglas docs; TEMP/P2 como política; no secretos | **Publicar** tras PR docs |
| `docs/adr/ADR-018-…` | **PUBLICABLE** | Contrato Proposed de ejecución; sin secretos | **Publicar** (Proposed explícito) |
| `docs/engineering/billing-b6-deferred-…` | **PUBLICABLE** | Política DEFERRED; condiciones sin valores de claves | **Publicar** (refuerza B6) |
| `docs/engineering/hub-system-health-deferred-…` | **PUBLICABLE** | Política DEFERRED; sin endpoints secretos | **Publicar** |
| `docs/engineering/README.md` + informes F6 / TEMP / P2 | **INTERNAL** (varios) → algunos **CONFIDENTIAL** | Informes de proceso; P2/resilience pueden citar ubicaciones de archive/clave | **No publicar** lote completo a ciegas; índice engineering: **revisar**; reports P2/key paths: **mantener privado** / no enlazar desde CONTRIBUTING de servicios |
| `docs/evidence/**` | **INTERNAL** / **SECURITY_RESTRICTED** (caso a caso) | Evidencias de prueba; posibles IDs/ops | **No** enlazar desde CONTRIBUTING de plataforma (ninguno lo hace hoy — correcto) |
| `docs/archive/**` | **CONFIDENTIAL** / restringido | Histórico TEMP | **No publicar** / no enlazar |

**Ningún CONTRIBUTING de servicio debe enlazar evidence, archive ni informes P2.**

---

## 4. Propuesta de corrección por CONTRIBUTING

Leyenda acción:

- **NOW** — corregible tras autorización de remediación de enlaces (destino ya en `main`).  
- **AFTER_PUBLISH (F6-C+)** — requiere publicar el destino en orch primero.  
- **KEEP** — no cambiar.

### Auth

| Enlace actual | Destino GitHub propuesto | Publicación | Sensibilidad | Acción |
|---------------|--------------------------|-------------|--------------|--------|
| `../../docs/STATUS.md` | `…/blob/main/docs/STATUS.md` | En main | PUBLICABLE | **NOW** |
| `../../docs/SYSTEMS.md` | `…/blob/main/docs/SYSTEMS.md` | En main | PUBLICABLE | **NOW** |
| `../../docs/contracts/auth.json` | `…/blob/main/docs/contracts/auth.json` | En main | PUBLICABLE | **NOW** |
| `../../docs/CONTRIBUTING.md` | `…/blob/main/docs/CONTRIBUTING.md` | **Pending** | PUBLICABLE | **AFTER_PUBLISH** (o interim → STATUS/DOC-STANDARDS en main) |
| `../../docs/adr/ADR-018-…` | `…/blob/main/docs/adr/ADR-018-execution-context.md` | **Pending** | PUBLICABLE | **AFTER_PUBLISH** |
| `./README.md` | (relativo) | En auth | — | **KEEP** |

### Core

| Enlace actual | Destino propuesto | Publicación | Acción |
|---------------|-------------------|-------------|--------|
| `../../docs/STATUS.md` | `…/main/docs/STATUS.md` | En main | **NOW** |
| `../../docs/SYSTEMS.md` | `…/main/docs/SYSTEMS.md` | En main | **NOW** |
| `../../docs/contracts/core-api.json` | `…/main/docs/contracts/core-api.json` | En main | **NOW** |
| `../../docs/CONTRIBUTING.md` | `…/main/docs/CONTRIBUTING.md` | Pending | **AFTER_PUBLISH** |
| `../../docs/adr/ADR-018-…` | `…/main/docs/adr/ADR-018-…` | Pending | **AFTER_PUBLISH** |
| `./README.md` | relativo | — | **KEEP** |

### Billing

| Enlace actual | Destino propuesto | Publicación | Acción |
|---------------|-------------------|-------------|--------|
| `../../docs/STATUS.md` | `…/main/docs/STATUS.md` | En main | **NOW** |
| `../../docs/contracts/billing.json` | `…/main/docs/contracts/billing.json` | En main | **NOW** |
| `../../docs/ROADMAP.md` | `…/main/docs/ROADMAP.md` | Pending | **AFTER_PUBLISH** (interim: STATUS sección B6) |
| `../../docs/engineering/billing-b6-deferred-…` | `…/main/docs/engineering/billing-b6-deferred-…` | Pending | **AFTER_PUBLISH** (interim: STATUS B6) |
| `../../docs/CONTRIBUTING.md` | `…/main/docs/CONTRIBUTING.md` | Pending | **AFTER_PUBLISH** |
| `./README.md` | relativo | — | **KEEP** |

### Internal

| Enlace actual | Destino propuesto | Publicación | Acción |
|---------------|-------------------|-------------|--------|
| `../../docs/STATUS.md` | `…/main/docs/STATUS.md` | En main | **NOW** |
| `../../docs/SYSTEMS.md` | `…/main/docs/SYSTEMS.md` | En main | **NOW** |
| `../../docs/contracts/internal-api.json` | `…/main/docs/contracts/internal-api.json` | En main | **NOW** |
| `../../docs/ROADMAP.md` | `…/main/docs/ROADMAP.md` | Pending | **AFTER_PUBLISH** |
| `../../docs/engineering/hub-system-health-deferred-…` | `…/main/docs/engineering/…` | Pending | **AFTER_PUBLISH** (interim: STATUS Health DEFERRED) |
| `../../docs/CONTRIBUTING.md` | `…/main/docs/CONTRIBUTING.md` | Pending | **AFTER_PUBLISH** |
| `./README.md` | relativo | — | **KEEP** |

### Hub

| Enlace actual | Destino propuesto | Publicación | Acción |
|---------------|-------------------|-------------|--------|
| `../../docs/STATUS.md` | `…/main/docs/STATUS.md` | En main | **NOW** |
| `../../docs/SYSTEMS.md` | `…/main/docs/SYSTEMS.md` | En main | **NOW** |
| `../../docs/contracts/hub.json` | `…/main/docs/contracts/hub.json` | En main | **NOW** |
| `../../docs/ROADMAP.md` | `…/main/docs/ROADMAP.md` | Pending | **AFTER_PUBLISH** |
| `../../docs/engineering/hub-system-health-deferred-…` | `…/main/docs/engineering/…` | Pending | **AFTER_PUBLISH** (interim: STATUS) |
| `../../docs/CONTRIBUTING.md` | `…/main/docs/CONTRIBUTING.md` | Pending | **AFTER_PUBLISH** |
| `./README.md` | relativo | — | **KEEP** |

---

## 5. Secuencia recomendada (sin ejecutar)

```text
1) Autorizar remediación NOW: absolutizar STATUS / SYSTEMS / contracts en ×5 CONTRIBUTING
2) F6-C (u PR docs): publicar ROADMAP, docs/CONTRIBUTING, ADR-018, billing-b6 + hub-health notes
   - Excluir del publish ciego: evidence, archive, P2 key reports
3) Segunda remediación: absolutizar enlaces AFTER_PUBLISH
4) Solo entonces considerar commits de CONTRIBUTING de servicios (autorización F6-C por repo)
```

**No** iniciar F6-C desde este informe.

---

## 6. Conteos

| Categoría | Count (aprox.) |
|-----------|----------------|
| Enlaces cross-repo en ×5 docs | 12 destinos únicos |
| Corregibles **NOW** (main) | STATUS, SYSTEMS, 5 contracts |
| **AFTER_PUBLISH** | ROADMAP, orch CONTRIBUTING, ADR-018, 2 notas engineering |
| BROKEN local monorepo | 0 |
| SECURITY_RESTRICTED enlazados hoy | 0 |

---

## 7. Condición de cierre

| Criterio | ¿OK? |
|----------|------|
| Destinos main vs pending inventariados | Sí |
| URLs propuestas sin afirmar publish falso | Sí |
| Clasificación PUBLICABLE/INTERNAL/… | Sí |
| Tabla por CONTRIBUTING NOW vs F6-C | Sí |
| Sin modificar docs ni F6-C | Sí |

**Veredicto final: `PARTIALLY_READY`**

- No `READY_FOR_LINK_REMEDIATION` completo (bloque parcial por publicación).  
- No `BLOCKED_BY_PUBLICATION` total (hay remediación NOW viable).
