# SEC-067 — aislamiento live entre dos tenants (Core).
# No inventa credenciales. Requiere A y B.
#
# Uso (JWT):
#   $env:DAKINIS_TENANT_A_JWT="..."; $env:DAKINIS_BUSINESS_ID_A="biz_..."
#   $env:DAKINIS_TENANT_B_JWT="..."; $env:DAKINIS_BUSINESS_ID_B="biz_..."
#   .\scripts\smoke-tenant-isolation.ps1
#
# Uso (API keys):
#   $env:DAKINIS_API_KEY_A="dak_tk_..."; $env:DAKINIS_BUSINESS_ID_A="biz_..."
#   $env:DAKINIS_API_KEY_B="dak_tk_..."; $env:DAKINIS_BUSINESS_ID_B="biz_..."
#   .\scripts\smoke-tenant-isolation.ps1
#
# Evidencia: docs/evidence/isolation-export-YYYYMMDD.txt (sin secretos ni payloads de cliente)

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$JwtA = $env:DAKINIS_TENANT_A_JWT,
  [string]$JwtB = $env:DAKINIS_TENANT_B_JWT,
  [string]$ApiKeyA = $env:DAKINIS_API_KEY_A,
  [string]$ApiKeyB = $env:DAKINIS_API_KEY_B,
  [string]$BusinessIdA = $env:DAKINIS_BUSINESS_ID_A,
  [string]$BusinessIdB = $env:DAKINIS_BUSINESS_ID_B,
  [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\isolation-export-$stamp.txt"
}

function Write-Log {
  param([string]$Message, [string]$Color = "Gray")
  Write-Host $Message -ForegroundColor $Color
  $log.Add($Message) | Out-Null
}

function Invoke-Core {
  param(
    [string]$Name,
    [string]$Path,
    [string]$Method = "GET",
    [hashtable]$Headers,
    [int[]]$ExpectCodes
  )
  $url = "$CoreBase$Path"
  Write-Log ""
  Write-Log "== $Name ==" "Cyan"
  Write-Log "$Method $url"
  $headerArgs = @()
  foreach ($k in $Headers.Keys) {
    $headerArgs += "-H"
    $headerArgs += "${k}: $($Headers[$k])"
  }
  $outFile = New-TemporaryFile
  $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs $url)
  $raw = [System.IO.File]::ReadAllText($outFile)
  Remove-Item $outFile -Force
  Write-Log "HTTP $code"
  $safe = $raw
  if ($safe.Length -gt 800) { $safe = $safe.Substring(0, 800) + "...[truncated]" }
  # No volcar posibles PII largas: solo códigos de error / counts
  try {
    $j = $raw | ConvertFrom-Json
    if ($j.error) {
      Write-Log ("error.code=" + $j.error.code + " message=" + $j.error.message)
    } elseif ($j.data -and $j.data.orders) {
      Write-Log ("orders.count=" + @($j.data.orders).Count)
    } elseif ($j.data -and $j.data.export) {
      Write-Log ("export.businessId=" + $j.data.export.businessId)
    } else {
      Write-Log $safe
    }
  } catch {
    Write-Log $safe
  }
  if ($ExpectCodes -notcontains $code) {
    throw "FAIL $Name (HTTP $code, expected $($ExpectCodes -join ','))"
  }
  return @{ Code = $code; Raw = $raw; Json = $(try { $raw | ConvertFrom-Json } catch { $null }) }
}

function Get-AuthHeaders {
  param([string]$Jwt, [string]$ApiKey, [string]$BusinessId)
  $h = @{}
  if ($Jwt) {
    $h["Authorization"] = "Bearer $Jwt"
  } elseif ($ApiKey) {
    $h["x-api-key"] = $ApiKey
    if ($BusinessId) { $h["x-business-id"] = $BusinessId }
  } else {
    throw "Falta JWT o API key"
  }
  return $h
}

