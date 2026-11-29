# DEV-001 — Estabilización seguridad (Auth / RBAC / tenant / audit / UNIQUE)

## Producto
Platform + Dakinis One

## Dominio
Auth · RBAC · Multi-tenant · Audit · Billing webhooks

## Objetivo
Cerrar las garantías mínimas de seguridad y fiabilidad antes de ampliar UX. Sin confiar en claims del cliente; 403 real en API.

## Estado
In Progress

## Repositorio
dakinis-auth · dakinis-core · dakinis-billing · dakinis-search · dakinis-internal

## Dependencias
Sesión piloto · SQL Billing (operador) · prod Auth/Core

## Comportamiento esperado
1. Tras revoke, refresh token → **401**.
2. Rol sin permiso → API **403** (UI oculta opcional).
3. Usuario tenant B no lee datos tenant A (API, Search, workers/exports).
4. Ops sensibles dejan fila en `tenant_audit_logs`.
5. Evento Stripe duplicado no se procesa dos veces (UNIQUE `stripe_event_id`).

## Backend
- Auth: revoke familia / sid
- Core: membership → contexto tenant; RBAC en rutas admin
- Search/Internal: mismo aislamiento
- Billing: UNIQUE + idempotencia webhook

## Frontend
- Browser: ruta admin oculta + intento directo → 403
- No usar tenant/role del body como verdad

## Seguridad
- [ ] Tenant isolation derivado de identidad
- [ ] RBAC API
- [ ] Auditoría

## Tests
- [tested] Auth revoke, Core rbac 4/4, audit 2/2, Search 7/7, Billing UNIQUE tests
- [ ] Live COND-001/002/003/005/007

## Criterios de aceptación
Checklist §10 Primero + §11.9 runbook sin cobro.

## Evidencias
Auth #3+#4 · B-cond* · smoke 10/10 · `scripts/ops-live-pass-sheet.ps1`

## Siguiente paso
Ejecutar live: revoke refresh→401; SQL UNIQUE; un caso cross-tenant; un audit row.
