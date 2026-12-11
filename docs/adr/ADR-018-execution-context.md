# ADR-018 — `DakinisExecutionContext` (contrato de ejecución)

**Estado:** Proposed (11 dic 2026) — **no** Accepted  
**IDs relacionados:** `DEV-CTX-1` · `DEV-AUDIT-FMT` · puerta 1 (aislamiento workers) · H5 consolidación

> Distinción obligatoria: (1) este documento puede existir como propuesta, (2) un ensayo `DEV-CTX-1` PASS no implica aceptación de todas las decisiones del ADR, (3) Accepted requiere revisión de consecuencias + aprobación explícita.

## Contexto

Los ensayos HTTP (Core A/B, Search A/B, RBAC) no cubren workers, exports ni jobs async. Hoy cada servicio arma su propio “quién actúa” (claims JWT, headers internos, `businessId` ad hoc). Sin un contrato mínimo compartido, el aislamiento de tenant en caminos no-HTTP queda implícito y no verificable.

Este ADR fija el **contrato objetivo** en documentación. **No** obliga migración masiva de servicios en el mismo cambio.

## Decisión

Adoptar `DakinisExecutionContext` como forma canónica de describir “quién / dónde / con qué permisos” en cualquier entrada de ejecución (HTTP, worker, export, internal).

```ts
interface DakinisExecutionContext {
  actorId: string;
  businessId?: string;
  organizationId?: string;
  role: string;
  permissions: string[];
  sessionId?: string;
  requestId: string;
  source: "http" | "worker" | "export" | "internal";
}
```

### Reglas

1. Un worker / export / job **no** opera sin un contexto construido y validado (al menos `actorId`, `role`, `permissions`, `requestId`, `source`).
2. `businessId` / `organizationId` son opcionales en el tipo para Identity/platform paths sin tenant de negocio; en productos multi-tenant (Core, Search index/query, exports) son **obligatorios en runtime** antes de tocar datos de otro tenant.
3. `sessionId` (`sid`) se propaga cuando el origen es sesión Auth; jobs sin sesión humana pueden omitirlo.
4. `requestId` correlaciona logs, audit y trazas cross-service; no reutilizar IDs entre ejecuciones.
5. El contrato **no** sustituye JWT, SERVICE_KEY ni RBAC: es la forma en que el servicio **materializa** esas decisiones tras verificar.

### Audit (formato hermano; adopción gradual)

```ts
interface DakinisAuditEvent {
  actorId: string;
  businessId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  requestId: string;
  result: "success" | "failure";
  createdAt: string; // ISO-8601
}
```

La adopción uniforme en Core/Auth/Internal es **`DEV-AUDIT-FMT`** (docs + cambios por servicio, no big-bang). Este ADR solo fija el shape.

### Mapeo a almacenes (11 dic 2026)

| Campo ADR | Core `tenant_audit_logs` | Auth/Internal `meta.log_audit` metadata jsonb |
|-----------|--------------------------|-----------------------------------------------|
| `actorId` | `actor_user_id` | `metadata.actorId` |
| `businessId` | `business_id` | opcional |
| `action` / `resourceType` / `resourceId` | columnas homónimas | args + `metadata.*` |
| `requestId` / `result` / `createdAt` | dentro de `metadata_json.dakinisEvent` | `metadata.requestId` / `result` / `createdAt` |

Helper Core: `toDakinisAuditEvent` en `platform/core/api/src/lib/audit-log.js`. Primera adopción: `tenant-users` create/patch + Auth erase/export.

### Relación con `TenantExecutionContext` (borrador previo)

Un borrador previo (`TenantExecutionContext` con `businessId` obligatorio) queda **subsumido**: usar `DakinisExecutionContext` y exigir `businessId` en validación de producto, no un segundo tipo de plataforma.

## Consecuencias

- Nuevos workers/exports deben documentar cómo rellenan el contexto (Verify = prueba A/B o deny sin `businessId` donde aplique).
- No hay obligación de refactorizar Auth/Hub/Core en este ciclo; huecos se cierran cuando Verify lo demuestre (`DEV-067` residuales workers, Search delete, etc.).
- Cualquier futuro panel de auditoría o de salud, si se priorizara y aprobara, podría correlacionar con `requestId` + `actorId` cuando el servicio ya emita el formato. System Health permanece DEFERRED.
- Fallar open en revocación (ADR-017) es ortogonal: el contexto describe la ejecución; la revocación decide si el JWT sigue válido.

## Fuera de alcance

- Migración de flota a un paquete `@dakinis/execution-context` (posible después; no bloquea este ADR).
- Fail-closed Redis / segundo IdP / Billing Live.
- Inventar evidencia de aislamiento workers sin ensayo.
