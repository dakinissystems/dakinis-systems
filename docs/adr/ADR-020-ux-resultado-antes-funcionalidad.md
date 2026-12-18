# ADR-020 — UX-01: Resultado antes que funcionalidad

**Estado:** Accepted · 18 dic 2026 · transversal (todos los productos)  
**Norma:** [`../ux/UX-01-resultado-antes-que-funcionalidad.md`](../ux/UX-01-resultado-antes-que-funcionalidad.md)

## Contexto

Dakinis tiene un ecosistema con muchos productos, módulos e integraciones. Eso es potencia técnica, pero el coste cognitivo puede matar la conversión: si el usuario debe **aprender el mapa** antes de obtener valor, no compra.

Un patrón de mercado recurrente (productos 1→1: una entrada clara, un resultado claro, anunciables en Meta) confirma que la gente compra lo **simple de entender**, no lo más completo en el primer contacto.

Necesitamos un contrato UX **único** para no construir un ecosistema integrado por API pero fragmentado en la cabeza del usuario.

## Decisión

1. Adoptar **UX-01 · Resultado antes que funcionalidad** como principio oficial de producto.
2. Toda experiencia nueva o rediseño material debe pasar la **prueba de 5 segundos** (qué hago / qué introduzco / qué obtengo).
3. Aplicar las **cinco reglas** (resultado primero, config progresiva, una CTA primaria, valor antes de fricción, siguiente paso) en Hub, Core, LifeFlow, StreamAutomator, AkoeNet, Companion, Landing y shells compartidos.
4. No eliminar capacidad: **esconder complejidad** detrás de intenciones y defaults.
5. Medir Time to Value, completion, abandono inicial y autonomía (primer resultado sin ayuda).

## Consecuencias

- ✅ Criterio común para diseño, copy y revisiones de PR de UI.
- ✅ Hub y landing deben hablar en **intenciones/resultados**, no en catálogo de módulos, en el primer contacto.
- ✅ Companion y automatización: ahorran trabajo sin quitar control (*tú decides*).
- ⚠️ Productos existentes no cumplen de golpe: UX-01 es **norte de diseño**; migrar por superficies de alto tráfico.
- ⚠️ STATUS/madurez no cambian: las tablas 1→1 del doc UX son **objetivo**, no claim de producción.
