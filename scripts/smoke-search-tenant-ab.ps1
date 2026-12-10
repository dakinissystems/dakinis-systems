# DEV-067 — A/B index+query isolation live (Search via Core query + Gateway index).
#
# Uso (necesita service key de Search/Core, p.ej. via Railway):
#   npx @railway/cli run --service dakinis-search -- powershell -File .\scripts\smoke-search-tenant-ab.ps1
#
# Evidencia: docs/evidence/search-ab-isolation-YYYYMMDD.txt (sin tokens ni keys)

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$AuthBase = "https://auth.dakinissystems.com/auth",
  [string]$ServiceKey = $(
    if ($env:DAKINIS_INTERNAL_SERVICE_KEY) { $env:DAKINIS_INTERNAL_SERVICE_KEY }
    elseif ($env:DAKINIS_INTERNAL_API_KEY) { $env:DAKINIS_INTERNAL_API_KEY }
    else { "" }
  ),
  [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$AuthBase = $AuthBase.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"
$SearchIndexUrl = "$BaseUrl/search/v1/index"
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMddHHmmssfff"
$day = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\search-ab-isolation-$day.txt"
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
  [IO.File]::WriteAllText($tmp, $Body, [Text.UTF8Encoding]::new($false))
  $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X POST @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $Url)
  $raw = [IO.File]::ReadAllText($outFile)
  Remove-Item $tmp, $outFile -Force
  Write-Log "HTTP $code"
  $j = $null
  try { $j = $raw | ConvertFrom-Json } catch { $j = $null }
  if ($j.error) {
    $err = if ($j.error -is [string]) { $j.error } else { "$($j.error.code)|$($j.error.message)" }
    Write-Log "error=$err"
  }
  if ($ExpectCodes -and ($ExpectCodes -notcontains $code)) {
    throw "FAIL $Name (HTTP $code)"
  }
  return @{ Code = $code; Raw = $raw; Json = $j }
}

function New-SyntheticTenant {
  param([string]$Tag)
  $email = "smoke-search-ab-$Tag-$stamp@dakinis.test"
  $password = "DakinisSearchAb2026!$Tag"
  $regBody = (@{ email = $email; password = $password; name = "Search AB $Tag" } | ConvertTo-Json -Compress)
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
  $slug = "sab-$Tag-$stamp".ToLower() -replace "[^a-z0-9-]", ""
  $bootBody = (@{ name = "Search AB $Tag"; slug = $slug; type = "restaurante"; plan = "starter" } | ConvertTo-Json -Compress)
  $boot = Invoke-JsonPost -Name "bootstrap $Tag" -Url "$CoreBase/auth/bootstrap-tenant" `
    -Headers @{ Authorization = "Bearer $idp" } -Body $bootBody -ExpectCodes @(200)
  $coreJwt = $boot.Json.data.token
  if (-not $coreJwt) { $coreJwt = $boot.Json.token }
  $biz = $null
  if ($boot.Json.data.business.id) { $biz = [string]$boot.Json.data.business.id }
  elseif ($boot.Json.meta.businessId) { $biz = [string]$boot.Json.meta.businessId }
  if (-not $coreJwt -or -not $biz) { throw "FAIL bootstrap $Tag sin coreJwt/businessId" }
  Write-Log ("provisioned.$Tag businessId=$biz")
  return @{ Jwt = $coreJwt; BusinessId = $biz; IdpToken = $idp }
}

function Invoke-CoreSearch {
  param([string]$Name, [string]$CoreJwt, [string]$IdpToken, [string]$Q)
  $url = "$CoreBase/search/query?q=$([uri]::EscapeDataString($Q))&scope=clients"
  Write-Log ""
  Write-Log "== $Name ==" "Cyan"
  Write-Log "GET $url"
  $outFile = New-TemporaryFile
  $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" `
    -H "Authorization: Bearer $CoreJwt" `
    -H "X-Dakinis-Actor: $IdpToken" `
    -H "Accept: application/json" $url)
  $raw = [IO.File]::ReadAllText($outFile)
  Remove-Item $outFile -Force
  Write-Log "HTTP $code"
  $j = $null
  try { $j = $raw | ConvertFrom-Json } catch {}
  $hits = @($j.data.hits)
  $titles = @($hits | ForEach-Object { $_.title }) -join "|"
  Write-Log ("hits={0} tenantId={1} mode={2} titles={3}" -f $hits.Count, $j.data.tenantId, $j.data.mode, $titles)
  if ($j.error) { Write-Log ("error=" + $j.error.code + "|" + $j.error.message) }
  return @{ Code = $code; Json = $j; Hits = $hits }
}

Write-Log "DEV-067 Search A/B isolation - $stamp" "Green"

