# F6-B.6 — Auditoría transversal de CONTRIBUTING (plataforma)

**Fecha:** 2026-12-11  
**Modo:** solo lectura · **único archivo escrito:** este informe  
**Repos:** `platform/{auth,core,billing,internal,hub}/CONTRIBUTING.md`  
**No modificado:** los cinco CONTRIBUTING, README, contratos, código, TEMP, P2, evidence  
**No iniciado:** F6-C · commits · push  

### Veredicto

# **LINK_PORTABILITY_PENDING**

La **coherencia semántica** entre los cinco documentos es alta (políticas SoT, B6, System Health, planos WIP).  
Los enlaces `../../docs/**` son **CROSS_REPOSITORY**: válidos en el monorepo local, **no** pertenecen al Git root de cada servicio y varios destinos **aún no están en `origin/main`** del Hub de orquestación → portabilidad / publicación **pendiente**.

Semántica sola equivaldría a `CONSISTENT_WITH_WARNINGS`; el estado global queda dominado por portabilidad de enlaces.

---

## 1. Matriz de enlaces

Leyenda de clasificación (un enlace puede acumular flags):

| Clase | Significado |
|-------|-------------|
| `LOCAL_VALID` | Resuelve dentro del Git root del servicio **o** existe en disco (flag local) |
| `REMOTE_VALID` | Existe en el remoto **del mismo** repo de servicio |
| `CROSS_REPOSITORY` | Apunta fuera del Git root del servicio (orch `dakinis-systems`) |
| `REMOTE_PENDING` | Destino orch **no** en `origin/main` (ni publicado en focus remoto) |
| `BROKEN` | Sin destino local |

**Nota:** existencia en `D:\dakinis-systems\docs\` **no** implica portabilidad al clonar solo `dakinis-auth` / `dakinis-hub` / etc.

### 1.1 auth

| Enlace | Clase | Local | Remoto servicio | Remoto orch `main` |
|--------|-------|-------|-----------------|--------------------|
| `./README.md` | `LOCAL_VALID` + `REMOTE_VALID` | OK | en repo auth | n/a |
| `../../docs/STATUS.md` | `CROSS_REPOSITORY` | OK | **no** en auth | sí |
| `../../docs/SYSTEMS.md` | `CROSS_REPOSITORY` | OK | no | sí |
| `../../docs/CONTRIBUTING.md` | `CROSS_REPOSITORY` + **`REMOTE_PENDING`** | OK | no | **no** (`??` local) |
| `../../docs/contracts/auth.json` | `CROSS_REPOSITORY` | OK | no | sí |
| `../../docs/adr/ADR-018-…` | `CROSS_REPOSITORY` + **`REMOTE_PENDING`** | OK | no | **no** (`??`) |

### 1.2 core

| Enlace | Clase | Local | Remoto orch `main` |
|--------|-------|-------|--------------------|
| `./README.md` | `LOCAL_VALID` + `REMOTE_VALID` | OK | n/a |
| `../../docs/STATUS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/SYSTEMS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/CONTRIBUTING.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |
| `../../docs/contracts/core-api.json` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/adr/ADR-018-…` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |

### 1.3 billing

| Enlace | Clase | Local | Remoto orch `main` |
|--------|-------|-------|--------------------|
| `./README.md` | `LOCAL_VALID` + `REMOTE_VALID` | OK | n/a |
| `../../docs/STATUS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/ROADMAP.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** (`??`) |
| `../../docs/contracts/billing.json` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/engineering/billing-b6-deferred-…` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** (`?? engineering/`) |
| `../../docs/CONTRIBUTING.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |

### 1.4 internal

