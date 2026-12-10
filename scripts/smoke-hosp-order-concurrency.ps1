# HOSP-066-ACCEPT — dos escrituras concurrentes sobre la misma comanda → VERSION_CONFLICT.
# Tenant sintético (no Copérnico). Uso:
#   .\scripts\smoke-hosp-order-concurrency.ps1 -Provision
#   # o con JWT Core existente:
#   $env:DAKINIS_CORE_JWT=...; $env:DAKINIS_BUSINESS_ID=biz_...
#   .\scripts\smoke-hosp-order-concurrency.ps1
#
# Evidencia: docs/evidence/hosp-order-concurrency-YYYYMMDD.txt (sin secretos)

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$AuthBase = "https://auth.dakinissystems.com/auth",
  [string]$CoreJwt = $env:DAKINIS_CORE_JWT,
  [string]$BusinessId = $env:DAKINIS_BUSINESS_ID,
  [string]$EvidencePath = "",
  [switch]$Provision,
  [int]$MaxAttempts = 6
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$AuthBase = $AuthBase.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\hosp-order-concurrency-$stamp.txt"
}

function Write-Log {
  param([string]$Message, [string]$Color = "Gray")
  Write-Host $Message -ForegroundColor $Color
  $log.Add($Message) | Out-Null
}

function Invoke-Json {
  param(
    [string]$Name,
    [string]$Url,
    [string]$Method = "GET",
    [hashtable]$Headers = @{},
    [string]$Body = $null,
    [int[]]$ExpectCodes = $null
  )
  Write-Log ""
  Write-Log "== $Name ==" "Cyan"
  Write-Log "$Method $Url"
  $headerArgs = @()
  foreach ($k in $Headers.Keys) {
    $headerArgs += "-H"
    $headerArgs += "${k}: $($Headers[$k])"
  }
  $outFile = New-TemporaryFile
  if ($Body) {
    $tmp = New-TemporaryFile
    [System.IO.File]::WriteAllText($tmp, $Body, [Text.UTF8Encoding]::new($false))
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $Url)
    Remove-Item $tmp -Force
  } else {
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs $Url)
  }
  $raw = [System.IO.File]::ReadAllText($outFile)
  Remove-Item $outFile -Force
  Write-Log "HTTP $code"
  $j = $null
  try { $j = $raw | ConvertFrom-Json } catch { $j = $null }
  if ($j.error) {
    $err = if ($j.error -is [string]) { $j.error } else { "$($j.error.code)" }
    Write-Log "error=$err"
  } elseif ($j.data) {
    Write-Log ("ok keys=" + [string]::Join(",", @($j.data.PSObject.Properties.Name)))
  }
  if ($ExpectCodes -and ($ExpectCodes -notcontains $code)) {
    throw "FAIL $Name (HTTP $code)"
  }
  return @{ Code = $code; Raw = $raw; Json = $j }
}

function Register-WithBackoff {
  param([string]$Email, [string]$Password, [string]$Name)
  $body = (@{ email = $Email; password = $Password; name = $Name } | ConvertTo-Json -Compress)
  foreach ($attempt in 1..5) {
    try {
      $reg = Invoke-Json -Name "register (try $attempt)" -Url "$AuthBase/register" -Method "POST" -Body $body -ExpectCodes @(200, 201)
      $tok = $reg.Json.token
      if (-not $tok) { $tok = $reg.Json.accessToken }
      if (-not $tok) { throw "FAIL register sin token" }
      return $tok
    } catch {
      if ($attempt -eq 5 -or ("$($_.Exception.Message)" -notmatch "429")) { throw }
      $sleepSec = [Math]::Min(90, 15 * [Math]::Pow(2, $attempt - 1))
      Write-Log "rate_limited; sleep ${sleepSec}s" "Yellow"
      Start-Sleep -Seconds $sleepSec
    }
  }
  throw "FAIL register"
}

