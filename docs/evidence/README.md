# Evidencias

Un control no pasa a verificado porque el runbook lo describa. El artefacto se guarda aquí, con fecha en el nombre, cuando la prueba se ha ejecutado.

**Verificados:**

- `one-jornada-20261207.txt` — One capa B live (`scripts/smoke-one-jornada.ps1` · OneVal · comanda→cocina→entregada + `cash_day`)

**Coherencia F0 / estructura (no cierran B6 ni piloto capa C):**

- `f0-coherence-20261216.txt` — `scripts/smoke-f0-coherence.ps1` (Hub/Core/Auth/Gateway PASS; billing host DNS FAIL — **≠** Billing Live done; TECH-DEBT#B1)
- `des-mirror-YYYYMMDD*.txt` — `scripts/audit-des-mirror.ps1` (canonical `dakinis-shared` vs `packages/` mirror; lista extras; **no** migra a shared)
- `catalog-links-20261216-021917Z.txt` — `-CheckLinks`: **PASS — 0 enlaces relativos Markdown rotos dentro del alcance inspeccionado. No incluye validación de anchors, enlaces externos ni destinos fuera del alcance del script.**
- `struct-s1-s14-close-20261216.txt` — cierre STRUCT S1–S14 (lista-12 archivada; hung recursive gateway search = sin evidence)

**Unit / tooling (no cierran puerta live):**

- `tenant-isolation-unit-20261209.txt` — SEC-067 matriz dos tenants (Core API unit)
- `restore-integrity-unit-20261209.md` — OPS-069 evaluator + hooks en restore scripts/CI
- `ops-070-build-health-unit-20261209.txt` — build-info en código

**Live parcial:**

- `migrations-063-065-supabase-20261210.txt` — 063–065 aplicadas en Supabase
- `billing-webhook-unique-20261210.txt` — BILL-068 `UNIQUE (stripe_event_id)` en vivo
- `billing-webhook-replay-YYYYMMDD.txt` — `scripts/smoke-billing-webhook-replay.ps1` (dual-POST; necesita secret)
- `search-isolation-YYYYMMDD.txt` — DEV-067 Search live gap + unit tenant PASS
- `ops-070-core-health-live-20261210.txt` — prod sin `data.build` (pre-redeploy)
- `ops-070-core-deploy-20261210.txt` — Core prod `cbaa94bb461e`
- `restore-20261210.md` — OPS-069 restore+integrity (dump jul-22; no es dump fresco)

Plantilla / al correr:

- `hub-context-YYYYMMDD.txt` — `scripts/smoke-hub-context.ps1` (viewer + orgContext)

Ejemplos de nombre (plantilla):

- `auth-no-jwt-YYYYMMDD.txt` — arranque sin `JWT_SECRET`
- `auth-iss-aud-YYYYMMDD.txt` — token sin `aud` recibe 401
- `billing-webhook-unique-YYYYMMDD.txt` — `\d billing.stripe_webhook_events`
- `auth-rate-limit-YYYYMMDD.txt` — salida de `scripts/verify-auth-rate-limit.ps1`
- `isolation-export-YYYYMMDD.txt` — `scripts/smoke-tenant-isolation.ps1` (SEC-067 live)
- `auth-session-revoke-YYYYMMDD.txt` — `scripts/smoke-session-revoke.ps1` (condición 3 Auth)
- `restore-YYYYMMDD.md` — ficha de restauración
- `hosp-order-concurrency-YYYYMMDD.txt` — `scripts/smoke-hosp-order-concurrency.ps1` (HOSP-066 live)
- `ops-069-fresh-blocked-YYYYMMDD.txt` — intento dump fresco sin URL
- `copernico-jornada-YYYYMMDD.md` — desde `copernico-jornada-plantilla.md` (PILOT-071)
- `api-keys-legacy-count-YYYYMMDD.txt` — desde `api-keys-legacy-probe.sql` (DEV-H1-LEGACY)
  - `api-keys-legacy-count-20261210.txt` — prod total=0 legacy=0

No se copia un secreto, un token ni una fila de un cliente.
