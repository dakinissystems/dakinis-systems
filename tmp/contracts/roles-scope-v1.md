# Roles × acción × scope — contrato (working copy)

**Estado:** draft · working copy  
**Freeze →** `docs/contracts/roles-scope-v1.md`  
**Ciclo:** habilita smoke permisos + DEV-006A · CICLO v1.1.1 §4.3  
**Regla:** sale del **código real**, no de deseo UX.

---

## 1. Mapa de roles (realidad Core hoy)

| Rol UX (spec) | Roles Core observados (`middleware/rbac.js`, `tenant-users`) | Notas |
|---------------|---------------------------------------------------------------|-------|
| Owner | `owner` · `admin` · `tenant_admin` · (`platform_admin`) | `dakinisIsTenantAdminRole` |
| Manager | *(no existe como rol dedicado)* | Mapear a `admin` o permiso futuro — **gap** |
| Staff | `member` · `employee` · `user` | Tenant users: `admin` \| `member` |
| Readonly / billing | `readonly` · `billing` | Plataforma / especiales |

**Piloto Copérnico:** tratar Owner ≈ admin/owner · Staff ≈ member hasta existir Manager.

## 2. Columnas obligatorias (fila comprobable)

`Acción · Rol · Scope · Endpoint · Permiso/rol requerido · Resultado esperado · Evidencia`

Scope ∈ { `Organization` · `Location` · `Both` }.

## 3. Matriz mínima (borrador — contrastar endpoints en paso 1/3)

| Acción | Rol | Scope | Endpoint (foto / por confirmar) | Requerido | Resultado | Evidencia |
|--------|-----|-------|----------------------------------|-----------|-----------|-----------|
| Ver inventario | admin/owner | Organization | GET supply/stock (tenant) | sesión tenant | 200 | test/smoke |
| Ver inventario | member | Organization | idem | sesión | 200 o 403 según ruta | contrastar |
| Ajustar stock | admin/owner | Organization | POST/PATCH stock adjust | admin | 200 | test |
| Ajustar stock | member | Organization | idem | admin | **403** | `dakinisRequireRoles` / supply gate |
| Crear operación/comanda | admin/owner | Organization | hospitality orders create | hospitality + sesión | 200 | test |
| Crear operación | member | Organization | idem | según ruta | 200/403 | contrastar |
| Cancelar operación | admin/owner | Organization | order cancel/update | admin? | 200 | contrastar |
| Cancelar operación | member | Organization | idem | | **403** default | contrastar |
| Settings / sucursales | admin/owner | Organization | Settings CRUD `#22`/`#24` | admin | 200 | verified UI hide |
| Settings | member | Organization | idem | admin | **403** + UI oculta | Core `#22` |
| Invitar usuarios | admin/owner | Organization | tenant-users / Hub invite | admin | 200 | test |
| Invitar | member | Organization | idem | admin | **403** | test |
| Cerrar caja / audit | admin/owner | Organization | cash-close / audit `#25` | admin | 200 | test |
| Cerrar caja | member | Organization | idem | | **403** | contrastar |
| Ver Hub Mi día widgets | cualquier miembro workspace | Organization | Hub dashboard | sesión Hub | 200 | smoke |
| Deep link Inventario | member sin permiso stock | Organization | One `/app/inventario` | permiso destino | **403** o degradación | smoke 006E mín. |

Celdas «contrastar» = rellenar en paso 3 con path HTTP real y test.

## 4. Casos cross-location (obligatorios en freeze)

Hoy Core **no** filtra summaries por `location_id`. Mientras el piloto sea mono-ubicación, documentar:

| Caso | Esperado |
|------|----------|
| Manager Loc A lee stock Loc B | **403/404** cuando exista scope Location |
| Deep link Hub (Loc A) abre One en Loc B activa | Revalidar sesión · no confiar query · (gap hasta multiubicación) |

**Filas ejemplo a añadir cuando exista Location scope:**

| Acción | Rol | Scope | Caso | Resultado |
|--------|-----|-------|------|-----------|
| Ver inventario | admin Loc A | Location | GET stock Loc B | 403/404 |
| Ajustar stock | member Loc A | Location | adjust Loc A sin permiso | 403 |

## 5. Checklist freeze

- [ ] Cada fila con endpoint real y resultado medido  
- [ ] Sin «según permiso» sin ID de permiso/rol  
- [ ] Architecture/API test 403 para Settings member  
- [ ] Promover a `docs/contracts/roles-scope-v1.md`  