if ($Provision -or (-not $CoreJwt -or -not $BusinessId)) {
  Write-Log "HOSP-066 provision synthetic tenant via $AuthBase" "Green"
  $stampLocal = Get-Date -Format "yyyyMMddHHmmssfff"
  $email = "smoke-hosp-$stampLocal@dakinis.test"
  $password = "DakinisHosp2026!"
  $idp = Register-WithBackoff -Email $email -Password $password -Name "Hosp Concurrency"
  $slug = "hosp-c-$stampLocal".ToLower() -replace "[^a-z0-9-]", ""
  $bootBody = (@{ name = "Hosp Concurrency"; slug = $slug; type = "restaurante"; plan = "starter" } | ConvertTo-Json -Compress)
  $boot = Invoke-Json -Name "bootstrap-tenant" -Url "$CoreBase/auth/bootstrap-tenant" -Method "POST" `
    -Headers @{ Authorization = "Bearer $idp" } -Body $bootBody -ExpectCodes @(200)
  $CoreJwt = $boot.Json.data.token
  if (-not $CoreJwt) { $CoreJwt = $boot.Json.token }
  $BusinessId = [string]$boot.Json.data.business.id
  if (-not $BusinessId) { $BusinessId = [string]$boot.Json.meta.businessId }
  if (-not $CoreJwt -or -not $BusinessId) { throw "FAIL bootstrap sin jwt/businessId" }
  Write-Log "provisioned businessId=$BusinessId slug=$slug"
}

$headers = @{
  Authorization   = "Bearer $CoreJwt"
  "x-business-id" = $BusinessId
}

Write-Log "HOSP-066 order concurrency smoke - $BaseUrl" "Green"
Write-Log "businessId=$BusinessId (id only)"

Invoke-Json -Name "Core health" -Url "$CoreBase/health" -ExpectCodes @(200) | Out-Null

$menuGet = Invoke-Json -Name "GET menu" -Url "$CoreBase/tenant/restaurant/menu" -Headers $headers -ExpectCodes @(200)
$items = @($menuGet.Json.data.menu)
if ($items.Count -lt 1) { $items = @($menuGet.Json.data.items) }
$dish = $items | Where-Object { $_.id -and -not $_.soldOut } | Select-Object -First 1
if (-not $dish) {
  $createBody = (@{
    create = @(@{
      name     = "Smoke dish concurrency"
      nameEs   = "Plato smoke concurrencia"
      category = "Smoke"
      priceEur = 5.5
    })
  } | ConvertTo-Json -Compress -Depth 5)
  $createdMenu = Invoke-Json -Name "PATCH menu create dish" -Url "$CoreBase/tenant/restaurant/menu" -Method "PATCH" `
    -Headers $headers -Body $createBody -ExpectCodes @(200)
  $items = @($createdMenu.Json.data.menu)
  $dish = $items | Where-Object { $_.id } | Select-Object -First 1
}
if (-not $dish) { throw "FAIL no menu item" }
$menuId = [string]$dish.id
$unitPrice = 5.5
if ($dish.priceEur) { $unitPrice = [double]$dish.priceEur }
Write-Log "dishId=$menuId price=$unitPrice"

$conflictSeen = $false
$winnerVersion = $null
$orderId = $null
$attemptUsed = 0

