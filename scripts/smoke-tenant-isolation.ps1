# SEC-067 — aislamiento live entre dos tenants (Core).
#
# Uso (JWT existentes):
#   $env:DAKINIS_TENANT_A_JWT="..."; $env:DAKINIS_BUSINESS_ID_A="biz_..."
#   $env:DAKINIS_TENANT_B_JWT="..."; $env:DAKINIS_BUSINESS_ID_B="biz_..."
#   .\scripts\smoke-tenant-isolation.ps1
#
# Uso (API keys):
#   $env:DAKINIS_API_KEY_A="dak_tk_..."; $env:DAKINIS_BUSINESS_ID_A="biz_..."
#   $env:DAKINIS_API_KEY_B="dak_tk_..."; $env:DAKINIS_BUSINESS_ID_B="biz_..."
#   .\scripts\smoke-tenant-isolation.ps1
#
# Auto-provision sintético (Auth register + Core bootstrap-tenant):
#   .\scripts\smoke-tenant-isolation.ps1 -Provision
#
# Evidencia: docs/evidence/isolation-export-YYYYMMDD.txt (sin secretos ni payloads de cliente)

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$AuthBase = "https://auth.dakinissystems.com/auth",
  [string]$JwtA = $env:DAKINIS_TENANT_A_JWT,
  [string]$JwtB = $env:DAKINIS_TENANT_B_JWT,
  [string]$ApiKeyA = $env:DAKINIS_API_KEY_A,
  [string]$ApiKeyB = $env:DAKINIS_API_KEY_B,
  [string]$BusinessIdA = $env:DAKINIS_BUSINESS_ID_A,
  [string]$BusinessIdB = $env:DAKINIS_BUSINESS_ID_B,
  [string]$EvidencePath = "",
  [switch]$Provision
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$AuthBase = $AuthBase.TrimEnd("/")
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

function Invoke-JsonPost {
  param(
    [string]$Name,
    [string]$Url,
    [hashtable]$Headers = @{},
    [string]$Body,
    [int[]]$ExpectCodes
  )
  Write-Log ""
  Write-Log "== $Name ==" "Cyan"
  Write-Log "POST $Url"
  $headerArgs = @()
  foreach ($k in $Headers.Keys) {
    $headerArgs += "-H"
    $headerArgs += "${k}: $($Headers[$k])"
  }
  $tmp = New-TemporaryFile
  $outFile = New-TemporaryFile
  [System.IO.File]::WriteAllText($tmp, $Body, [Text.UTF8Encoding]::new($false))
  $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X POST @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $Url)
  $raw = [System.IO.File]::ReadAllText($outFile)
  Remove-Item $tmp, $outFile -Force
  Write-Log "HTTP $code"
  $j = $null
  try { $j = $raw | ConvertFrom-Json } catch { $j = $null }
  if ($j.error) {
    $err = if ($j.error -is [string]) { $j.error } else { "$($j.error.code)" }
    Write-Log "error=$err"
  }
  if ($ExpectCodes -and ($ExpectCodes -notcontains $code)) {
    throw "FAIL $Name (HTTP $code)"
  }
  return @{ Code = $code; Raw = $raw; Json = $j }
}

