# Dakinis Systems — orquestación

Repositorio remoto: [github.com/dakinissystems/dakinis-systems](https://github.com/dakinissystems/dakinis-systems).

**No es el README de marca** (eso es el [perfil de organización](https://github.com/dakinissystems)). Aquí se versiona cómo se **conectan y operan** las piezas: gateway HTTP, Docker local, contratos, esquemas SQL, legal y scaffolds de plataforma.

Vocabulario y plantillas: [`docs/DOC-STANDARDS.md`](./docs/DOC-STANDARDS.md) · Estado real: [`docs/STATUS.md`](./docs/STATUS.md).

---

## Capas

| Capa | Qué es | Dónde vive |
|------|--------|------------|
| **Edge / infra** | Cloudflare, Gateway, Docker, Railway | `infrastructure/` (`docker/`, `gateway/`, `cloudflare/`, `railway/`) |
| **Plataforma** | Auth, Billing, Hub, Internal, AI, Search, Notifications, Knowledge, DES | checkouts locales bajo `platform/` (repos propios, ignorados aquí) |
| **Productos** | One (Core), LifeFlow, StreamAutomator, AkoeNet, Tabletop, NEXUS, Landing | checkouts locales bajo `apps/` + `platform/core` |
| **Paquetes** | DES / shared npm | `packages/` → canónico [`dakinis-shared`](https://github.com/dakinissystems/dakinis-shared) |

```text
Cloudflare → Gateway (api.dakinissystems.com)
                 │
    Auth · Hub · Productos (One · LifeFlow · SA · AkoeNet · …)
                 │
    Billing · Internal · AI · Search · Notifications · Knowledge
                 │
              DES (paquetes; no un servicio Railway)
```

Mapa detallado: [`docs/SYSTEMS.md`](./docs/SYSTEMS.md).

---

## Canónico vs copia de trabajo

| Componente | Fuente de verdad | Cómo sincronizar |
|------------|------------------|------------------|
| Contratos HTTP | `docs/contracts/` en este repo | Actualizar en el mismo PR que el gateway |
| Gateway rutas | `infrastructure/gateway/` | + `docs/rules.md` |
| DES / shared UI | `packages/` en este repo | El remoto `dakinis-shared` no está en la org pública. No enlazar una URL que responde 404 |
| SQL / migraciones | `docs/supabase/migrations/` | Orden en `RUN-ORDER.md` |
| Estado go-live | `docs/STATUS.md` | Solo aquí |

---

## Clon público vs workspace de desarrollo

Este repo es el **repo de control**: versiona la orquestación, no el código de los servicios. El workspace de desarrollo local añade checkouts de otros repos, que aquí están en `.gitignore`.

| Qué | En el clon público | Cómo se obtiene |
|-----|--------------------|-----------------|
| `infrastructure/`, `packages/`, `docs/`, `scripts/`, `tools/` | ✅ Sí | `git clone` de este repo |
| `apps/fitness-platform/` | ✅ Sí | Versionado aquí (excepción en `.gitignore`) |
| `platform/{auth,core,ai,billing,hub,internal,knowledge,notifications,search}` | ❌ No | [`scripts/clone-platform.ps1`](./scripts/clone-platform.ps1) — salvo `dakinis-core`, requieren acceso a repos privados |
| `apps/akoenet/{Client,Server}` | ❌ No | [`scripts/clone-akoenet.ps1`](./scripts/clone-akoenet.ps1) — `Server` es privado |
| `apps/lifeflow` | ❌ No | [`scripts/clone-finanzas.ps1`](./scripts/clone-finanzas.ps1) — privado |
| `apps/streamautomator` | ❌ No | `git clone https://github.com/dakinissystems/dakinis-streamautomator apps/streamautomator` |

Consecuencias:

- **Con solo el clon público** puedes validar configuración (compose, Nginx), contratos, paquetes de `packages/` y documentación. Es lo que reproduce el CI de este repo; los pasos que necesitan `platform/` o `apps/` se omiten si no están.
- **El stack completo** (`scripts/dev.ps1`) requiere todos los checkouts anteriores, y por tanto acceso a la org.

---

## Arranque local

Requisitos: Docker Desktop, PowerShell y el workspace completo (sección anterior).

```powershell
.\scripts\dev.ps1
```

Qué hace: crea `infrastructure/docker/.env` / `.env.dev` si faltan y levanta `compose.full.yml` + `compose.dev.yml` (stack local detrás del gateway).

Detalle: [`infrastructure/docker/README.md`](./infrastructure/docker/README.md) · Gateway: [`infrastructure/gateway/README.md`](./infrastructure/gateway/README.md)

Prefijos en `localhost:80` (dev): `/auth/`, `/core/`, `/streamautomator/`, `/akoenet/`, `/fitness/`, …

Comprobar: health del gateway y de un prefijo (p. ej. `/core/api/health` según compose).

---

## Integración — checklist

Antes de merge/deploy si tocas el borde HTTP:

1. [ ] Ruta en [`infrastructure/gateway/`](./infrastructure/gateway/)
2. [ ] Contrato en [`docs/contracts/`](./docs/contracts/)
3. [ ] Reglas en [`docs/rules.md`](./docs/rules.md)
4. [ ] Auth: JWT `sub` / `tenantId` / `role`; verify vía `/auth/verify` cuando aplique
5. [ ] Smoke health del servicio + prefijo gateway
6. [ ] Actualizar [`STATUS.md`](./docs/STATUS.md) si cambia madurez

Servicios de plataforma: plantilla [`docs/README-TEMPLATE-SERVICE.md`](./docs/README-TEMPLATE-SERVICE.md).

---

## Documentación

| Recurso | Contenido |
|---------|-----------|
| [`docs/README.md`](./docs/README.md) | Índice (source of truth) |
| [`docs/DOC-STANDARDS.md`](./docs/DOC-STANDARDS.md) | Vocabulario, madurez, dominios |
| [`docs/STATUS.md`](./docs/STATUS.md) | Estado / go-live |
| [`docs/SYSTEMS.md`](./docs/SYSTEMS.md) | Mapa productos y plataforma |
| [`docs/OPERATIONS.md`](./docs/OPERATIONS.md) | Deploy, health, monitorización |
| [`docs/SECURITY.md`](./docs/SECURITY.md) | Checklist seguridad |
| [`docs/RUNBOOKS/`](./docs/RUNBOOKS/) | Procedimientos |
| [`docs/contracts/`](./docs/contracts/) | Contratos HTTP |

> Este repo puede mencionar DNS internos y puertos para ops. **No** documentar secretos ni claves. En forks públicos, revisar qué detalle operativo se expone.
