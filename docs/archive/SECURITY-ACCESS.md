# Acceso y sensibilidad — `docs/archive/`

**FASE 5B.5** — controles reales vs propuestas.

## Capas

| Capa | Ejemplos | Público |
|------|----------|---------|
| Política | `README.md`, este archivo | Sí (sin listar paths restringidos) |
| Metadata | `**/MANIFEST.json`, `**/metadata/**`, `**/INDEX.md` | No |
| Bundles | `**/bundles/*.zip` | No |
| Originales TEMP | `docs/TEMP*.md`, `_temp`, etc. | No (ya ignored / locales) |

## Controles reales (verificados)

| Control | Realidad |
|---------|----------|
| Tracked bajo `docs/archive/` en HEAD | **0** archivos (`git ls-files`) |
| `.gitignore` | `/docs/archive/*` con excepción solo README + SECURITY-ACCESS |
| ACL del path | Ninguna — quien tenga el disco/checkout |
| Remoto `origin` | `dakinissystems/dakinis-systems` — **público** |
| Almacén privado off-repo | **No provisionado** aún |

**Límite:** `.gitignore` no elimina lo ya trackeado; no sustituye permisos; `git add -f` puede forzar.

## Propuestas de conservación (no creadas aquí)

Ver informe `docs/engineering/temp-archive-final-disposition-2026-12-11.md`: **P2 principal**, **P1 respaldo**.

## Prohibiciones

- Subir bundles/metadata al remoto público.  
- Asumir que “está en archive/” = restringido.  
- DELETE de TEMP sin autorización humana.
