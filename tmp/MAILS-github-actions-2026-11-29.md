# Por qué llegan mails de GitHub Actions (29-nov)

GitHub te manda correo cuando un **workflow falla** y estás en watch del repo / org (Actions → Failed workflows).

## Qué hay en la bandeja (clasificación)

| Asunto (patrón) | Repo | Qué es | ¿Urgente? |
|-----------------|------|--------|-----------|
| `Smoke commercial circuit - main` | `dakinis-systems` | Cron diario 07:00 UTC (`smoke-commercial-circuit.yml`) | **Ruido** si es Cloudflare desde runners · no es caída real |
| `Uptime - main` | `dakinis-chat` | Probe periódico · **fix** `c237330` CF 403 = warning | Solo si UptimeRobot también alerta |
| `Packages install smoke` | `dakinis-systems` | Smoke de `packages/` | Revisar si rompe install |
| `CI - …` / `PR run failed` | core / billing / search / notifications / … | CI de PR o push (deps shared-*, etc.) | Solo si el PR sigue abierto |
| Dependabot `chore(deps)` | varios | Bumps automáticos | No operativo |

## Smoke commercial (el que más se repite 27–29 nov)

- Commit base: `56a22ae` (#98 B11).
- 3 runs programados: **failed ~16–17 s**.
- Desde casa/office los probes dan **200/405** (PASS local).
- Causa típica en Actions: **Cloudflare Bot Fight** a IPs de GitHub → 403 / interstitial → el script tiraba el job → **mail**.
- Bug colateral: el smoke usaba `core…/health` (SPA marketing HTML con 200) en vez de **`/api/health`**.

**Fix merged:** `#99` `0300e90b` (29-nov) — script CF-aware + `/api/health` JSON.

**Regresión run #4 (30-nov):** `HTTP 0` en `core…/api/health` — en runners Linux `curl.exe` no existe → el catch dejaba código 0 y hard-fail. Fix: binario `curl`/`curl.exe`, probe gateway primero, HTTP 0 = warning (UptimeRobot pagea caídas reales).

## Cómo silenciar mails (sin apagar monitores reales)

1. GitHub → **Settings → Notifications → Actions** → desmarcar *Send notifications for failed workflows* (o solo Watching).
2. En cada repo: **Unwatch** / Custom → quitar *Actions*.
3. Mantener **UptimeRobot** como alerta de verdad (`docs/OPERATIONS.md#monitorizacion`).

## Relación con el 429 de Sala/Cocina

**Ninguna.** El 429 era rate-limit de Core por storms del front. Estos mails son CI/cron de GitHub.
