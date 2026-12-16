# DES mirror audit — 16 dic 2026

> TECH-DEBT **L4** (diagnóstico) · script → [`../../scripts/audit-des-mirror.ps1`](../../scripts/audit-des-mirror.ps1)  
> Canónico: `D:\dakinis-shared` · Mirror: `D:\dakinis-systems\packages`  
> Parte de **STRUCT S13** (cerrado). **No** sincroniza ni migra paquetes a `dakinis-shared`.

## Resultado

| | |
|--|--|
| Shared (canonical dirs) | sdk, shared-ai, shared-brand, shared-charts, shared-des, shared-icons, shared-illustrations, shared-layouts, shared-loading, shared-ux (+ design-audit, experience-system) |
| Mirror DES extras vs shared | shared-auth, shared-db, shared-error, shared-feature-flags, shared-foundation, shared-platform, shared-validation |
| Orchestration extras (fuera del set DES compare) | akoenet-modules, akoenet-orchestrator, design-system, domain, payroll, sdk-auth, sdk-billing, sdk-events, sdk-metrics, sdk-workspace |
| Missing from mirror | *(none of the shared checkout dirs)* |

## Lectura

1. El checkout `dakinis-shared` es más **estrecho** que el mirror de orquestación: el mirror acumula paquetes platform adicionales.
2. Eso **no** autoriza editar el mirror como SoT: publicar/sync sigue saliendo del canónico + scripts (`push-dakinis-shared`, `sync-des-packages`, `sync-hub-des`).
3. **Decisión lote STRUCT (16 dic): no migrar** extras a `dakinis-shared`. Quedan **documentados** en [`packages/README.md`](../../packages/README.md) §B y reportados por el script.
4. Migración futura (si se decide) = **P1-LATER L4** — no es trabajo activo ni parte del cierre S1–S14.

## Regla

Ver `packages/README.md` — **MIRROR**, no editar como canónico.
