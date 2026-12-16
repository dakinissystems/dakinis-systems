# Packages — Dakinis Experience System (DES)

Paquetes npm de UX/plataforma compartida. **No** es un servicio Railway.

| | |
|---|---|
| **Canónico** | [dakinis-shared](https://github.com/dakinissystems/dakinis-shared) · checkout local típico `D:\dakinis-shared` |
| **Este directorio** | **MIRROR** de trabajo en orquestación — **no** SoT |
| **Publicar** | `.\scripts\push-dakinis-shared.ps1` |

## Regla mirror (obligatoria)

1. Editar DES en el repo/checkout **canónico** (`dakinis-shared`).
2. Sincronizar / publicar hacia productos y, si aplica, refrescar este `packages/`.
3. **Prohibido** hacer cambios solo aquí y darlos por canónicos — divergen de `@dakinis/*` publicados.
4. Si dudas: `docs/TECH-DEBT.md` no aplica; esto es SoT de paquetes → shared.

Índice detallado: [`experience-system/README.md`](./experience-system/README.md) · migración → [`MIGRATION.md`](./MIGRATION.md)

## Mapa

### A — Mirror DES (deben existir en `dakinis-shared`)

```text
shared-des/ · shared-brand/ · shared-layouts/ · shared-ux/ · shared-charts/
shared-ai/ · shared-loading/ · shared-icons/ · shared-illustrations/
sdk/ · design-audit/ · experience-system/
```

### B — Solo en mirror de orquestación (no en checkout shared actual)

Documentados; **decisión STRUCT 16 dic: no migrar** a `dakinis-shared` en este lote (L4 migración = P1-LATER). No editar aquí creyendo que publica `@dakinis/*`.

| Grupo | Carpetas |
|-------|----------|
| Platform shared* | `shared-auth`, `shared-db`, `shared-error`, `shared-feature-flags`, `shared-foundation`, `shared-platform`, `shared-validation` |
| SDKs / dominio | `sdk-auth`, `sdk-billing`, `sdk-events`, `sdk-metrics`, `sdk-workspace`, `domain`, `payroll` |
| AkoeNet / design | `akoenet-modules`, `akoenet-orchestrator`, `design-system` |

Audit: `.\scripts\audit-des-mirror.ps1` · evidence `docs/evidence/des-mirror-*.txt` · informe `docs/engineering/des-mirror-audit-2026-12-16.md`.

## Cómo consumir

1. Cambios en DES → publicar a `dakinis-shared` (versión/semver según convención del monorepo).
2. Productos sincronizan con scripts (`node scripts/sync-shared-brand.mjs`, `sync-hub-des.ps1`, etc.).
3. Evitar editar solo la copia en un producto sin volver a publicar: rompe interfaces.

```text
Auth · Gateway · AI · Hub · DES (paquetes)
              ↓
Core · LifeFlow · AkoeNet · StreamAutomator · Tabletop
```

## Docs canónicas

Estado → [STATUS](../docs/STATUS.md) · Mapa → [SYSTEMS](../docs/SYSTEMS.md) · Estándar → [DOC-STANDARDS](../docs/DOC-STANDARDS.md)
