# Attention Item v1 — contrato (DRAFT-INCOMPLETO)

**Estado:** `draft-incompleto`  
**Freeze:** **bloqueado** hasta resolver §4  
**Implementación 006B UI (Ack/Snooze):** **prohibida** contra este documento hasta freeze + test de transiciones  
**Ciclo:** taxonomía ahora · historial post Go A · CICLO v1.1.1 §4.2

> No implementar 006B contra este contrato hasta que las cuatro preguntas de §4 estén resueltas y exista test de compatibilidad de transiciones.

---

## 1. Ahora (no bloquea walkthrough / puerta A)

### Severidad ≠ estado

| Severity | Comportamiento |
|----------|----------------|
| Critical | Intervención inmediata |
| Warning | Requiere atención |
| Info | Informativo · **no** en «requieren acción» por defecto |

| Status (spec) | Comportamiento |
|---------------|----------------|
| Open | Pendiente · entra en acción |
| Acknowledged | Alguien se responsabiliza · **UI diferida** |
| Resolved | Solucionado · **UI diferida** |
| Snoozed | Pospuesto · **UI diferida** |
| Expired | Caducado |

Hub hoy: filtra acción a `open` / `acknowledged` / vacío · Info split (I-1/I-2).

### Campos mínimos actuales (UX MD §1.1b)

`id` · `source_product` · `tenant_id` · `location_id` · `severity` · `status` · `title` · `description` · `created_at` · `updated_at` · `expires_at` · `action_url` · `required_permission` · `last_data_update`

**SoT:** Internal agrega · Hub presenta · Core (u otros productos) emiten hechos de dominio.

---

## 2. Post Go A — historial de transiciones (diseño)

Estado actual = **última transición válida** (no solo campos mutables sueltos).

```text
Transition
  event_id
  attention_id
  previous_status
  new_status
  actor_id
  occurred_at
  reason
```

```text
OPEN → ACKNOWLEDGED → RESOLVED
                  ↘ SNOOZED → OPEN (reopen)
         → EXPIRED
```

Beneficios: auditoría · responsabilidad · tiempos de resolución · reopen derivable (sin `reopen_count` obligatorio).

**Diseño tabla (no bloquea draft):** retención (~90d ops) · compactación · anonimización `actor_id` · endpoint reconstrucción estado.

---

## 3. Campos derivados del historial (cuando se implemente)

| Campo | Origen |
|-------|--------|
| `status` | última transición |
| `acknowledged_by` / `_at` | primera/última transition → Acknowledged |
| `resolved_by` / `_at` | transition → Resolved |
| `snoozed_until` | payload de transition Snoozed |

---

## 4. Preguntas abiertas — **bloquean freeze**

| # | Pregunta | Estado |
|---|----------|--------|
| 1 | ¿Quién puede Acknowledge? (roles × scope) | ⬜ |
| 2 | ¿Quién puede Resolve? | ⬜ |
| 3 | Si el problema reaparece (p.ej. stock otra vez bajo), ¿vuelve a Open automáticamente? | ⬜ |
| 4 | ¿Cuándo Expired? ¿Límite máximo de Snooze? | ⬜ |

Hasta responder: **no** UI Ack/Snooze · **no** promover a `docs/contracts/`.

---

## 5. Checklist freeze (post Go A)

- [ ] §4 respondido y alineado a `roles-scope-v1`  
- [ ] Test de transiciones válidas / inválidas  
- [ ] Retención/compactación documentada  
- [ ] Promover a `docs/contracts/attention-item-v1.md`  
- [ ] Entonces 006B UI  
