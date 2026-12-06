# Nómina — smoke mutante — 2026-12-06

## Código

| Pieza | Estado |
|-------|--------|
| Script | `scripts/smoke-payroll.ps1` |
| Core bool PG | [#82](https://github.com/dakinissystems/dakinis-core/pull/82) merged (`active` literal `1` → bound `true`) |
| Core DATE map | [#83](https://github.com/dakinissystems/dakinis-core/pull/83) merged (`effectiveFrom`/`endOn` → `YYYY-MM-DD`) |
| Tenant | OneVal `oneval-smoke-1206` / `biz_ed686d6793cd4626` |

## Flujo

settings enable → jurisdiction → component BASE → engagement → period → run → assert line BASE$tag = 300000 → pay → approve

## Evidencia live **PASS**

```
OK - Payroll smoke mutante complete (jurisdiction=SMK211634 run=prun_397b36c72c9a46f1 slip=pslip_6f6d05dd9f994d68)
```

Slip gross/net 900000 incluye residuales de smokes previos con `jurisdiction_code=""`; el assert fija la línea del component del run.

Pre-#82: engagement 500 `column "active" is of type boolean but expression is of type integer`.  
Pre-#83: run 400 `Sin conceptos vigentes` (Date vs string en `selectComponents`).
