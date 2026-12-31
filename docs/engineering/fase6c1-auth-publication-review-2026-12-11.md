# F6-C.1 — Revisión humana CONTRIBUTING Auth

**Fecha:** 2026-12-11  
**Modo:** solo lectura · CONTRIBUTING **no** modificado  
**Sin:** stage · commit · push · PR  

### Clasificación

# **APPROVED_FOR_COMMIT**

Listo para un commit **exclusivo** de `CONTRIBUTING.md` tras autorización explícita. Excluir los cuatro archivos WIP.

---

## 1. Documento completo (literal)

Path: `platform/auth/CONTRIBUTING.md`

```markdown
# Contributing — Dakinis Auth

## Responsabilidad

**Auth** (`dakinis-auth`) es el **proveedor de identidad compartido** (IdP) del ecosistema Dakinis: sesiones, JWT, OTP/Passkeys y flujos de cuenta usados por Hub, productos y APIs de plataforma.

## Fuente de verdad

| Materia | Dónde |
|---------|--------|
| Estado operativo | Engineering Hub [`docs/STATUS.md`](https://github.com/dakinissystems/dakinis-systems/blob/main/docs/STATUS.md) |
| Contrato HTTP | [`docs/contracts/auth.json`](https://github.com/dakinissystems/dakinis-systems/blob/main/docs/contracts/auth.json) |
| Mapa / naming | [`docs/SYSTEMS.md`](https://github.com/dakinissystems/dakinis-systems/blob/main/docs/SYSTEMS.md) |
| Normas docs (orch) | `docs/CONTRIBUTING.md` en orquestación — **publicación pendiente** (no enlazar como publicado) |

No duplicar tablas largas de madurez en este repo: actualízalas en STATUS.

## Desarrollo local

Requisitos, comandos y esquema → **[`README.md`](./README.md)**.

- Copiar `.env.example` → `.env` y completar en local.
- **Nunca** commitear `.env`, secretos, tokens ni credenciales.

## Cambios locales pendientes (working tree)

Pueden existir modificaciones locales no mergeadas en erase/export y metadata de auditoría (`erase` / `export` controllers y `erase.service`).

| Plano | Estado |
|-------|--------|
| IMPLEMENTED (local WIP) | Posible en el working tree |
| VERIFIED | **No** — sin evidencia de integración registrada aquí |
| DEPLOYED | **No** afirmar |
| ACCEPTED | **No** afirmar |

Hasta integración + evidencia en Engineering Hub: tratar ese WIP como **UNVERIFIED**.

## ADR-018

**ADR-018** (`docs/adr/ADR-018-execution-context.md` en orquestación) permanece **Proposed** (no Accepted). Documento **aún no publicado** en `main` — no tratar el path como URL pública. Ver también menciones relacionadas en [`STATUS`](https://github.com/dakinissystems/dakinis-systems/blob/main/docs/STATUS.md).  
Campos de auditoría en código o metadata **no** implican que la decisión del ADR haya sido aceptada.

## Seguridad

- No añadir secretos, credenciales ni archivos `.env` al repositorio.
- No pegar claves en issues, PRs ni docs.
- Auth en producción: ver STATUS / SECURITY en el Hub de orquestación; no inventar verificaciones no ejecutadas.
```

---

## 2. Estado Git

| Campo | Valor |
|-------|-------|
| Branch | `main` |
| HEAD | `3036b107928af18c6a7d3f742990aa6d1f57d137` (= `origin/main`) |
| Staged | **0** archivos |
| Porcelain | 4× `M` WIP + `?? CONTRIBUTING.md` |
| CONTRIBUTING SHA-256 | `88E3AE00E341AA83FB881687DD41E01C4F56D71960E91318D02A1C16EBA0A3DC` |

### WIP Auth intacto (sigue `M`; hashes = F6-B.1)

| Archivo | SHA-256 |
|---------|---------|
| `package.json` | `230360FD3B33C345072A1C026E2C9DA8A421E8288BE61814455FAF4221392FEC` |
| `src/controllers/erase.controller.js` | `E6FD2565E2C0FAA1D034C8374A1CFDA56F09B94C138F7B90476842FB7C38DEBB` |
| `src/controllers/export.controller.js` | `D039E8677DC2F55DBAE96721A346E1F7B95C3B8100E8E6CB3E8C2BEFCE086CF5` |
| `src/services/erase.service.js` | `EBB02C2CD7879EB884FEAEF1877C3D725CA09CE59CA4C6936D58773082C471B4` |

---

## 3. Revisión de contenido

| Check | Resultado |
|-------|-----------|
| Auth = IdP / identidad compartida | **PASS** |
| URLs absolutas STATUS, SYSTEMS, `auth.json` | **PASS** · existen en `origin/main` |
| `PUBLICATION_PENDING` orch CONTRIBUTING | **PASS** (texto; sin URL falsa) |
| erase/export/audit WIP → UNVERIFIED | **PASS** |
| ADR-018 Proposed; no Accepted; no URL 404 | **PASS** |
| Secretos / credenciales / valores sensibles | **PASS** — ninguno |
| DEPLOYED / VERIFIED / ACCEPTED afirmados | **PASS** — solo negados |
| `../../docs/` residual | **0** |
| `./README.md` relativo | **PASS** |

**Cambios requeridos antes de commit:** ninguno.

---

## 4. Condiciones para el commit (cuando se autorice)

1. Autorización explícita F6-C.1b (o equivalente) para **solo Auth**.  
2. Stage **únicamente** `CONTRIBUTING.md`.  
3. No incluir los cuatro `M` WIP.  
4. No push/PR salvo autorización adicional.

---

## 5. Parada

Esperar autorización explícita para el commit individual de Auth.  
CONTRIBUTING **no** modificado en esta revisión.
