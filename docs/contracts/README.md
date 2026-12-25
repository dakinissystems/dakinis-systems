# Contratos HTTP / IPC — vocabulario de `status`

> SoT de **forma de API** (paths, auth, prefixes).  
> SoT de **hechos operativos** → [`../STATUS.md`](../STATUS.md).  
> Deuda comercial / clientes → [`../TECH-DEBT.md`](../TECH-DEBT.md).  
> Reglas de borde → [`../rules.md`](../rules.md).

## Campos de madurez (no mezclar)

| Campo / etiqueta | Significa | No significa |
|------------------|-----------|--------------|
| `status: production` | Servicio/API desplegado y contrato usable en prod | Cobro Live, piloto cerrado, o feature completa |
| `status: partial` | Parte del contrato en uso; otras rutas incompletas | “Casi production” |
| `status: scaffold` | Shape/API prevista o mínima; no capacidad plena | Listo para vender |
| `scaffold_with_event_bridge` | Hay puente de eventos; producto final incompleto | Assistant completo |
| `experimental` | Motor/API en prueba (p.ej. payroll) | Statutory/país completo |
| `wire-spec-from-code` | Spec generada desde implementación | Producto comercial |
| `commercialLive` / notas B6 | Solo Billing | — |

## Identidad (crítico)

| Prefijo | Auth |
|---------|------|
| Mayoría `/auth/`, `/billing/`, `/internal/`, … | Gateway `auth_request` → Auth `/verify` → headers `X-User-*` |
| **`/core/`** | **Sin** auth_request IdP. Core valida JWT `iss=dakinis-core` + `X-Business-Id` |

Detalle: [`core-api.json`](./core-api.json).

## Inventario rápido

| Archivo | status | Nota corta |
|---------|--------|------------|
| `auth.json` | production | IdP; ≠ JWT Core |
| `hub.json` | production | System Health UI DEFERRED |
| `billing.json` | production | **Live = DEBT-BILLING B1** |
| `dakinis-ai.json` | production | RAG depende Knowledge scaffold |
| `core-api.json` | beta | Dakinis One · JWT propio |
| `internal-api.json` | partial | admin scaffold |
| `admin-api.json` | scaffold | |
| `knowledge` / `search` / `notifications` | scaffold | L1–L3 |
| `akoenet-assistant.json` | scaffold_with_event_bridge | L8 |
| `akoenet-backend` / `streamautomator-api` / `finance-api` | beta | SA Stripe propio ≠ B6 |
| `payroll` / `studio` / `fitness` / `media` | experimental/scaffold | Fuera P0 · `studio` = IDE cloud, no emisión |
| `stream-studio.json` / `creator-events.json` | scaffold | Bridge OBS local en código · sin motor de captura · no desplegado |
| `desktop-agent-ipc.json` | wire-spec-from-code | Experimental |
| `companion-ipc.json` | wire-spec-from-code | Experimental · ADR-019 |

Cambio de contrato ⇒ mismo PR que gateway (`rules.md`).
