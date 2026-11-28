# DEV-005 — Validación real / walkthrough

## Producto
Piloto Copérnico

## Dominio
Validación comercial + ops

## Objetivo
Probar autonomía del restaurante y medir intervenciones.

## Estado
**Preflight GO** (2026-11-27) · Hub/Auth/Gateway health OK · login UI lista · **falta sesión humana**  
Código: DEV-002 `#22`–`#25` · DEV-003 `#9`–`#11` · nav ciclo `#12` en `main` (CI verde)  
Preflight: `tmp/DEV-005-preflight.md`

## Repositorio
ops (`dakinis-systems-wt-ops`) · evidencias en esta ficha + `tmp/DEV-005-intervenciones-log.md`

## Dependencias
DEV-002+003 en prod · sin cobro Stripe live (B6 ⏸) · cuenta admin + cuenta member

## Guion walkthrough (45–60 min)

### A · Entrada
1. Login Hub (`hub.dakinissystems.com`) con cuenta admin.
2. Abrir **Mi día** → ¿se ven cards Inventario / Operaciones?
3. Abrir Dakinis One desde Hub (SSO).

### B · Onboarding One
4. Settings → checklist B10 visible.
5. Completar / revisar datos empresa.
6. **Invitar al equipo** → Hub → Miembros → crear invite.
7. En otra sesión/navegador: accept invite → CTA **Abrir Dakinis One**.
8. Volver a onboarding admin: paso empleados ✓ si hay ≥2 miembros Hub.

### C · Sucursales + RBAC
9. Admin Settings → crear sucursal → marcar principal.
10. Login como **member**: no debe ver Settings; `/app/settings` → dashboard.
11. Member intenta `POST /api/tenant/users` (o UI equipo) → **403**.

### D · Ops + inventario + audit
12. Admin: comanda / venta de prueba.
13. Inventario: movimiento manual o escaneo.
14. (Opcional) cash-close con nota si hay diferencia.
15. Verificar filas en `tenant_audit_logs` (role change / stock_adjust / cash_close) o logs audit JSON.

### E · Hub como centro de coordinación
16. Volver a Hub Mi día: ¿refleja atención One sin demos agresivas?
17. Deep link Inventario / Pedidos desde cards o atención.
18. **Relación One ↔ Hub (obligatorio):** preguntar al piloto, sin pistas técnicas:
    - ¿Dónde *ve* lo que requiere atención? (esperado: Hub / Mi día)
    - ¿Dónde *resuelve* inventario / operaciones? (esperado: One)
    - Si la respuesta mezcla o no distingue coordinación vs operación → anotar como incidencia UX P0/P1 (alimenta DEV-006).
19. Widgets: ¿loading/empty/error honestos? ¿datos de la ubicación correcta?
20. Nav Hub: ¿aparecen enlaces a Agenda/Actividad/etc. vacíos? Anotar.

### F · Cierre
21. Contar intervenciones del desarrollador (ver log).
22. Lista de incidencias priorizada P0/P1/P2 (ver backlog en UX MD §14).
23. Go / no-go: DEV-004 onboarding Landing · DEV-001 live · **DEV-006** (consistencia UX) solo si go o si fallos de atención/widgets lo exigen.

## Criterios de aceptación
- Incidencias priorizadas documentadas
- Ratio intervenciones anotado (meta: ≤2 ayudas no triviales)
- Go/no-go explícito
- **Comprensión Hub↔One** anotada (sí / parcial / no) en el log

## Evidencias
`tmp/DEV-005-intervenciones-log.md` · notas piloto · KPIs estructura · referencia UX `tmp/ux-dakinis-completo-2026-11-27.md`

## Siguiente paso
Agendar sesión con persona ≠ desarrollador y rellenar el log durante el walkthrough.  
No abrir DEV-006 antes de cerrar este guion (salvo bloqueo UX crítico en atención/widgets).
