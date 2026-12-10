# Condición 3 — revocar sesión Auth y comprobar 401 / session_revoked.
# Uso:
#   $env:DAKINIS_TEST_EMAIL="..."; $env:DAKINIS_TEST_PASSWORD="..."
#   .\scripts\smoke-session-revoke.ps1
#
# No imprime tokens. Evidencia: docs/evidence/auth-session-revoke-YYYYMMDD.txt

param(
  [string]$AuthBase = "https://api.dakinissystems.com/auth",
  [string]$Email = $env:DAKINIS_TEST_EMAIL,
  [string]$Password = $env:DAKINIS_TEST_PASSWORD,
  [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$AuthBase = $AuthBase.TrimEnd("/")
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\auth-session-revoke-$stamp.txt"
}
$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)

function Write-Log {
  param([string]$Message, [string]$Color = "Gray")
  Write-Host $Message -ForegroundColor $Color
  $log.Add($Message) | Out-Null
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
  $url = "$AuthBase$Path"
  Write-Log ""
  Write-Log "== $Name ==" "Cyan"
  Write-Log "$Method $Path"
  $headerArgs = @()
  foreach ($k in $Headers.Keys) {
    $headerArgs += "-H"
    $headerArgs += "${k}: $($Headers[$k])"
  }
  $outFile = New-TemporaryFile
  if ($Body) {
    $tmp = New-TemporaryFile
    [System.IO.File]::WriteAllText($tmp, $Body, [Text.UTF8Encoding]::new($false))
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $url)
    Remove-Item $tmp -Force
  } else {
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs $url)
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
    } else {
      Write-Log "ok body keys=$([string]::Join(',', @($j.PSObject.Properties.Name)))"
    }
  } catch {
    Write-Log ($(if ($raw.Length -gt 200) { $raw.Substring(0, 200) } else { $raw }))
  }
  if ($ExpectCodes -notcontains $code) {
    throw "FAIL $Name (HTTP $code)"
  }
  return @{ Code = $code; Raw = $raw; Json = $(try { $raw | ConvertFrom-Json } catch { $null }); Error = $err }
}

if (-not $Email -or -not $Password) {
  Write-Host "SKIP session revoke: set DAKINIS_TEST_EMAIL + DAKINIS_TEST_PASSWORD" -ForegroundColor Yellow
  exit 2
}

Write-Log "Auth session revoke smoke - $AuthBase" "Green"

$loginBody = (@{ email = $Email; password = $Password } | ConvertTo-Json -Compress)
$login = Invoke-Auth -Name "login" -Path "/login" -Method "POST" -Body $loginBody -ExpectCodes @(200)
# Auth actual: { token, refreshToken, sid, user } (también acepta alias accessToken)
$access = $login.Json.token
if (-not $access) { $access = $login.Json.accessToken }
if (-not $access) { $access = $login.Json.access_token }
if (-not $access) { $access = $login.Json.data.accessToken }
if (-not $access) { $access = $login.Json.data.token }
if (-not $access) { throw "FAIL login sin token/accessToken" }
$refresh = $login.Json.refreshToken
if (-not $refresh) { $refresh = $login.Json.refresh_token }
if (-not $refresh) { $refresh = $login.Json.data.refreshToken }
$sid = $null
try {
  $parts = $access.Split(".")
  $payload = $parts[1].Replace("-", "+").Replace("_", "/")
  while ($payload.Length % 4) { $payload += "=" }
  $json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload)) | ConvertFrom-Json
  $sid = $json.sid
} catch { }
Write-Log ("token.hasSid=" + [bool]$sid)

$authH = @{ Authorization = "Bearer $access" }
Invoke-Auth -Name "verify before revoke" -Path "/verify" -Headers $authH -ExpectCodes @(200) | Out-Null

# Prefer revoke-others / revoke current session if listed
$sessions = Invoke-Auth -Name "list sessions" -Path "/sessions" -Headers $authH -ExpectCodes @(200, 404)
$sessionId = $null
if ($sessions.Code -eq 200 -and $sessions.Json.sessions) {
  $sessionId = @($sessions.Json.sessions)[0].id
}
if ($sessionId) {
  $revBody = (@{ sessionId = $sessionId } | ConvertTo-Json -Compress)
  Invoke-Auth -Name "revoke session" -Path "/sessions/revoke" -Method "POST" -Headers $authH -Body $revBody -ExpectCodes @(200, 204) | Out-Null
} elseif ($refresh) {
  $revBody = (@{ refreshToken = $refresh } | ConvertTo-Json -Compress)
  Invoke-Auth -Name "logout/revoke refresh" -Path "/logout" -Method "POST" -Headers $authH -Body $revBody -ExpectCodes @(200, 204) | Out-Null
} else {
  Invoke-Auth -Name "revoke-others" -Path "/sessions/revoke-others" -Method "POST" -Headers $authH -Body "{}" -ExpectCodes @(200, 204) | Out-Null
}

$after = Invoke-Auth -Name "verify after revoke" -Path "/verify" -Headers $authH -ExpectCodes @(401)
if ($after.Error -and ($after.Error -notmatch "session_revoked|invalid|expired|unauthorized")) {
  Write-Log "WARN unexpected error code after revoke: $($after.Error)" "Yellow"
}

Write-Log "OK - access token rejected after revoke (HTTP 401)" "Green"

$evidence = @(
  "auth session revoke smoke",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "authBase=$AuthBase",
  "hasSid=$([bool]$sid)",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS Auth verify→401 after revoke. Cross-product Redis/webhook still separate evidence."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
