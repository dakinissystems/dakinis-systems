# DEV-GW-ROUTES — smoke negativo Gateway (health + authz sin secretos en evidence).
# Uso:
#   .\scripts\smoke-gateway-routes.ps1
# Evidencia: docs/evidence/gateway-routes-YYYYMMDD.txt

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\gateway-routes-$stamp.txt"
}

function Write-Log {
  param([string]$Message, [string]$Color = "Gray")
  Write-Host $Message -ForegroundColor $Color
  $log.Add($Message) | Out-Null
}

function Invoke-Code {
  param([string]$Name, [string]$Url, [string[]]$Expect, [hashtable]$Headers = $null)
  $args = @("-sS", "-o", "NUL", "-w", "%{http_code}", "--max-time", "25", "-X", "GET", $Url)
  if ($Headers) {
    foreach ($k in $Headers.Keys) {
      $args += @("-H", "${k}: $($Headers[$k])")
    }
  }
  $code = & curl.exe @args
  $ok = $Expect -contains $code
  $mark = if ($ok) { "PASS" } else { "FAIL" }
  $color = if ($ok) { "Green" } else { "Red" }
  Write-Log ("[{0}] {1} → HTTP {2} (expect {3})" -f $mark, $Name, $code, ($Expect -join "|")) $color
  return @{ Name = $Name; Code = $code; Ok = $ok }
}

Write-Log "DEV-GW-ROUTES smoke — $BaseUrl" "Cyan"
Write-Log ("dateUtc=" + (Get-Date).ToUniversalTime().ToString("o"))

$checks = @(
  (Invoke-Code -Name "GET /health" -Url "$BaseUrl/health" -Expect @("200")),
  (Invoke-Code -Name "GET /core/api/health" -Url "$BaseUrl/core/api/health" -Expect @("200")),
  (Invoke-Code -Name "GET /billing/health" -Url "$BaseUrl/billing/health" -Expect @("200")),
  (Invoke-Code -Name "GET /internal/health" -Url "$BaseUrl/internal/health" -Expect @("200")),
  (Invoke-Code -Name "GET /search/health" -Url "$BaseUrl/search/health" -Expect @("200")),
  (Invoke-Code -Name "GET /notifications/health" -Url "$BaseUrl/notifications/health" -Expect @("200")),
  # Sin credenciales: superficie protegida debe negar, no 200 con datos.
  (Invoke-Code -Name "GET /internal/hub/dashboard/probe (no auth)" -Url "$BaseUrl/internal/hub/dashboard/00000000-0000-0000-0000-000000000001" -Expect @("401", "403")),
  # Core sin x-business-id → 400 BUSINESS_REQUIRED (antes de auth); no es apertura.
  (Invoke-Code -Name "GET /core/api/tenant/restaurant/orders (no business)" -Url "$BaseUrl/core/api/tenant/restaurant/orders" -Expect @("400", "401", "403")),
  # Negocio inexistente → 404; con auth ausente también 401/403. Nunca 200 con payload.
  (Invoke-Code -Name "GET /core/api/tenant/restaurant/orders (biz, no auth)" -Url "$BaseUrl/core/api/tenant/restaurant/orders" -Expect @("401", "403", "404") -Headers @{ "x-business-id" = "biz_smoke_probe" }),
  # Core /auth/me sin business → 400; no abre sesión.
  (Invoke-Code -Name "GET /core/api/auth/me (no auth)" -Url "$BaseUrl/core/api/auth/me" -Expect @("400", "401", "403")),
  (Invoke-Code -Name "GET /billing/admin (no auth)" -Url "$BaseUrl/billing/admin" -Expect @("401", "403", "404")),
  # Bearer basura: no debe abrir.
  (Invoke-Code -Name "GET /internal/hub/dashboard/probe (bad bearer)" -Url "$BaseUrl/internal/hub/dashboard/00000000-0000-0000-0000-000000000001" -Expect @("401", "403") -Headers @{ Authorization = "Bearer not-a-real-token" })
)

$failed = @($checks | Where-Object { -not $_.Ok })
$verdict = if ($failed.Count -eq 0) { "PASS" } else { "FAIL ($($failed.Count) checks)" }
Write-Log ""
Write-Log "Verdict: $verdict" $(if ($failed.Count -eq 0) { "Green" } else { "Red" })

$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
@(
  "DEV-GW-ROUTES — gateway negative/positive smoke",
  "baseUrl=$BaseUrl",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  ""
) + $log | Set-Content -Path $EvidencePath -Encoding utf8
Write-Log "Wrote $EvidencePath" "DarkGray"

if ($failed.Count -gt 0) { exit 1 }