if (-not $ServiceKey) {
  Write-Log "SKIP: DAKINIS_INTERNAL_SERVICE_KEY ausente (usar railway run --service dakinis-search)." "Yellow"
  $EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
  $blocked = @(
    "DEV-067 Search A/B isolation",
    "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
    "---",
    ($log -join "`n"),
    "---",
    "Verdict: BLOCKED — service key absent locally."
  ) -join "`n"
  $dir = Split-Path -Parent $EvidencePath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  [IO.File]::WriteAllText($EvidencePath, $blocked, [Text.UTF8Encoding]::new($false))
  exit 2
}

$tenantA = New-SyntheticTenant "a"
Start-Sleep -Seconds 1
$tenantB = New-SyntheticTenant "b"

$tokenA = "tokA-$stamp"
$tokenB = "tokB-$stamp"
$idA = "sab-a-$stamp"
$idB = "sab-b-$stamp"

$indexBodyA = (@{
  scope = "clients"
  id = $idA
  title = "AB isolation A $tokenA"
  body = "marker $tokenA tenant private"
  metadata = @{ businessId = $tenantA.BusinessId; product = "smoke-ab"; entity = "paciente" }
} | ConvertTo-Json -Compress -Depth 5)

$indexBodyB = (@{
  scope = "clients"
  id = $idB
  title = "AB isolation B $tokenB"
  body = "marker $tokenB tenant private"
  metadata = @{ businessId = $tenantB.BusinessId; product = "smoke-ab"; entity = "paciente" }
} | ConvertTo-Json -Compress -Depth 5)

$idxA = Invoke-JsonPost -Name "index A" -Url $SearchIndexUrl `
  -Headers @{ Authorization = "Bearer $ServiceKey"; "X-Dakinis-Actor" = $tenantA.IdpToken } `
  -Body $indexBodyA -ExpectCodes @(200, 202)
$idxB = Invoke-JsonPost -Name "index B" -Url $SearchIndexUrl `
  -Headers @{ Authorization = "Bearer $ServiceKey"; "X-Dakinis-Actor" = $tenantB.IdpToken } `
  -Body $indexBodyB -ExpectCodes @(200, 202)
Write-Log ("index.A indexed=" + $idxA.Json.indexed)
Write-Log ("index.B indexed=" + $idxB.Json.indexed)

Start-Sleep -Seconds 2

$ownA = Invoke-CoreSearch -Name "A queries own marker" -CoreJwt $tenantA.Jwt -IdpToken $tenantA.IdpToken -Q $tokenA
$crossA = Invoke-CoreSearch -Name "A queries B marker" -CoreJwt $tenantA.Jwt -IdpToken $tenantA.IdpToken -Q $tokenB
$ownB = Invoke-CoreSearch -Name "B queries own marker" -CoreJwt $tenantB.Jwt -IdpToken $tenantB.IdpToken -Q $tokenB
$crossB = Invoke-CoreSearch -Name "B queries A marker" -CoreJwt $tenantB.Jwt -IdpToken $tenantB.IdpToken -Q $tokenA

function Test-HasMarker {
  param($Hits, [string]$Marker)
  foreach ($h in @($Hits)) {
    $blob = ("{0} {1}" -f $h.title, $h.body)
    if ($blob -match [regex]::Escape($Marker)) { return $true }
  }
  return $false
}

$passOwnA = ($ownA.Code -eq 200) -and (Test-HasMarker $ownA.Hits $tokenA)
$passCrossA = ($crossA.Code -eq 200) -and -not (Test-HasMarker $crossA.Hits $tokenB)
$passOwnB = ($ownB.Code -eq 200) -and (Test-HasMarker $ownB.Hits $tokenB)
$passCrossB = ($crossB.Code -eq 200) -and -not (Test-HasMarker $crossB.Hits $tokenA)

Write-Log ""
Write-Log ("check.ownA=$passOwnA crossA_isolated=$passCrossA ownB=$passOwnB crossB_isolated=$passCrossB") "Cyan"

if (-not ($passOwnA -and $passCrossA -and $passOwnB -and $passCrossB)) {
  throw "FAIL A/B isolation (ownA=$passOwnA crossA=$passCrossA ownB=$passOwnB crossB=$passCrossB)"
}

Write-Log "OK - DEV-067 Search A/B isolation" "Green"

$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
$evidence = @(
  "DEV-067 Search A/B isolation",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "baseUrl=$BaseUrl",
  "businessIdA=$($tenantA.BusinessId)",
  "businessIdB=$($tenantB.BusinessId)",
  "docIdA=$idA",
  "docIdB=$idB",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS — each tenant finds own marker; cross-tenant marker absent."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
