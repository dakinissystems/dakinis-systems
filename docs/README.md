# Documentación Dakinis Systems

Repositorio de **orquestación** (gateway, Docker, SQL, legal, scripts).

---

## Source of truth (empieza aquí)

| Necesitas… | Lee | Audiencia |
|------------|-----|-----------|
| **Estado hoy** | [`STATUS.md`](./STATUS.md) | Eng · Ops · CEO |
| **Deuda deliberada (clientes · Billing Live · scaffolds)** | [TECH-DEBT.md](./TECH-DEBT.md) | Eng · Ops |
| **Contratos — vocabulario `status`** | [contracts/README.md](./contracts/README.md) | Eng |
| **Roadmap (NOW/NEXT/LATER/DEFERRED)** | [`ROADMAP.md`](./ROADMAP.md) | Eng · Ops · CEO |
| **Contribuir a docs / contratos / ADRs** | [`CONTRIBUTING.md`](./CONTRIBUTING.md) | Eng · Docs |
| **Estándar de README / vocabulario** | [`DOC-STANDARDS.md`](./DOC-STANDARDS.md) · plantilla servicio [`README-TEMPLATE-SERVICE.md`](./README-TEMPLATE-SERVICE.md) | Eng · Docs |
| **Mapa de sistemas** | [`SYSTEMS.md`](./SYSTEMS.md) | Eng · Product |
| **Arquitectura** | [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Eng |
| **Arquitectura por dominios** | [`architecture/README.md`](./architecture/README.md) | Eng |
| **Hospitality / CRM / Connectors** | [`domains/`](./domains/) · [`platform/core.md`](./platform/core.md) | Eng · Product |
| **Deploy / ops** | [`OPERATIONS.md`](./OPERATIONS.md) | Ops · Eng |
| **Runbooks** | [`RUNBOOKS/`](./RUNBOOKS/) | Ops |
| **Seguridad** | [`SECURITY.md`](./SECURITY.md) | Ops · Eng |
| **Infra del desarrollador** | [`RUNBOOKS/infra-desarrollador.md`](./RUNBOOKS/infra-desarrollador.md) | Eng · Ops |
| **Leak de secretos** | [`SECRET-LEAK-REMEDIATION.md`](./SECRET-LEAK-REMEDIATION.md) | Ops |
| **Gateway rules** | [`rules.md`](./rules.md) | Eng |
| **Networking / ventas** | [`PLAYBOOK-NETWORKING.md`](./PLAYBOOK-NETWORKING.md) · [`company/sales/`](./company/sales/) | Sales · CEO |
| **Estrategia / mensaje** | [`company/STRATEGY.md`](./company/STRATEGY.md) · [`company/MESSAGING.md`](./company/MESSAGING.md) | CEO · Sales |
| **ADRs** | [`adr/`](./adr/) | Eng |
| **Legal** | [`legal/`](./legal/) · [índice](./legal/README.md) | Legal · CEO |
| **SQL** | [`supabase/migrations/`](./supabase/migrations/) · [`RUN-ORDER.md`](./supabase/migrations/RUN-ORDER.md) | Eng |
| **Guías eng** | [`guides/`](./guides/) | Eng |
| **Contratos HTTP** | [`contracts/`](./contracts/) | Eng |
| **Política DEFERRED (B6 · System Health)** | [`engineering/billing-b6-deferred-2026-12-11.md`](./engineering/billing-b6-deferred-2026-12-11.md) · [`engineering/hub-system-health-deferred-2026-12-11.md`](./engineering/hub-system-health-deferred-2026-12-11.md) | Eng |
| **Producto AkoeNet AI** | [`AKOENET-ASSISTANT.md`](./AKOENET-ASSISTANT.md) | Eng · Product |
| **Ecosistema creador (SA · AkoeNet · Stream Studio)** | [`products/creator-ecosystem/`](./products/creator-ecosystem/README.md) | Eng · Product |

---

## Reglas

1. **Estado verificable** → [`STATUS.md`](./STATUS.md). **Planificación** → [`ROADMAP.md`](./ROADMAP.md). No mezclar planos.
2. **Arquitectura estable** → [`ARCHITECTURE.md`](./ARCHITECTURE.md) · dominios → [`architecture/`](./architecture/) · mapa → [`SYSTEMS.md`](./SYSTEMS.md).
3. **ADRs** = por qué; **changelog técnico** = qué pasó ([`architecture/changelog/`](./architecture/changelog/)). Proposed ≠ Accepted (p. ej. ADR-018).
4. **Ops** → [`OPERATIONS.md`](./OPERATIONS.md) + [`RUNBOOKS/`](./RUNBOOKS/).
5. **Seguridad** → [`SECURITY.md`](./SECURITY.md).
6. **Contribución docs** → [`CONTRIBUTING.md`](./CONTRIBUTING.md) (contratos, Gateway docs, evidence, ADRs).
7. **No versionar** docs `TEMP-*`, tableros de decisión ni notas de trabajo (`tmp/`). Análisis local queda fuera del remoto. ADRs sí → [`adr/`](./adr/).
8. No documentar como “en prod” lo que solo está en una feature branch. B6 y System Health = **DEFERRED** hasta desbloqueo.
9. Evidencias de prueba → [`evidence/`](./evidence/README.md), no `tmp/`. Notas de política DEFERRED → enlaces de la tabla arriba (no trates `engineering/` como índice de informes internos).

Snapshot automático:

```bash
node scripts/generate-docs-status.mjs
```

---

*Docs hygiene · nov 2026 — solo SoT de sistema / ops / legal / comercial canónico.*
