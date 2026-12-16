# Contribuir a la documentación (Engineering Hub)

> Repo de orquestación `dakinis-systems` · docs canónicas en `docs/`  
> Vocabulario → [`DOC-STANDARDS.md`](./DOC-STANDARDS.md) · estado → [`STATUS.md`](./STATUS.md) · plan → [`ROADMAP.md`](./ROADMAP.md)

Este archivo cubre **documentación, contratos, Gateway (docs/config de borde), evidencias y ADRs**. No autoriza cambios de código de producto en Auth, Hub, Core, Billing u otros repos.

---

## Dónde editar qué

| Materia | Archivo / ruta | Quién |
|---------|----------------|-------|
| Estado verificable hoy | [`STATUS.md`](./STATUS.md) | Tras cerrar un hito con evidencia |
| NOW / NEXT / LATER / DEFERRED | [`ROADMAP.md`](./ROADMAP.md) | Al reordenar prioridades |
| Mapa de sistemas / golden path | [`SYSTEMS.md`](./SYSTEMS.md) | Cambios de topología o naming |
| Arquitectura estable | [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`architecture/`](./architecture/) | Decisiones estructurales |
| Ops / URLs / smokes | [`OPERATIONS.md`](./OPERATIONS.md) · [`RUNBOOKS/`](./RUNBOOKS/) | Ops |
| Seguridad | [`SECURITY.md`](./SECURITY.md) | Ops · Eng |
| Contratos HTTP / IPC | [`contracts/*.json`](./contracts/) | Eng — alinear con código; no inventar métodos |
| Gateway (borde) | `infrastructure/gateway/` + notas en OPERATIONS / `docs/rules.md` | Eng · Ops |
| ADRs | [`adr/`](./adr/) | Eng — ver reglas ADR abajo |
| Evidencias de prueba | [`evidence/`](./evidence/) | Solo resultados reales |
| Política DEFERRED (B6 · System Health) | [`engineering/billing-b6-deferred-2026-12-11.md`](./engineering/billing-b6-deferred-2026-12-11.md) · [`engineering/hub-system-health-deferred-2026-12-11.md`](./engineering/hub-system-health-deferred-2026-12-11.md) | Eng — no sustituye STATUS · no es índice de informes internos |

---

## Reglas obligatorias

1. **No inventar** funcionalidades, deploys ni verificaciones no ejecutadas. Usar `UNVERIFIED` si no se corrió.
2. **No** marcar como producción lo que solo existe en feature branch o WIP local.
3. **STATUS** es la fuente de madurez; README de servicio enlazan aquí, no duplican tablas largas.
4. **B6 (Billing Live)** y **System Health (Hub)** permanecen **DEFERRED** hasta desbloqueo explícito — ver ROADMAP. No documentarlos como IMPLEMENTED / DEPLOYED / publicados.
5. **ADR-018** permanece **Proposed** hasta aceptación formal. Proposed ≠ Accepted. Un ensayo PASS no acepta el ADR.
6. **Evidencias:** añadir archivos nuevos con resultados reales; **no** reescribir ni “arreglar” evidencias históricas para cuadrar una narrativa.
7. **Contratos JSON:** cambiar solo cuando el código/contrato real cambie; no editar contratos en fases solo documentales sin autorización.
8. **Material temporal y archivo privado:** no eliminar ni reorganizar TEMP ni el archivo privado sin autorización explícita; la política de retención permanece congelada este ciclo.
9. Preferir diffs **aditivos** y por archivo cuando el working tree ya tenga cambios locales.
10. **No commits ni push** en nombre de una fase documental salvo autorización explícita del operador.

---

## ADRs

| Estado | Significado |
|--------|-------------|
| Proposed | Propuesta; puede existir y citarse; **no** es norma aceptada |
| Accepted | Revisado + consecuencias + aprobación explícita |
| Deprecated / Superseded | Histórico; no usar como SoT activo |

Plantilla y lista → [`adr/README.md`](./adr/README.md).

---

## Contratos

- Viven en [`contracts/`](./contracts/).
- El índice de docs enlaza HTTP e IPC (p. ej. `desktop-agent-ipc.json`).
- Al añadir un contrato: actualizar el índice relevante y, si aplica, SYSTEMS — sin afirmar VERIFIED sin prueba.

---

## Gateway

- Config de borde en el repo de orquestación (`infrastructure/gateway/`).
- Comportamiento esperado y smokes: OPERATIONS + `docs/evidence/` cuando exista corrida.
- No documentar rutas “en prod” sin evidencia o STATUS alineado.

---

## Evidencias (`docs/evidence/`)

| Hacer | No hacer |
|-------|----------|
| Añadir `.txt` / `.md` con fecha y comando | Pegar secretos o tokens |
| Enlazar desde STATUS / runbooks | Editar evidencias de terceros para “pasar” un check |
| Separar engineering (proceso) de evidence (prueba) | Tratar `engineering/` como smoke de prod |

---

## Planos de afirmación (léxico)

Usar estos términos con rigor:

| Plano | Significa |
|-------|-----------|
| IMPLEMENTED | Existe código o artefacto |
| DEPLOYED | Afirmado desplegado con base en STATUS/ops |
| VERIFIED | Prueba/smoke ejecutado y registrado |
| ACCEPTED | Decisión/ADR aceptada |
| DEFERRED | Política: no activo este ciclo |
| UNVERIFIED | No ejecutado en la sesión / fase actual |