function New-SyntheticTenant {
  param([string]$Tag)
  $stampLocal = Get-Date -Format "yyyyMMddHHmmssfff"
  $email = "smoke-iso-$Tag-$stampLocal@dakinis.test"
  $password = "DakinisIso2026!$Tag"
  $regBody = (@{ email = $email; password = $password; name = "Iso $Tag" } | ConvertTo-Json -Compress)
  $reg = $null
  foreach ($attempt in 1..5) {
    try {
      $reg = Invoke-JsonPost -Name "register $Tag (try $attempt)" -Url "$AuthBase/register" -Body $regBody -ExpectCodes @(200, 201)
      break
    } catch {
      if ($attempt -eq 5 -or ("$($_.Exception.Message)" -notmatch "429")) { throw }
      $sleepSec = [Math]::Min(90, 15 * [Math]::Pow(2, $attempt - 1))
      Write-Log "register $Tag rate_limited; sleep ${sleepSec}s" "Yellow"
      Start-Sleep -Seconds $sleepSec
    }
  }
  $idp = $reg.Json.token
  if (-not $idp) { $idp = $reg.Json.accessToken }
  if (-not $idp) { throw "FAIL register $Tag sin token" }
  $slug = "iso-$Tag-$stampLocal".ToLower() -replace "[^a-z0-9-]", ""
  $bootBody = (@{ name = "Iso Tenant $Tag"; slug = $slug; type = "restaurante"; plan = "starter" } | ConvertTo-Json -Compress)
  $boot = Invoke-JsonPost -Name "bootstrap $Tag" -Url "$CoreBase/auth/bootstrap-tenant" `
    -Headers @{ Authorization = "Bearer $idp" } -Body $bootBody -ExpectCodes @(200)
  $coreJwt = $boot.Json.data.token
  if (-not $coreJwt) { $coreJwt = $boot.Json.token }
  $biz = $null
  if ($boot.Json.data.business.id) { $biz = [string]$boot.Json.data.business.id }
  elseif ($boot.Json.meta.businessId) { $biz = [string]$boot.Json.meta.businessId }
  if (-not $coreJwt -or -not $biz) { throw "FAIL bootstrap $Tag sin coreJwt/businessId" }
  Write-Log ("provisioned.$Tag businessId=$biz slug=$slug")
  return @{ Jwt = $coreJwt; BusinessId = $biz; Slug = $slug; IdpToken = $idp; Password = $password }
}

function Get-ReauthToken {
  param([string]$IdpToken, [string]$Password, [string]$Tag)
  $body = (@{ password = $Password } | ConvertTo-Json -Compress)
  $res = Invoke-JsonPost -Name "reauth $Tag" -Url "$AuthBase/reauth" `
    -Headers @{ Authorization = "Bearer $IdpToken" } -Body $body -ExpectCodes @(200)
  $tok = $res.Json.reauthToken
  if (-not $tok) { throw "FAIL reauth $Tag sin reauthToken" }
  Write-Log ("reauth.$Tag issued expiresIn=" + $res.Json.expiresIn)
  return $tok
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
  try {
    $j = $raw | ConvertFrom-Json
    if ($j.error) {
      Write-Log ("error.code=" + $j.error.code + " message=" + $j.error.message)
    } elseif ($Path -eq "/health" -or $Name -match "health") {
      $build = $j.data.build.commitShort
      if (-not $build) { $build = $j.data.build.commit }
      Write-Log ("health.status=" + $j.data.status + " build=" + $build)
    } elseif ($j.data -and $null -ne $j.data.orders) {
      Write-Log ("orders.count=" + @($j.data.orders).Count + " businessId=" + $j.meta.businessId)
    } elseif ($j.data -and $j.data.export) {
      Write-Log ("export.businessId=" + $j.data.export.businessId)
    } elseif ($j.data -and $j.data.business -and $j.data.schema) {
      Write-Log ("export.businessId=" + $j.data.business.id + " schema=" + $j.data.schema)
    } else {
      Write-Log ("ok keys=" + [string]::Join(",", @($j.data.PSObject.Properties.Name)) + " businessId=" + $j.meta.businessId)
    }
  } catch {
    $safe = $raw
    if ($safe.Length -gt 200) { $safe = $safe.Substring(0, 200) + "...[truncated]" }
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

$IdpTokenA = $null
$IdpPasswordA = $null
$IdpTokenB = $null
$IdpPasswordB = $null
if ($Provision) {
  Write-Log "SEC-067 provision synthetic A/B via $AuthBase" "Green"
  $tenantA = New-SyntheticTenant "a"
  Start-Sleep -Seconds 1
  $tenantB = New-SyntheticTenant "b"
  $JwtA = $tenantA.Jwt
  $JwtB = $tenantB.Jwt
  $BusinessIdA = $tenantA.BusinessId
  $BusinessIdB = $tenantB.BusinessId
  $IdpTokenA = $tenantA.IdpToken
  $IdpPasswordA = $tenantA.Password
  $IdpTokenB = $tenantB.IdpToken
  $IdpPasswordB = $tenantB.Password
  $ApiKeyA = $null
  $ApiKeyB = $null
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
o:
  .\scripts\smoke-tenant-isolation.ps1 -Provision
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
if ($listA.Json.meta.businessId -and $listA.Json.meta.businessId -ne $BusinessIdA) {
  throw "FAIL A orders meta.businessId=$($listA.Json.meta.businessId) esperado $BusinessIdA"
}

# 2) JWT/API de A no opera como B: mismatch o empty según modo auth
if ($JwtA) {
  # Con Bearer el tenant sale del JWT; forzar header B no debe abrir B.
  $crossHeaders = @{ Authorization = "Bearer $JwtA"; "x-business-id" = $BusinessIdB }
  $cross = Invoke-Core -Name "A JWT + header B → mismatch/own-tenant" -Path "/tenant/restaurant/orders" `
    -Headers $crossHeaders -ExpectCodes @(200, 401, 403)
  if ($cross.Code -eq 200) {
    $crossBiz = [string]$cross.Json.meta.businessId
    if ($crossBiz -eq $BusinessIdB) {
      throw "FAIL A JWT + header B abrió tenant B"
    }
    if ($crossBiz -and $crossBiz -ne $BusinessIdA) {
      throw "FAIL cross meta.businessId=$crossBiz inesperado"
    }
    Write-Log "cross.keptOwnTenant businessId=$crossBiz"
  }
}

# 3) API key A con business B → no autentica / mismatch
if ($ApiKeyA) {
  $badKey = @{ "x-api-key" = $ApiKeyA; "x-business-id" = $BusinessIdB }
  Invoke-Core -Name "API key A + business B" -Path "/tenant/restaurant/orders" `
    -Headers $badKey -ExpectCodes @(401, 403, 404) | Out-Null
}

# 4) Export de A: sin step-up → REAUTH; con reauth → solo tenant A
$reauthA = $null
$exportGate = Invoke-Core -Name "A lifecycle export sin reauth" -Path "/tenant/lifecycle/export" `
  -Headers $headersA -ExpectCodes @(200, 401, 403)
$exportNote = "skipped"
if ($exportGate.Code -eq 200) {
  $exportA = $exportGate
} elseif ($IdpTokenA -and $IdpPasswordA) {
  $reauthA = Get-ReauthToken -IdpToken $IdpTokenA -Password $IdpPasswordA -Tag "a"
  $headersExportA = @{ Authorization = "Bearer $JwtA"; "X-Reauth-Token" = $reauthA }
  $exportA = Invoke-Core -Name "A lifecycle export con reauth" -Path "/tenant/lifecycle/export" `
    -Headers $headersExportA -ExpectCodes @(200)
} else {
  $exportA = $exportGate
}

if ($exportA.Code -eq 200) {
  $exportRaw = $exportA.Raw
  if ($exportRaw -match [regex]::Escape($BusinessIdB)) {
    throw "FAIL export de A contiene businessId de B"
  }
  $expBid = $null
  if ($exportA.Json.data.business.id) { $expBid = [string]$exportA.Json.data.business.id }
  elseif ($exportA.Json.data.export.businessId) { $expBid = [string]$exportA.Json.data.export.businessId }
  elseif ($exportA.Json.data.businessId) { $expBid = [string]$exportA.Json.data.businessId }
  if ($expBid -and $expBid -ne $BusinessIdA) {
    throw "FAIL export.businessId=$expBid esperado $BusinessIdA"
  }
  Write-Log "exportA.ok businessId=$expBid (B absent)"
  $exportNote = "ok businessId=$expBid"

  # Reauth de A no debe abrir export de B (subject mismatch)
  if ($reauthA -and $JwtB) {
    $crossExport = Invoke-Core -Name "A reauth + B JWT → export" -Path "/tenant/lifecycle/export" `
      -Headers @{ Authorization = "Bearer $JwtB"; "X-Reauth-Token" = $reauthA } `
      -ExpectCodes @(200, 401, 403)
    if ($crossExport.Code -eq 200) {
      throw "FAIL reauth de A no debe autorizar export de B"
    }
    Write-Log ("crossExport.blocked code=" + $crossExport.Json.error.code)
  }
} elseif ($exportA.Json.error) {
  $exportNote = "reauth_or_forbidden code=$($exportA.Json.error.code)"
  Write-Log "exportA.notFullyProbed $exportNote (orders+cross-auth still apply)"
}

# 5) B también responde en su tenant
$listB = Invoke-Core -Name "B lists own orders" -Path "/tenant/restaurant/orders" -Headers $headersB -ExpectCodes @(200)
if ($listB.Json.meta.businessId -and $listB.Json.meta.businessId -ne $BusinessIdB) {
  throw "FAIL B orders meta.businessId=$($listB.Json.meta.businessId) esperado $BusinessIdB"
}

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
  "provisioned=$Provision",
  "exportProbe=$exportNote",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS Core isolation (A/B orders + cross-header). Export=$exportNote. Search/worker still separate."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
