# ADR-019 — Companion: runtime local híbrido con Policy Engine primero

**Estado:** Accepted · 17 dic 2026 · repo [`dakinis-companion`](https://github.com/dakinissystems/dakinis-companion) (nombre de trabajo) · contrato **v0.4.0** · Gate → Security & Efficiency v0.4 (**mínimo cerrado**; B5/peer-ACL residuales)

## Contexto

Queremos un compañero digital (inspirado conceptualmente en JARVIS, con identidad propia de tipo *companion*) que sirva a la vez de asistente personal en el equipo y de inteligencia transversal del ecosistema Dakinis (Hub, Desktop/OS, Browser, One, Railway, Supabase, GitHub).

Restricciones:

- El consumo en reposo de RAM, CPU, GPU y batería es una prioridad (alineado con las optimizaciones de Browser, Messenger y Dakinis OS).
- Debe funcionar sin Internet dentro de las capacidades locales.
- Las acciones destructivas, externas o de producción no pueden quedar en manos del modelo.
- Existen proyectos open source tipo JARVIS útiles como referencia, pero con licencias y madurez heterogéneas.
- Companion **no** es solo el chatbot de Dakinis: es una capa de asistencia personal (Dakinis + herramientas independientes).

## Decisión

1. **Producto propio**, no función de Hub: repo `dakinis-companion`. Transporte NDJSON pipe/socket. Contrato → [`companion-ipc.json`](../contracts/companion-ipc.json).
2. **Policy Engine (Guardian) antes que capacidades.** Autonomía A0–A3, riesgo R0–R4, deny-by-default, R4 always deny, aprobaciones de un solo uso ligadas a la operación exacta, auditoría append-only, emergency stop. Grants solo en disco.
3. **Guardian protege todo acceso a recursos**, no solo `executor.run`: memoria, FS, proveedores (local vs cloud), conectores futuros.
4. **Separar operaciones cognitivas** (razonar/consultar con grant) **de operaciones con efectos** (mutar, egress, deploy, FS write).
5. **Inteligencia híbrida** con router medible; local-first; cloud off por defecto; `provider.probe` + umbrales env.
6. **Identidad separada del modelo** (Identity · Intelligence · Capabilities).
7. **Security & Efficiency Gate v0.4** antes de voz / Hub amplio / conectores reales: sin shell hasta aislamiento OS; eficiencia demostrada con benchmarks, no solo intención.
8. **Reutilizar, no copiar** dependencias (Ollama, whisper, Piper…) como candidatos; no clonar un JARVIS entero.

## Consecuencias

- ✅ Runtime con límites verificables por tests; capacidades detrás del Guardian.
- ✅ Desktop cliente parcial; memoria con procedencia/confianza/vigencia; FS jail + budgets.
- ✅ Gate v0.4 mínimo cerrado (A–E). Residuales: peer ACL del pipe, GPU/batería laptop, sandbox OS (B5) si se reabre shell.
- ⚠️ Nombre definitivo abierto (CMP-NAME).
- ⚪ Experimental: no forzar STATUS hasta gate + cliente E2E sólido.