| Enlace | Clase | Local | Remoto orch `main` |
|--------|-------|-------|--------------------|
| `./README.md` | `LOCAL_VALID` + `REMOTE_VALID` | OK | n/a |
| `../../docs/STATUS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/SYSTEMS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/contracts/internal-api.json` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/CONTRIBUTING.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |
| `../../docs/engineering/hub-system-health-deferred-…` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |
| `../../docs/ROADMAP.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |

### 1.5 hub

| Enlace | Clase | Local | Remoto orch `main` |
|--------|-------|-------|--------------------|
| `./README.md` | `LOCAL_VALID` + `REMOTE_VALID` | OK | n/a |
| `../../docs/STATUS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/SYSTEMS.md` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/contracts/hub.json` | `CROSS_REPOSITORY` | OK | sí |
| `../../docs/CONTRIBUTING.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |
| `../../docs/engineering/hub-system-health-deferred-…` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |
| `../../docs/ROADMAP.md` | `CROSS_REPOSITORY` + `REMOTE_PENDING` | OK | **no** |

**BROKEN:** ninguno en el árbol monorepo local.

### 1.6 Destinos orch — publicación

| Destino | `origin/main` | Working tree orch |
|---------|---------------|-------------------|
| STATUS, SYSTEMS, contracts `*.json` | Sí | STATUS/SYSTEMS dirty local |
| ROADMAP.md | **No** | `??` |
| docs/CONTRIBUTING.md | **No** | `??` |
| ADR-018 | **No** | `??` |
| engineering/* deferred notes | **No** | `?? docs/engineering/` |

---

## 2. Coherencia transversal

| Tema | Resultado |
|------|-----------|
| SoT → Engineering Hub STATUS (+ SYSTEMS/ROADMAP/contrato) | **PASS** — los cinco |
| Nombres oficiales (Auth, Core/One, Billing, Internal, Hub) | **PASS** |
| Seguridad: no `.env`/secretos | **PASS** |
| Planos IMPLEMENTED/DEPLOYED/VERIFIED/ACCEPTED vs WIP UNVERIFIED | **PASS** (tablas o equivalentes) |
| ADR-018 Proposed | **PASS** donde aplica (auth, core); billing/internal/hub no lo requieren |
| Billing B6 DEFERRED | **PASS** (billing; no contradicho en otros) |
| System Health DEFERRED | **PASS** (hub + internal; nota deferred) |
| OPS-HEALTH-1 no producto publicado | **PASS** (internal UNVERIFIED) |
| WIP por repo identificado | **PASS** (ver §3) |

### Warnings menores (no bloquean semántica)

| ID | Warning |
|----|---------|
| W1 | Enlaces orch relativos no portables a clone standalone |
| W2 | Varios destinos F6-A / engineering / ADR-018 aún no en `origin/main` |
| W3 | Billing no enlaza SYSTEMS (opcional; no contradice) |
| W4 | Solo auth+core citan ADR-018 (correcto por alcance) |
| W5 | READMEs de servicio ya usan URLs GitHub absolutas a orch; CONTRIBUTING usa `../../docs/` — **inconsistencia de estilo** con README y con knowledge FASE5 |

---

## 3. Revisión particular

| Repo | Check pedido | Resultado |
|------|--------------|-----------|
| **Auth** | erase/export WIP UNVERIFIED | **PASS** |
| **Core** | audit + hospitality/comandas WIP | **PASS** |
| **Billing** | BILL-RECON WIP; Stripe Live no comercial; warning README Live | **PASS** |
| **Internal** | S2S; `/platform/health` probe ≠ System Health producto | **PASS** |
| **Hub** | SH WIP no canónico UNVERIFIED; HUB-401-UX separado; no capacidad clientes | **PASS** |

---

## 4. Problemas de portabilidad (resumen)

1. **`../../docs/` sale del Git root** de cada servicio → en GitHub (`dakinis-auth`, etc.) el enlace relativo **rompe** o apunta fuera del repo.  
2. **No es `REMOTE_VALID`** respecto al remoto del servicio.  
3. Destinos **`REMOTE_PENDING`**: ROADMAP, orch CONTRIBUTING, ADR-018, notas engineering B6/Health.  
4. Clonar solo el servicio **sin** monorepo → CONTRIBUTING no resuelve SoT localmente.

---

## 5. Propuestas de corrección (no aplicadas)

| Prioridad | Propuesta | Efecto |
|-----------|-----------|--------|
| P0 | Sustituir `../../docs/…` por URLs canónicas GitHub a `dakinissystems/dakinis-systems` (como README / knowledge), **o** documentar explícitamente «solo válido en checkout monorepo» | Portabilidad remota |
| P0 | No mergear CONTRIBUTING de servicios a `main` remoto hasta publicar en orch (o usar URLs a paths ya en `main`) | Evitar 404 |
| P1 | Tras F6-C orch: publicar ROADMAP, docs/CONTRIBUTING, ADR-018, engineering deferred | Quitaría `REMOTE_PENDING` |
| P1 | Unificar estilo de enlace (todos absolutos GitHub **o** todos monorepo + nota) | Consistencia |
| P2 | Billing: fila SYSTEMS opcional | Simetría menor |
| — | **No** cambiar políticas B6 / Health / ADR-018 | Ya coherentes |

---

## 6. Estado por documento (síntesis)

| Doc | Semántica | Portabilidad enlaces |
|------|-----------|----------------------|
| auth/CONTRIBUTING | Coherente | `LINK_PORTABILITY_PENDING` |
| core/CONTRIBUTING | Coherente | `LINK_PORTABILITY_PENDING` |
| billing/CONTRIBUTING | Coherente | `LINK_PORTABILITY_PENDING` |
| internal/CONTRIBUTING | Coherente | `LINK_PORTABILITY_PENDING` |
| hub/CONTRIBUTING | Coherente | `LINK_PORTABILITY_PENDING` |

---

## 7. Condición de cierre F6-B.6

| Criterio | ¿OK? |
|----------|------|
| Matriz enlace × doc | Sí |
| Coherencia políticas | Sí |
| Revisión particular ×5 | Sí |
| CONTRIBUTING no modificados | Sí |
| F6-C no iniciado | Sí |

**Veredicto final: `LINK_PORTABILITY_PENDING`**

Detenerse. Corrección de enlaces o commits requieren autorización explícita (no F6-C automático).