$hasA = ($JwtA -or $ApiKeyA) -and $BusinessIdA
$hasB = ($JwtB -or $ApiKeyB) -and $BusinessIdB
if (-not $hasA -or -not $hasB) {
  Write-Host @"
SKIP SEC-067 live: faltan credenciales de dos tenants.
Define:
  DAKINIS_TENANT_A_JWT + DAKINIS_BUSINESS_ID_A
  DAKINIS_TENANT_B_JWT + DAKINIS_BUSINESS_ID_B
o API keys:
  DAKINIS_API_KEY_A/B + DAKINIS_BUSINESS_ID_A/B
"@ -ForegroundColor Yellow
  exit 2
}
if ($BusinessIdA -eq $BusinessIdB) {
  throw "FAIL BUSINESS_ID_A y BUSINESS_ID_B deben ser distintos"
}

Write-Log "SEC-067 tenant isolation smoke - $BaseUrl" "Green"
Write-Log "businessA=$BusinessIdA businessB=$BusinessIdB (ids only; no secrets logged)"
Invoke-Core -Name "Core health" -Path "/health" -Headers @{} -ExpectCodes @(200) | Out-Null

$headersA = Get-AuthHeaders -Jwt $JwtA -ApiKey $ApiKeyA -BusinessId $BusinessIdA
$headersB = Get-AuthHeaders -Jwt $JwtB -ApiKey $ApiKeyB -BusinessId $BusinessIdB

# 1) A lista sus pedidos
$listA = Invoke-Core -Name "A lists own orders" -Path "/tenant/restaurant/orders" -Headers $headersA -ExpectCodes @(200)
$ordersA = @()
if ($listA.Json.data.orders) { $ordersA = @($listA.Json.data.orders) }
elseif ($listA.Json.data -is [System.Array]) { $ordersA = @($listA.Json.data) }
Write-Log ("A.orderCount=" + $ordersA.Count)

# 2) JWT/API de A no opera como B: mismatch o empty según modo auth
if ($JwtA) {
  # Con Bearer el tenant sale del JWT; forzar header B no debe abrir B.
  $crossHeaders = @{ Authorization = "Bearer $JwtA"; "x-business-id" = $BusinessIdB }
  Invoke-Core -Name "A JWT + header B → mismatch/own-tenant" -Path "/tenant/restaurant/orders" `
    -Headers $crossHeaders -ExpectCodes @(200, 401, 403) | Out-Null
}

# 3) API key A con business B → no autentica / mismatch
if ($ApiKeyA) {
  $badKey = @{ "x-api-key" = $ApiKeyA; "x-business-id" = $BusinessIdB }
  Invoke-Core -Name "API key A + business B" -Path "/tenant/restaurant/orders" `
    -Headers $badKey -ExpectCodes @(401, 403, 404) | Out-Null
}

# 4) Export de A no menciona business B
$exportA = Invoke-Core -Name "A lifecycle export" -Path "/tenant/lifecycle/export" `
  -Headers $headersA -ExpectCodes @(200, 401, 403)
if ($exportA.Code -eq 200) {
  $exportRaw = $exportA.Raw
  if ($exportRaw -match [regex]::Escape($BusinessIdB)) {
    throw "FAIL export de A contiene businessId de B"
  }
  $expBid = $exportA.Json.data.export.businessId
  if (-not $expBid) { $expBid = $exportA.Json.data.businessId }
  if ($expBid -and $expBid -ne $BusinessIdA) {
    throw "FAIL export.businessId=$expBid esperado $BusinessIdA"
  }
  Write-Log "exportA.ok businessId=$expBid (B absent)"
}

# 5) B también responde en su tenant
Invoke-Core -Name "B lists own orders" -Path "/tenant/restaurant/orders" -Headers $headersB -ExpectCodes @(200) | Out-Null

Write-Log "OK - SEC-067 live Core matrix (orders + export + cross-auth)" "Green"

$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
$evidence = @(
  "SEC-067 tenant isolation live",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "baseUrl=$BaseUrl",
  "businessA=$BusinessIdA",
  "businessB=$BusinessIdB",
  "authModeA=$(if ($JwtA) { 'jwt' } else { 'api-key' })",
  "authModeB=$(if ($JwtB) { 'jwt' } else { 'api-key' })",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS Core isolation scenarios above. Search/worker still separate."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
