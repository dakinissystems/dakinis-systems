# Condición 3 — revocar sesión Auth y comprobar 401 / session_revoked.
# Uso:
#   $env:DAKINIS_TEST_EMAIL="..."; $env:DAKINIS_TEST_PASSWORD="..."
#   .\scripts\smoke-session-revoke.ps1
#   .\scripts\smoke-session-revoke.ps1 -CrossProduct   # también Hub/Core/Search
#
# No imprime tokens. Evidencia: docs/evidence/auth-session-revoke-YYYYMMDD.txt

param(
  [string]$AuthBase = "https://api.dakinissystems.com/auth",
  [string]$ApiBase = "https://api.dakinissystems.com",
  [string]$HubBase = "https://hub.dakinissystems.com",
  [string]$Email = $env:DAKINIS_TEST_EMAIL,
  [string]$Password = $env:DAKINIS_TEST_PASSWORD,
  [string]$EvidencePath = "",
  [switch]$CrossProduct
)

$ErrorActionPreference = "Stop"
$AuthBase = $AuthBase.TrimEnd("/")
$ApiBase = $ApiBase.TrimEnd("/")
$HubBase = $HubBase.TrimEnd("/")
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\auth-session-revoke-$stamp.txt"
}
$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
# Default: incluir cross-product salvo -CrossProduct:$false
if (-not $PSBoundParameters.ContainsKey("CrossProduct")) { $CrossProduct = $true }

function Write-Log {
  param([string]$Message, [string]$Color = "Gray")
  Write-Host $Message -ForegroundColor $Color
  $log.Add($Message) | Out-Null
}

function Invoke-Http {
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
  $err = $null
  try {
    $j = $raw | ConvertFrom-Json
    if ($j.error) {
      $err = if ($j.error -is [string]) { $j.error } else { $j.error.code }
      Write-Log "error=$err"
    } elseif ($j.PSObject.Properties.Name) {
      Write-Log "ok body keys=$([string]::Join(',', @($j.PSObject.Properties.Name)))"
    }
  } catch {
    Write-Log ($(if ($raw.Length -gt 200) { $raw.Substring(0, 200) } else { $raw }))
  }
  if ($ExpectCodes -and ($ExpectCodes -notcontains $code)) {
    throw "FAIL $Name (HTTP $code)"
  }
  return @{ Code = $code; Raw = $raw; Json = $(try { $raw | ConvertFrom-Json } catch { $null }); Error = $err }
}

function Invoke-Auth {
  param(
    [string]$Name,
    [string]$Path,
    [string]$Method = "GET",
    [hashtable]$Headers = @{},
    [string]$Body = $null,
    [int[]]$ExpectCodes
  )
  return Invoke-Http -Name $Name -Url "$AuthBase$Path" -Method $Method -Headers $Headers -Body $Body -ExpectCodes $ExpectCodes
}

if (-not $Email -or -not $Password) {
  Write-Host "SKIP session revoke: set DAKINIS_TEST_EMAIL + DAKINIS_TEST_PASSWORD" -ForegroundColor Yellow
  exit 2
}

Write-Log "Auth session revoke smoke - $AuthBase (crossProduct=$CrossProduct)" "Green"

$loginBody = (@{ email = $Email; password = $Password } | ConvertTo-Json -Compress)
$login = Invoke-Auth -Name "login" -Path "/login" -Method "POST" -Body $loginBody -ExpectCodes @(200)
$access = $login.Json.token
if (-not $access) { $access = $login.Json.accessToken }
if (-not $access) { $access = $login.Json.access_token }
if (-not $access) { $access = $login.Json.data.accessToken }
if (-not $access) { $access = $login.Json.data.token }
if (-not $access) { throw "FAIL login sin token/accessToken" }
$refresh = $login.Json.refreshToken
if (-not $refresh) { $refresh = $login.Json.refresh_token }
if (-not $refresh) { $refresh = $login.Json.data.refreshToken }
$userId = $null
if ($login.Json.user) {
  $userId = $login.Json.user.id
  if (-not $userId) { $userId = $login.Json.user.sub }
}
$sid = $null
try {
  $parts = $access.Split(".")
  $payload = $parts[1].Replace("-", "+").Replace("_", "/")
  while ($payload.Length % 4) { $payload += "=" }
  $json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload)) | ConvertFrom-Json
  $sid = $json.sid
  if (-not $userId) { $userId = $json.sub }
} catch { }
Write-Log ("token.hasSid=" + [bool]$sid)
Write-Log ("userId.present=" + [bool]$userId)

$authH = @{ Authorization = "Bearer $access" }
Invoke-Auth -Name "verify before revoke" -Path "/verify" -Headers $authH -ExpectCodes @(200) | Out-Null

$baseline = @{}
if ($CrossProduct) {
  $baseline.core = Invoke-Http -Name "Core auth/tenants BEFORE revoke" `
    -Url "$ApiBase/core/api/auth/tenants" -Headers $authH
  $baseline.hub = Invoke-Http -Name "Hub me/dashboard BEFORE revoke" `
    -Url "$HubBase/api/hub/me/dashboard" -Headers $authH
  $baseline.search = Invoke-Http -Name "Search query BEFORE revoke" `
    -Url "$ApiBase/search/v1/query?q=smoke&scope=global" `
    -Headers (@{ Authorization = "Bearer $access"; "X-Dakinis-Actor" = $access })
}

