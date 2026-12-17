# UX-01 · Resultado antes que funcionalidad

**Estado:** Accepted · dic 2026 · transversal a todos los productos Dakinis  
**ADR:** [`ADR-020`](../adr/ADR-020-ux-resultado-antes-funcionalidad.md)

> El usuario no debe aprender nuestro sistema para beneficiarse de él.  
> Si primero tiene que invertir tiempo en averiguar qué le ofreces, no compra.

## Principio

La gente compra lo que es **simple de entender**. Una entrada comprensible → un resultado comprensible. La complejidad del ecosistema (módulos, integraciones, automatizaciones) es una ventaja **técnica**; por fuera debe quedar **escondida** detrás de experiencias 1→1.

No se elimina potencia. Se esconde detrás de: *qué doy · qué recibo · por qué me interesa*.

## Tres preguntas (prueba de 5 segundos)

Antes de aprobar diseño o UI de una capacidad nueva, alguien que **nunca** haya usado Dakinis debe responder en ≤5 s:

1. ¿Qué puedo hacer aquí?
2. ¿Qué tengo que introducir?
3. ¿Qué voy a conseguir?

Si falla alguna, hay un problema de UX — no de “falta de tutorial”.

## Experiencias objetivo (1 → 1)

Son **direcciones de diseño**, no afirmaciones de estado actual ([`STATUS.md`](../STATUS.md)):

| Producto | Entrada | Resultado |
|----------|---------|-----------|
| **Core / One** | Un cliente + una necesidad | Ficha, seguimiento y próximas acciones |
| **Hospitality / reservas** | Una reserva | Mesa / agenda organizada |
| **StreamAutomator** | Un contenido | Publicación lista para canales |
| **LifeFlow** | Pendientes y compromisos | Jornada organizada |
| **Companion** | Una intención / pregunta / doc | Contexto + siguiente paso |
| **AkoeNet** | Un mensaje / sala / media | Conversación o reproducción lista |
| **Hub** | “Qué necesito resolver hoy” | Ruta directa a la tarea (no catálogo de módulos) |

## Cinco reglas de implementación

### R1 · Resultado antes que funcionalidades

No abrir con CRM · inventario · facturación · automatizaciones · config.  
Abrir con **intenciones**: organizar mi negocio · gestionar un cliente · revisar reservas · …

### R2 · Configuración progresiva

| Nivel | Qué | Cuándo |
|-------|-----|--------|
| 1 | Imprescindible + defaults razonables | Primer resultado |
| 2 | Personalización (preferencias, aspecto) | Tras valor |
| 3 | Avanzado (integraciones, permisos, reglas) | Cuando lo busque |

La complejidad avanzada **nunca** bloquea el primer resultado sin necesidad.

### R3 · Una acción principal por pantalla

- Una CTA primaria clara.
- Una frase corta del resultado.
- Secundarias discretas.
- Sin paneles de métricas irrelevantes en el primer viewport.

### R4 · Valor antes de fricción

Preferir: entender → probar → ver resultado → guardar → registrarse / pagar.  
Evitar: registro → email → plan → setup negocio → integraciones → usuarios → aprender el sistema.

### R5 · Siempre un siguiente paso

Tras cada operación, un next step lógico (no volver al menú vacío):

- Cliente creado → programar seguimiento  
- Reserva registrada → organizar mesa  
- Contenido listo → programar publicación  
- Tarea hecha → siguiente pendiente  

## Qué no hacer

- Eliminar pantallas o botones “sin criterio” para parecer simple.
- Fragmentar el lenguaje de interacción por producto (ecosistema integrado, UX inconsistente).
- Exponer módulos/integraciones sin propósito reconocible.
- Obligar tutoriales para tareas básicas.

## Métricas

| Métrica | Objetivo |
|---------|----------|
| Time to Value | ↓ tiempo hasta primer resultado útil |
| Task Completion Rate | ↑ tareas completadas |
| Abandono inicial | ↓ salida antes del primer valor |
| Errores por tarea | ↓ correcciones / dead ends |
| Activación | ↑ retorno tras la primera prueba |
| Autonomía | ↓ dependencia de tutoriales / soporte |

**Métrica estrella:** % de usuarios que obtienen su **primer resultado sin pedir ayuda**.

## Checklist de PR / diseño

- [ ] Las 3 preguntas de 5 s se responden sin jerga interna.
- [ ] Hay un par entrada → resultado explícito.
- [ ] Nivel 1 no exige config avanzada.
- [ ] Hay CTA primaria única en la pantalla clave.
- [ ] Tras completar, hay un siguiente paso útil.
- [ ] No se listan capacidades sin propósito en el primer viewport.
