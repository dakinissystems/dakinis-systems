# Billing B6 — DEFERRED (condiciones de desbloqueo)

**Estado oficial:** B6 (Billing E2E Live / Stripe comercial) permanece **DEFERRED** (terminología unificada; no usar “aparcado” como etiqueta distinta).  
**FASE 3–5:** no activar Stripe Live, checkout real ni cobros comerciales.  
**BILL-RECON:** roadmap futuro — **sin implementación** en este ciclo.  
**STATUS:** ver sección Billing / B6 en [`../STATUS.md`](../STATUS.md).

## Qué sí existe (técnico)

- Servicio Billing en el ecosistema; tests/técnicos previos y rotación de secrets documentados en ops/STATUS.
- Webhooks / paths de código pueden existir sin equivaler a “live comercial listo”.

## Condiciones necesarias para desbloquear B6 (futuro)

Todas requieren **autorización explícita** fuera de FASE 3:

1. Cliente de pago real (no piloto gratis) y decisión comercial de cobrar.
2. Claves Stripe **Live** rotadas y almacenadas solo en secret managers / Railway (nunca en docs ni git).
3. Checkout E2E verificado en entorno controlado + evidencia en `docs/evidence/` (no en `engineering/`).
4. Reconciliación / runbook ops acordado (`BILL-RECON` si se prioriza).
5. Confirmación de que no hay claves filtradas activas en historial/chat/CI logs.

Hasta entonces: **no** tratar Billing como Commercial Readiness completa.
