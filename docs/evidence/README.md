# Evidencias

Un control no pasa a verificado porque el runbook lo describa. El artefacto se guarda aquí, con fecha en el nombre, cuando la prueba se ha ejecutado.

**Verificados:**

- `one-jornada-20261207.txt` — One capa B live (`scripts/smoke-one-jornada.ps1` · OneVal · comanda→cocina→entregada + `cash_day`)

Plantilla / al correr:

- `hub-context-YYYYMMDD.txt` — `scripts/smoke-hub-context.ps1` (viewer + orgContext)

Ejemplos de nombre (plantilla):

- `auth-no-jwt-YYYYMMDD.txt` — arranque sin `JWT_SECRET`
- `auth-iss-aud-YYYYMMDD.txt` — token sin `aud` recibe 401
- `billing-webhook-unique-YYYYMMDD.txt` — `\d billing.stripe_webhook_events`
- `auth-rate-limit-YYYYMMDD.txt` — salida de `scripts/verify-auth-rate-limit.ps1`
- `isolation-export-YYYYMMDD.txt` — exportación del tenant A sin filas del tenant B
- `restore-YYYYMMDD.md` — ficha de restauración

No se copia un secreto, un token ni una fila de un cliente.

## STRUCT / coherencia (16 dic 2026)

- `f0-coherence-20261216.txt` — Hub/Core/Auth/Gateway health
- `des-mirror-20261216*.txt` — DES canonical vs packages mirror
- `catalog-links-20261216-021917Z.txt` — relative link check PASS (0 broken)
- `struct-s1-s14-close-20261216.txt` — cierre STRUCT
- `copernico-jornada-plantilla.md` — **TEMPLATE** (≠ EVIDENCE ejecutada)
