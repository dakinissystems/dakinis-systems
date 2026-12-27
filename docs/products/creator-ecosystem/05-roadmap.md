# Roadmap — ecosistema creador

> NOW de plataforma sigue siendo piloto One ([`../../ROADMAP.md`](../../ROADMAP.md)).  
> Creator Workflow (StreamAutomator) está en **NEXT**. Este roadmap **no** lo adelanta a P0.

## Fases

| Fase | Entrega | Depende de |
|------|---------|------------|
| 0 | Esta auditoría + contratos scaffold | Hecho en docs |
| 1 | SA: Twitch live EventSub, salud de integraciones, retry seguro, dashboard de fallos | SA actual |
| 2 | SA: dry-run, runs confirmados, más triggers | Fase 1 |
| 3 | Adaptador OBS WebSocket + Local Bridge mínimo | SA producción lee OBS de este PC con sesión; una regla real consumió `obs.scene.changed` en local y en producción; motor propio no iniciado |
| 4 | AkoeNet: anuncio de directo fiable (sin expandir Assistant a ciegas) | Eventos SA |
| 5 | Stream Studio: decisión de licencia + build OBS Windows, identidad, sin perder capacidades | Legal GPL, matriz funcional de plugins e investigación de usuarios. Toolchain e inventario listos; dictamen y entrevistas pendientes |
| 6 | Stream Studio: perfiles de consumo, preview adaptativa, bridge | Fase 5 |
| 7 | Importación OBS + plugin manager / rollback | Fase 5 |
| 8 | Flow (cables) + AkoeNet en overlay nativo | Fases 4 y 6 |
| 9 | Biblioteca clips, analítica, plantillas | Fases 1–2 |

## Hitos de interoperabilidad (antes del fork)

1. OBS ↔ StreamAutomator (eventos + comandos autorizados). El motor de Stream Studio sigue sin iniciar
2. StreamAutomator ↔ AkoeNet (directo y avisos)
3. Stream Studio foundation (compila, emite, consume poco)

## Fuera de alcance inicial

Encoder cloud, chatbot completo, editor tipo Premiere, TikTok, Kubernetes, microservicio por integración.