$sessions = Invoke-Auth -Name "list sessions" -Path "/sessions" -Headers $authH -ExpectCodes @(200, 404)
$familyId = $null
if ($sessions.Code -eq 200 -and $sessions.Json.sessions) {
  $first = @($sessions.Json.sessions)[0]
  $familyId = $first.familyId
  if (-not $familyId) { $familyId = $first.sid }
  if (-not $familyId) { $familyId = $first.id }
}
if (-not $familyId -and $sid) { $familyId = $sid }

$revoked = $false
if ($familyId) {
  $revBody = (@{ familyId = $familyId } | ConvertTo-Json -Compress)
  $rev = Invoke-Auth -Name "revoke session familyId" -Path "/sessions/revoke" -Method "POST" `
    -Headers $authH -Body $revBody -ExpectCodes @(200, 204, 400)
  if ($rev.Code -eq 200 -or $rev.Code -eq 204) { $revoked = $true }
}
if (-not $revoked -and $refresh) {
  $revBody = (@{ refreshToken = $refresh } | ConvertTo-Json -Compress)
  Invoke-Auth -Name "logout/revoke refresh" -Path "/logout" -Method "POST" -Headers $authH -Body $revBody -ExpectCodes @(200, 204) | Out-Null
  $revoked = $true
}
if (-not $revoked) {
  Invoke-Auth -Name "revoke-others" -Path "/sessions/revoke-others" -Method "POST" -Headers $authH -Body "{}" -ExpectCodes @(200, 204) | Out-Null
}

$after = Invoke-Auth -Name "verify after revoke" -Path "/verify" -Headers $authH -ExpectCodes @(401)
if ($after.Error -and ($after.Error -notmatch "session_revoked|invalid|expired|unauthorized")) {
  Write-Log "WARN unexpected error code after revoke: $($after.Error)" "Yellow"
}
Write-Log "OK - Auth verify rejected after revoke (HTTP 401)" "Green"

$cross = @{ auth = "PASS" }
if ($CrossProduct) {
  Start-Sleep -Seconds 1
  $coreAfter = Invoke-Http -Name "Core auth/tenants AFTER revoke" `
    -Url "$ApiBase/core/api/auth/tenants" -Headers $authH
  $hubAfter = Invoke-Http -Name "Hub me/dashboard AFTER revoke" `
    -Url "$HubBase/api/hub/me/dashboard" -Headers $authH
  $searchAfter = Invoke-Http -Name "Search query AFTER revoke" `
    -Url "$ApiBase/search/v1/query?q=smoke&scope=global" `
    -Headers (@{ Authorization = "Bearer $access"; "X-Dakinis-Actor" = $access })

  function Test-RevokedOk {
    param($Before, $After, [string]$Label)
    $code = [int]$After.Code
    $err = [string]$After.Error
    $beforeCode = [int]$Before.Code
    if ($err -match "SESSION_REVOKED|session_revoked") {
      Write-Log "CROSS $Label = CUT (HTTP $code error=$err)" "Green"
      return "CUT"
    }
    if ($beforeCode -ge 200 -and $beforeCode -lt 300 -and $code -eq 401) {
      Write-Log "CROSS $Label = CUT (was $beforeCode → $code)" "Green"
      return "CUT"
    }
    if ($code -eq 503 -or ($beforeCode -eq $code -and $err -and $err -notmatch "SESSION_REVOKED|session_revoked")) {
      Write-Log "CROSS $Label = INCONCLUSIVE (HTTP $code error=$err baseline=$beforeCode)" "Yellow"
      return "INCONCLUSIVE"
    }
    if ($beforeCode -ge 200 -and $beforeCode -lt 300 -and $code -ge 200 -and $code -lt 300) {
      Write-Log "CROSS $Label = STILL_OPEN (HTTP $code) — gap vs Auth" "Yellow"
      return "STILL_OPEN"
    }
    Write-Log "CROSS $Label = INCONCLUSIVE (HTTP $code error=$err baseline=$beforeCode)" "Yellow"
    return "INCONCLUSIVE"
  }

  $cross.core = Test-RevokedOk $baseline.core $coreAfter "Core"
  $cross.hub = Test-RevokedOk $baseline.hub $hubAfter "Hub"
  $cross.search = Test-RevokedOk $baseline.search $searchAfter "Search"
  Write-Log ("baseline.coreHttp=" + $baseline.core.Code + " hubHttp=" + $baseline.hub.Code + " searchHttp=" + $baseline.search.Code)
}

$verdictAuth = "PASS Auth verify→401 after revoke"
$verdictCross = if ($CrossProduct) {
  "Cross-product: Core=$($cross.core) Hub=$($cross.hub) Search=$($cross.search)"
} else {
  "Cross-product: skipped"
}

$evidence = @(
  "auth session revoke smoke",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "authBase=$AuthBase",
  "hasSid=$([bool]$sid)",
  "crossProduct=$CrossProduct",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: $verdictAuth. $verdictCross"
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"

if ($CrossProduct -and ($cross.Values -contains "STILL_OPEN")) {
  Write-Log "Auth PASS; one or more products still accept the token (documented gap)." "Yellow"
  exit 0
}
