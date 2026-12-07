# Smoke Hub viewer/org context (Internal dashboard + workspaces/me).
# Asserts orgContext + viewer after Internal #10 / Hub #21–#23.
# Usage:
#   .\scripts\smoke-hub-context.ps1
#   .\scripts\smoke-hub-context.ps1 -UserId "uuid" -ServiceKey "key"
param(
    [string]$BaseUrl = "https://api.dakinissystems.com",
    [string]$UserId = $(if ($env:DAKINIS_PLATFORM_USER_ID) { $env:DAKINIS_PLATFORM_USER_ID } else { "" }),
    [string]$ServiceKey = $env:DAKINIS_INTERNAL_SERVICE_KEY,
    [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")

if (-not $UserId) {
    throw "FAIL: set -UserId or DAKINIS_PLATFORM_USER_ID"
}
if (-not $ServiceKey) {
    throw "FAIL: set -ServiceKey or DAKINIS_INTERNAL_SERVICE_KEY"
}

$headers = @{ Authorization = "Bearer $ServiceKey" }
$lines = New-Object System.Collections.Generic.List[string]
function Log([string]$msg) {
    Write-Host $msg
    $lines.Add($msg) | Out-Null
}

Log "Hub context smoke - $BaseUrl user=$UserId"
Log "date=$(Get-Date -Format o)"

function Invoke-JsonGet {
    param([string]$Name, [string]$Url)
    Log ""
    Log "== $Name =="
    Log "GET $Url"
    $outFile = New-TemporaryFile
    $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -H "Authorization: Bearer $ServiceKey" $Url)
    $raw = [System.IO.File]::ReadAllText($outFile)
    Remove-Item $outFile -Force
    Log "HTTP $code"
    if ($code -notmatch "^2") { throw "FAIL $Name (HTTP $code)" }
    $json = $raw | ConvertFrom-Json
    return $json
}

$dash = Invoke-JsonGet -Name "hub dashboard" -Url "$BaseUrl/internal/hub/dashboard/$UserId"
if ($null -eq $dash.viewer -and $null -eq $dash.orgContext -and $null -eq $dash.workspace) {
    throw "FAIL dashboard missing viewer/orgContext/workspace keys"
}
Log "  workspace.id=$($dash.workspace.id) slug=$($dash.workspace.slug)"
Log "  viewer.role=$($dash.viewer.role) roleLabel=$($dash.viewer.roleLabel) isAdmin=$($dash.viewer.isAdmin)"
Log "  orgContext.org=$($dash.orgContext.organizationName) venture=$($dash.orgContext.ventureName) location=$($dash.orgContext.locationName)"

if (-not $dash.workspace -or -not $dash.workspace.id) {
    throw "FAIL dashboard.workspace.id missing (user has no workspace?)"
}
if (-not $dash.viewer -or -not $dash.viewer.role) {
    throw "FAIL dashboard.viewer.role missing"
}
if (-not $dash.orgContext) {
    throw "FAIL dashboard.orgContext missing"
}

$me = Invoke-JsonGet -Name "workspaces/me" -Url "$BaseUrl/internal/workspaces/me/$UserId"
if (-not $me.id) { throw "FAIL workspaces/me.id missing" }
if ($me.id -ne $dash.workspace.id) {
    throw "FAIL workspace id mismatch me=$($me.id) dash=$($dash.workspace.id)"
}
$ventureCount = @($me.ventures).Count
Log "  me.member_role=$($me.member_role) ventures=$ventureCount orgContext.venture_id=$($me.orgContext.venture_id)"

Log ""
Log "OK - Hub context smoke (viewer.role=$($dash.viewer.role) org=$($dash.orgContext.organizationName))"

if (-not $EvidencePath) {
    $stamp = Get-Date -Format "yyyyMMdd"
    $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\hub-context-$stamp.txt"
}
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
# No secrets / emails / full JSON dumps — only structural assertions.
@(
    "hub-context smoke"
    "date=$(Get-Date -Format o)"
    "base=$BaseUrl"
    "userId=$UserId"
    "dashboard.workspace.id=$($dash.workspace.id)"
    "dashboard.viewer.role=$($dash.viewer.role)"
    "dashboard.viewer.roleLabel=$($dash.viewer.roleLabel)"
    "dashboard.orgContext.organizationName=$($dash.orgContext.organizationName)"
    "dashboard.orgContext.ventureId=$($dash.orgContext.ventureId)"
    "dashboard.orgContext.locationId=$($dash.orgContext.locationId)"
    "workspaces.me.id=$($me.id)"
    "workspaces.me.ventures.count=$ventureCount"
    "result=PASS"
) | Set-Content -Path $EvidencePath -Encoding utf8
Log "evidence -> $EvidencePath"
