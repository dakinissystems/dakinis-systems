# Puerta 2 — rol sin permiso no opera (Core admin vs member).
# Provisiona tenant, crea member local, comprueba 403 en rutas admin-only.
#
# Uso:
#   .\scripts\smoke-rbac-role.ps1
#
# Evidencia: docs/evidence/rbac-role-20261210.txt (sin secretos)

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$AuthBase = "https://auth.dakinissystems.com/auth",
  [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$AuthBase = $AuthBase.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMddHHmmssfff"
$day = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\rbac-role-$day.txt"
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
    [IO.File]::WriteAllText($tmp, $Body, [Text.UTF8Encoding]::new($false))
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $Url)
    Remove-Item $tmp -Force
  } else {
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs $Url)
  }
  $raw = [IO.File]::ReadAllText($outFile)
  Remove-Item $outFile -Force
  Write-Log "HTTP $code"
  $j = $null
  try { $j = $raw | ConvertFrom-Json } catch {}
  if ($j.error) {
    $err = if ($j.error -is [string]) { $j.error } else { "$($j.error.code)" }
    Write-Log "error=$err"
  }
  if ($ExpectCodes -and ($ExpectCodes -notcontains $code)) {
    throw "FAIL $Name (HTTP $code)"
  }
  return @{ Code = $code; Json = $j; Raw = $raw }
}

Write-Log "Puerta 2 RBAC role smoke - $stamp" "Green"

# 1) Admin via IdP + bootstrap
$adminEmail = "smoke-rbac-admin-$stamp@dakinis.test"
$adminPass = "DakinisRbacAdmin2026!"
$regBody = (@{ email = $adminEmail; password = $adminPass; name = "RBAC Admin" } | ConvertTo-Json -Compress)
$reg = $null
foreach ($attempt in 1..5) {
  try {
    $reg = Invoke-Json -Name "register admin (try $attempt)" -Url "$AuthBase/register" -Method "POST" -Body $regBody -ExpectCodes @(200, 201)
    break
  } catch {
    if ($attempt -eq 5 -or ("$($_.Exception.Message)" -notmatch "429")) { throw }
    $sleepSec = [Math]::Min(90, 15 * [Math]::Pow(2, $attempt - 1))
    Write-Log "rate_limited sleep ${sleepSec}s" "Yellow"
    Start-Sleep -Seconds $sleepSec
  }
}
$idp = $reg.Json.token
if (-not $idp) { $idp = $reg.Json.accessToken }
$slug = "rbac-$stamp".ToLower() -replace "[^a-z0-9-]", ""
$bootBody = (@{ name = "RBAC Tenant $stamp"; slug = $slug; type = "restaurante"; plan = "starter" } | ConvertTo-Json -Compress)
$boot = Invoke-Json -Name "bootstrap admin tenant" -Url "$CoreBase/auth/bootstrap-tenant" -Method "POST" `
  -Headers @{ Authorization = "Bearer $idp" } -Body $bootBody -ExpectCodes @(200)
$adminJwt = $boot.Json.data.token
if (-not $adminJwt) { $adminJwt = $boot.Json.token }
$biz = [string]$boot.Json.data.business.id
Write-Log "businessId=$biz"

# Decode admin role
try {
  $ap = $adminJwt.Split(".")[1].Replace("-", "+").Replace("_", "/")
  while ($ap.Length % 4) { $ap += "=" }
  $ac = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($ap)) | ConvertFrom-Json
  Write-Log ("adminJwt.role=" + $ac.role)
} catch {}

$adminH = @{ Authorization = "Bearer $adminJwt" }

# 2) Admin can list users
Invoke-Json -Name "admin GET users" -Url "$CoreBase/v1/users" -Headers $adminH -ExpectCodes @(200) | Out-Null

# 3) Admin creates member
$memberEmail = "smoke-rbac-member-$stamp@dakinis.test"
$memberPass = "DakinisRbacMember2026!"
$createBody = (@{ email = $memberEmail; password = $memberPass; role = "member" } | ConvertTo-Json -Compress)
$created = Invoke-Json -Name "admin POST member" -Url "$CoreBase/v1/users" -Method "POST" `
  -Headers $adminH -Body $createBody -ExpectCodes @(200)
$memberId = [string]$created.Json.data.user.id
$memberRole = [string]$created.Json.data.user.role
Write-Log "memberId=$memberId role=$memberRole"

# 4) Member local login
$loginBody = (@{ email = $memberEmail; password = $memberPass } | ConvertTo-Json -Compress)
$login = Invoke-Json -Name "member Core login" -Url "$CoreBase/auth/login" -Method "POST" `
  -Body $loginBody -ExpectCodes @(200)
$memberJwt = $login.Json.data.token
if (-not $memberJwt) { $memberJwt = $login.Json.token }
$loginRole = [string]$login.Json.data.user.role
Write-Log "memberLogin.role=$loginRole"
$memberH = @{ Authorization = "Bearer $memberJwt" }

# 5) Member forbidden on admin routes
$denyUsers = Invoke-Json -Name "member GET users (expect 403)" -Url "$CoreBase/v1/users" -Headers $memberH -ExpectCodes @(403)
$denyCreate = Invoke-Json -Name "member POST users (expect 403)" -Url "$CoreBase/v1/users" -Method "POST" `
  -Headers $memberH -Body (@{ email = "x-$stamp@dakinis.test"; password = "NopeNope12"; role = "member" } | ConvertTo-Json -Compress) `
  -ExpectCodes @(403)
$denyExport = Invoke-Json -Name "member lifecycle export (expect 403)" -Url "$CoreBase/tenant/lifecycle/export" `
  -Headers $memberH -ExpectCodes @(403)

# 6) Admin still allowed
Invoke-Json -Name "admin GET users again" -Url "$CoreBase/v1/users" -Headers $adminH -ExpectCodes @(200) | Out-Null
$adminExport = Invoke-Json -Name "admin lifecycle export" -Url "$CoreBase/tenant/lifecycle/export" `
  -Headers $adminH -ExpectCodes @(200, 401)
# export may need reauth — 401 with REAUTH is ok for "admin reaches gate"; 403 would be wrong
if ($adminExport.Code -eq 403) { throw "FAIL admin export got 403" }
Write-Log ("admin.export.http=" + $adminExport.Code + " err=" + $(if ($adminExport.Json.error) { $adminExport.Json.error.code } else { "" }))

Write-Log "OK - Puerta 2 RBAC: member 403 on users+export; admin allowed" "Green"

$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
$evidence = @(
  "Puerta 2 RBAC role live",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "baseUrl=$BaseUrl",
  "businessId=$biz",
  "memberId=$memberId",
  "memberRole=$memberRole",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS — member FORBIDDEN on GET/POST /v1/users and lifecycle export; admin can manage users."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
