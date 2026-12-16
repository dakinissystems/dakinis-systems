# Archive documental (histórico)

**No es Source of Truth operativo.**  
No usar como onboarding ni enlazar desde roadmaps de producto como documentación vigente.

## Separación (FASE 5B.5)

| Capa | Qué es | En remoto público |
|------|--------|-------------------|
| **Política** | Este README + [`SECURITY-ACCESS.md`](./SECURITY-ACCESS.md) | Puede versionarse |
| **Metadata interna** | MANIFEST, `metadata/`, índices de lote | **No** — solo disco local / almacén privado |
| **Bundles históricos** | ZIP con originales TEMP | **No** — ignored; copia privada requerida |
| **Legal / seguridad restringida** | Drafts legales, APK, hallazgos | **No** — almacén privado + ACL |

Los lotes fechados (p. ej. `2026-12-11/`) viven en el checkout local según `.gitignore`.  
Proceso de ingeniería: [`../engineering/`](../engineering/) (informes de normalización TEMP).

## Reglas

| Tema | Regla |
|------|-------|
| Evidencias de prueba viva | Permanecen en [`../evidence/`](../evidence/) — no mover aquí |
| Recuperación | Solo desde bundles + MANIFEST en almacén **privado** o disco local (ver SECURITY-ACCESS) |
| DELETE de originales TEMP | Prohibido hasta autorización humana explícita por lote/ID |
| `.gitignore` | Evita `git add` accidental; **no** es control de acceso ni borra lo ya trackeado |

## Lotes

El inventario detallado de lotes **no** se publica en este README.  
Operadores con acceso local: ver carpeta de lote + `MANIFEST.json` en disco.
