# Puerta 7 — acción admin queda en audit log de aplicación (+ append-only meta.audit_logs).
# Uso:
#   npx @railway/cli run --service "Core Back" -- powershell -File .\scripts\smoke-audit-admin.ps1
#
# Evidencia: docs/evidence/audit-app-20261210.txt (sin secretos ni emails)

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
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\audit-app-$day.txt"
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
    [int[]]$ExpectCodes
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
  return @{ Code = $code; Json = $j }
}

if (-not $env:DATABASE_URL) {
  Write-Log "SKIP: DATABASE_URL ausente (usar railway run --service Core Back)." "Yellow"
  exit 2
}

Write-Log "Puerta 7 audit smoke - $stamp" "Green"

$adminEmail = "smoke-audit-admin-$stamp@dakinis.test"
$adminPass = "DakinisAuditAdmin2026!"
$regBody = (@{ email = $adminEmail; password = $adminPass; name = "Audit Admin" } | ConvertTo-Json -Compress)
$reg = $null
foreach ($attempt in 1..5) {
  try {
    $reg = Invoke-Json -Name "register (try $attempt)" -Url "$AuthBase/register" -Method "POST" -Body $regBody -ExpectCodes @(200, 201)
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
$slug = "audit-$stamp".ToLower() -replace "[^a-z0-9-]", ""
$bootBody = (@{ name = "Audit Tenant $stamp"; slug = $slug; type = "restaurante"; plan = "starter" } | ConvertTo-Json -Compress)
$boot = Invoke-Json -Name "bootstrap" -Url "$CoreBase/auth/bootstrap-tenant" -Method "POST" `
  -Headers @{ Authorization = "Bearer $idp" } -Body $bootBody -ExpectCodes @(200)
$adminJwt = $boot.Json.data.token
if (-not $adminJwt) { $adminJwt = $boot.Json.token }
$biz = [string]$boot.Json.data.business.id
Write-Log "businessId=$biz"

$memberEmail = "smoke-audit-member-$stamp@dakinis.test"
$createBody = (@{ email = $memberEmail; password = "DakinisAuditMember2026!"; role = "member" } | ConvertTo-Json -Compress)
$created = Invoke-Json -Name "admin create member (audited)" -Url "$CoreBase/v1/users" -Method "POST" `
  -Headers @{ Authorization = "Bearer $adminJwt" } -Body $createBody -ExpectCodes @(200)
$memberId = [string]$created.Json.data.user.id
Write-Log "memberId=$memberId"

# DB probe via node (same DATABASE_URL)
$probe = @'
import pg from "pg";
const biz = process.env.SMOKE_BIZ_ID;
const memberId = process.env.SMOKE_MEMBER_ID;
const c = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await c.connect();
const schemas = await c.query(`SELECT n.nspname FROM pg_class cl JOIN pg_namespace n ON n.oid=cl.relnamespace WHERE cl.relname='tenant_audit_logs' AND cl.relkind='r'`);
const schema = schemas.rows[0]?.nspname;
if (!schema) { console.log("FAIL no schema"); process.exit(1); }
console.log("schema=" + schema);
console.log("db_user=" + (await c.query("SELECT current_user")).rows[0].current_user);
const rows = await c.query(
  `SELECT action, resource_type, resource_id, actor_user_id, created_at
   FROM ${schema}.tenant_audit_logs
   WHERE business_id=$1 AND action='tenant.user_create' AND resource_id=$2
   ORDER BY created_at DESC LIMIT 1`,
  [biz, memberId]
);
console.log("user_create_hits=" + rows.rows.length);
if (!rows.rows.length) { console.log("FAIL missing audit row"); process.exit(1); }
const r = rows.rows[0];
console.log(`hit action=${r.action} resource=${r.resource_type} at=${r.created_at?.toISOString?.() || r.created_at}`);

// append-only meta.audit_logs
const idRow = await c.query("SELECT gen_random_uuid() AS id");
const id = idRow.rows[0].id;
await c.query(
  `INSERT INTO meta.audit_logs (id, action, resource_type, resource_id, metadata, service)
   VALUES ($1::uuid, $2, $3, $4, $5::jsonb, $6)`,
  [id, "smoke.append_only", "probe", "puerta7", JSON.stringify({ probe: true }), "core"]
);
console.log("meta_insert=ok");
let updateBlocked = false;
let deleteBlocked = false;
try {
  await c.query(`UPDATE meta.audit_logs SET action = action WHERE id = $1::uuid`, [id]);
} catch (e) {
  updateBlocked = String(e.message).includes("append-only");
  console.log("update_error=" + String(e.message).slice(0, 120));
}
try {
  await c.query(`DELETE FROM meta.audit_logs WHERE id = $1::uuid`, [id]);
} catch (e) {
  deleteBlocked = String(e.message).includes("append-only");
  console.log("delete_error=" + String(e.message).slice(0, 120));
}
console.log("append_only.updateBlocked=" + updateBlocked);
console.log("append_only.deleteBlocked=" + deleteBlocked);
if (!updateBlocked || !deleteBlocked) {
  console.log("FAIL append-only trigger");
  process.exit(1);
}
console.log("Verdict: PASS");
await c.end();
'@

$probeFile = Join-Path $PSScriptRoot "..\platform\core\api\_smoke_audit_probe.mjs"
[IO.File]::WriteAllText($probeFile, $probe, [Text.UTF8Encoding]::new($false))
$env:SMOKE_BIZ_ID = $biz
$env:SMOKE_MEMBER_ID = $memberId
Push-Location (Join-Path $PSScriptRoot "..\platform\core\api")
try {
  $out = & node $probeFile
  foreach ($line in $out) { Write-Log $line }
  if (($out -join "`n") -notmatch "Verdict: PASS") { throw "FAIL db probe" }
} finally {
  Pop-Location
  Remove-Item Env:SMOKE_BIZ_ID, Env:SMOKE_MEMBER_ID -ErrorAction SilentlyContinue
  Remove-Item $probeFile -Force -ErrorAction SilentlyContinue
}

Write-Log "OK - Puerta 7 app audit + append-only" "Green"

$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
$evidence = @(
  "Puerta 7 app audit live",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "baseUrl=$BaseUrl",
  "businessId=$biz",
  "memberId=$memberId",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS — tenant.user_create row in tenant_audit_logs; meta.audit_logs UPDATE/DELETE blocked (append-only). Control-plane monthly review still separate (puerta 7 residual)."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
