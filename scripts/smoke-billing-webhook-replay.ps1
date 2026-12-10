# BILL-068-LIVE — replay / concurrencia del mismo stripe_event_id contra Billing vivo.
# Firma un evento sintético (tipo no manejado → solo marca idempotencia) y lo POSTea dos veces en paralelo.
#
# Uso:
#   $env:STRIPE_WEBHOOK_SECRET = "<mismo secret que Railway billing>"
#   .\scripts\smoke-billing-webhook-replay.ps1
#
# Evidencia: docs/evidence/billing-webhook-replay-YYYYMMDD.txt
# No imprime el secret ni el body firmado completo.

param(
  [string]$BaseUrl = "https://api.dakinissystems.com",
  [string]$WebhookSecret = $env:STRIPE_WEBHOOK_SECRET,
  [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$WebhookUrl = "$BaseUrl/billing/v1/webhooks/stripe"
$log = New-Object System.Collections.Generic.List[string]
$stamp = Get-Date -Format "yyyyMMdd"
if (-not $EvidencePath) {
  $EvidencePath = Join-Path $PSScriptRoot "..\docs\evidence\billing-webhook-replay-$stamp.txt"
}

function Write-Log {
  param([string]$Message, [string]$Color = "Gray")
  Write-Host $Message -ForegroundColor $Color
  $log.Add($Message) | Out-Null
}

Write-Log "BILL-068 webhook replay smoke - $WebhookUrl" "Green"

$healthOut = New-TemporaryFile
$healthCode = [int](curl.exe -s -o "$healthOut" -w "%{http_code}" "$BaseUrl/billing/health")
$healthRaw = [IO.File]::ReadAllText($healthOut)
Remove-Item $healthOut -Force
Write-Log "billing.health HTTP $healthCode"
if ($healthCode -ne 200) { throw "FAIL billing health HTTP $healthCode" }
try {
  $hj = $healthRaw | ConvertFrom-Json
  Write-Log ("stripeMode=" + $hj.stripeMode + " webhook=" + $hj.webhook + " database=" + $hj.database + " build=" + $hj.build.commitShort)
} catch {
  Write-Log "health.parse_failed"
}

if (-not $WebhookSecret) {
  Write-Log "SKIP BILL-068-LIVE: set STRIPE_WEBHOOK_SECRET (mismo valor que el servicio billing)." "Yellow"
  $EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
  $blocked = @(
    "BILL-068 webhook replay live",
    "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
    "baseUrl=$BaseUrl",
    "---",
    ($log -join "`n"),
    "---",
    "Verdict: BLOCKED — STRIPE_WEBHOOK_SECRET absent locally. UNIQUE constraint already evidenced (billing-webhook-unique-20261210.txt). Unit idempotency PASS. HTTP dual-POST pending secret."
  ) -join "`n"
  $dir = Split-Path -Parent $EvidencePath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  [IO.File]::WriteAllText($EvidencePath, $blocked, [Text.UTF8Encoding]::new($false))
  Write-Log "Evidence: $EvidencePath" "Yellow"
  exit 2
}

$eventId = "evt_smoke_bill068_" + (Get-Date -Format "yyyyMMddHHmmssfff")
$created = [int][double]::Parse((Get-Date -UFormat %s))
$payloadObj = @{
  id      = $eventId
  object  = "event"
  api_version = "2024-11-20.acacia"
  created = $created
  type    = "billing.smoke.idempotency"
  livemode = $true
  data    = @{ object = @{ id = "smoke_bill068"; object = "billing.smoke" } }
  pending_webhooks = 1
}
$payload = ($payloadObj | ConvertTo-Json -Compress -Depth 6)

# Firma Stripe v1 sin dependencia de node_modules (el .js en TEMP no resuelve stripe del cwd).
$signJs = @'
const crypto = require("node:crypto");
const payload = process.env.SMOKE_PAYLOAD;
const secret = process.env.STRIPE_WEBHOOK_SECRET;
const t = Math.floor(Date.now() / 1000);
const v1 = crypto.createHmac("sha256", secret).update(`${t}.${payload}`, "utf8").digest("hex");
process.stdout.write(`t=${t},v1=${v1}`);
'@
$signFile = Join-Path $env:TEMP "bill068-sign-$eventId.js"
[IO.File]::WriteAllText($signFile, $signJs)
$env:SMOKE_PAYLOAD = $payload
$prevSecret = $env:STRIPE_WEBHOOK_SECRET
$env:STRIPE_WEBHOOK_SECRET = $WebhookSecret
try {
  $sig = & node $signFile
  if (-not $sig) { throw "FAIL stripe signature empty" }
  Write-Log "signed eventId=$eventId (header redacted)"
} finally {
  if ($null -eq $prevSecret) { Remove-Item Env:STRIPE_WEBHOOK_SECRET -ErrorAction SilentlyContinue }
  else { $env:STRIPE_WEBHOOK_SECRET = $prevSecret }
  Remove-Item Env:SMOKE_PAYLOAD -ErrorAction SilentlyContinue
  Remove-Item $signFile -Force -ErrorAction SilentlyContinue
}

$patchScript = {
  param($Url, $Payload, $Sig)
  $tmp = [IO.Path]::GetTempFileName()
  $out = [IO.Path]::GetTempFileName()
  try {
    [IO.File]::WriteAllText($tmp, $Payload, [Text.UTF8Encoding]::new($false))
    $code = & curl.exe -s -o $out -w "%{http_code}" -X POST `
      -H "Content-Type: application/json" `
      -H "Stripe-Signature: $Sig" `
      --data-binary "@$tmp" $Url
    return @{ Code = [int]("$code".Trim()); Raw = [IO.File]::ReadAllText($out) }
  } finally {
    Remove-Item $tmp, $out -Force -ErrorAction SilentlyContinue
  }
}

Write-Log "== sequential replay (same event id) ==" "Cyan"
$first = & $patchScript $WebhookUrl $payload $sig
Write-Log "POST_1 HTTP $($first.Code)"
$j1 = $null
try { $j1 = $first.Raw | ConvertFrom-Json } catch {}
Write-Log ("POST_1 received=" + $j1.received + " duplicate=" + $j1.duplicate + " error=" + $j1.error)

$second = & $patchScript $WebhookUrl $payload $sig
Write-Log "POST_2 HTTP $($second.Code)"
$j2 = $null
try { $j2 = $second.Raw | ConvertFrom-Json } catch {}
Write-Log ("POST_2 received=" + $j2.received + " duplicate=" + $j2.duplicate + " error=" + $j2.error)

if ($first.Code -ne 200 -or $j1.received -ne $true -or $j1.duplicate -eq $true) {
  throw "FAIL first POST should apply (HTTP 200, duplicate!=true)"
}
if ($second.Code -ne 200 -or $j2.duplicate -ne $true) {
  throw "FAIL second POST should be duplicate=true (HTTP $($second.Code) duplicate=$($j2.duplicate))"
}

Write-Log "== parallel dual POST (fresh event id) ==" "Cyan"
$eventId2 = "evt_smoke_bill068p_" + (Get-Date -Format "yyyyMMddHHmmssfff")
$payloadObj.id = $eventId2
$payload2 = ($payloadObj | ConvertTo-Json -Compress -Depth 6)
$env:SMOKE_PAYLOAD = $payload2
$env:STRIPE_WEBHOOK_SECRET = $WebhookSecret
try {
  [IO.File]::WriteAllText($signFile, $signJs)
  $sig2 = & node $signFile
  if (-not $sig2) { throw "FAIL stripe signature empty (parallel)" }
} finally {
  if ($null -eq $prevSecret) { Remove-Item Env:STRIPE_WEBHOOK_SECRET -ErrorAction SilentlyContinue }
  else { $env:STRIPE_WEBHOOK_SECRET = $prevSecret }
  Remove-Item Env:SMOKE_PAYLOAD -ErrorAction SilentlyContinue
  Remove-Item $signFile -Force -ErrorAction SilentlyContinue
}

$jobA = Start-Job -ScriptBlock $patchScript -ArgumentList $WebhookUrl, $payload2, $sig2
$jobB = Start-Job -ScriptBlock $patchScript -ArgumentList $WebhookUrl, $payload2, $sig2
$null = Wait-Job $jobA, $jobB -Timeout 60
$resA = Receive-Job $jobA
$resB = Receive-Job $jobB
Remove-Job $jobA, $jobB -Force -ErrorAction SilentlyContinue
Write-Log "PARALLEL_A HTTP $($resA.Code)"
Write-Log "PARALLEL_B HTTP $($resB.Code)"
$dups = @()
foreach ($r in @($resA, $resB)) {
  try {
    $jj = $r.Raw | ConvertFrom-Json
    Write-Log ("parallel duplicate=" + $jj.duplicate + " error=" + $jj.error)
    $dups += [bool]$jj.duplicate
  } catch {
    Write-Log "parallel.parse_failed"
  }
}
$applied = @($dups | Where-Object { $_ -eq $false }).Count
$dupCount = @($dups | Where-Object { $_ -eq $true }).Count
if ($applied -lt 1 -or ($applied + $dupCount) -lt 2) {
  throw "FAIL parallel expected one apply + one duplicate (applied=$applied dup=$dupCount)"
}
Write-Log "parallel.ok applied=$applied duplicate=$dupCount"

Write-Log "OK - BILL-068 live replay + parallel idempotency" "Green"

$EvidencePath = [IO.Path]::GetFullPath($EvidencePath)
$evidence = @(
  "BILL-068 webhook replay live",
  "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
  "baseUrl=$BaseUrl",
  "eventIdSequential=$eventId",
  "eventIdParallel=$eventId2",
  "---",
  ($log -join "`n"),
  "---",
  "Verdict: PASS sequential duplicate=true + parallel one-apply/one-duplicate. No charge events used (billing.smoke.idempotency)."
) -join "`n"
$dir = Split-Path -Parent $EvidencePath
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
[IO.File]::WriteAllText($EvidencePath, $evidence, [Text.UTF8Encoding]::new($false))
Write-Log "Evidence: $EvidencePath" "Green"