for ($attempt = 1; $attempt -le $MaxAttempts; $attempt++) {
  $attemptUsed = $attempt
  $tag = Get-Date -Format "HHmmssfff"
  $orderBody = (@{
    channel      = "salon"
    table        = "C$tag"
    customerName = "Concurrency $tag"
    lines        = @(@{
      menuId    = $menuId
      name      = "Smoke dish"
      qty       = 1
      unitPrice = $unitPrice
    })
  } | ConvertTo-Json -Compress -Depth 5)

  $created = Invoke-Json -Name "POST order (attempt $attempt)" -Url "$CoreBase/tenant/restaurant/orders" -Method "POST" `
    -Headers $headers -Body $orderBody -ExpectCodes @(200, 201)
  $order = $created.Json.data.order
  if (-not $order) { $order = $created.Json.data }
  if (-not $order.id) { throw "FAIL order.id missing" }
  $orderId = [string]$order.id
  $v0 = [int]($order.version)
  if ($v0 -le 0) { $v0 = 1 }
  Write-Log "orderId=$orderId version=$v0"

  $url = "$CoreBase/tenant/restaurant/orders/$orderId"
  $bodyA = (@{ notes = "actor-A-$tag" } | ConvertTo-Json -Compress)
  $bodyB = (@{ notes = "actor-B-$tag" } | ConvertTo-Json -Compress)

  Write-Log "== parallel PATCH notes A/B ==" "Cyan"
  $patchScript = {
    param($Url, $Jwt, $Biz, $Body)
    $tmp = [IO.Path]::GetTempFileName()
    $out = [IO.Path]::GetTempFileName()
    try {
      [IO.File]::WriteAllText($tmp, $Body, [Text.UTF8Encoding]::new($false))
      $code = & curl.exe -s -o $out -w "%{http_code}" -X PATCH `
        -H "Authorization: Bearer $Jwt" `
        -H "x-business-id: $Biz" `
        -H "Content-Type: application/json" `
        --data-binary "@$tmp" $Url
      return @{ Code = [int]("$code".Trim()); Raw = [IO.File]::ReadAllText($out) }
    } finally {
      Remove-Item $tmp, $out -Force -ErrorAction SilentlyContinue
    }
  }
  $jobA = Start-Job -ScriptBlock $patchScript -ArgumentList $url, $CoreJwt, $BusinessId, $bodyA
  $jobB = Start-Job -ScriptBlock $patchScript -ArgumentList $url, $CoreJwt, $BusinessId, $bodyB
  $null = Wait-Job -Job $jobA, $jobB -Timeout 60
  $resA = Receive-Job $jobA
  $resB = Receive-Job $jobB
  Remove-Job $jobA, $jobB -Force -ErrorAction SilentlyContinue

  $codeA = [int]$resA.Code
  $codeB = [int]$resB.Code
  $rawA = [string]$resA.Raw
  $rawB = [string]$resB.Raw
  Write-Log "PATCH_A HTTP $codeA"
  Write-Log "PATCH_B HTTP $codeB"
  $errA = $null
  $errB = $null
  try {
    $jA = $rawA | ConvertFrom-Json
    if ($jA.error) { $errA = if ($jA.error -is [string]) { $jA.error } else { $jA.error.code } }
  } catch {}
  try {
    $jB = $rawB | ConvertFrom-Json
    if ($jB.error) { $errB = if ($jB.error -is [string]) { $jB.error } else { $jB.error.code } }
  } catch {}
  if ($errA) { Write-Log "A.error=$errA" }
  if ($errB) { Write-Log "B.error=$errB" }

  $codes = @($codeA, $codeB)
  $errs = @($errA, $errB)
  if (($codes -contains 200) -and ($errs -contains "VERSION_CONFLICT")) {
    $conflictSeen = $true
    $winnerRaw = if ($codeA -eq 200) { $rawA } else { $rawB }
    $winnerNotes = $null
    try {
      $wj = $winnerRaw | ConvertFrom-Json
      $wo = $wj.data.order
      if (-not $wo) { $wo = $wj.data }
      if ($wo.version) { $winnerVersion = [int]$wo.version }
      $winnerNotes = $wo.notes
    } catch {}
    $list = Invoke-Json -Name "GET orders after conflict" -Url "$CoreBase/tenant/restaurant/orders" -Headers $headers -ExpectCodes @(200)
    $found = @($list.Json.data.orders) | Where-Object { $_.id -eq $orderId } | Select-Object -First 1
    if ($found -and $found.version) { $winnerVersion = [int]$found.version }
    if ($found -and $found.notes) { $winnerNotes = $found.notes }
    Write-Log "final.version=$winnerVersion notes=$winnerNotes"
    if (-not $winnerVersion -or $winnerVersion -lt 2) {
      throw "FAIL expected version>=2 after one winning write, got $winnerVersion"
    }
    break
  }
  Write-Log ("attempt ${attempt}: no VERSION_CONFLICT pair (codes=$codeA/$codeB) — retry") "Yellow"
}

if (-not $conflictSeen) {
  throw "FAIL no VERSION_CONFLICT after $MaxAttempts parallel attempts"
}

Write-Log "OK - HOSP-066 live VERSION_CONFLICT observed" "Green"

$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
$evidence = @(
  "HOSP-066 order concurrency live",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "baseUrl=$BaseUrl",
  "businessId=$BusinessId",
  "orderId=$orderId",
  "attempts=$attemptUsed",
  "finalVersion=$winnerVersion",
  "note=same JWT two parallel PATCH; actor identity identical — proves optimistic lock, not distinct RBAC actors",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS VERSION_CONFLICT under parallel PATCH; version advanced. Distinct two-user actors still optional."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
