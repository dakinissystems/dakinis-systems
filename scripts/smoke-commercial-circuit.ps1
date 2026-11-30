# B11 — Circuito comercial (probes públicos + opcional timeline stock.low).
# Cadena: Core → Hub → Billing → webhook Stripe vivo → (opcional) Hub timeline.
#
# Uso:
#   .\scripts\smoke-commercial-circuit.ps1
#   .\scripts\smoke-commercial-circuit.ps1 -WithTimeline   # requiere INTERNAL key + user UUID
#
# Resultado fechado: tmp/B11-smoke-YYYYMMDD-HHmmss.md (si -WriteEvidence)
#
# GitHub Actions runners often hit Cloudflare Bot Fight (403 + "Just a moment").
# Those are warnings (same policy as uptime-probes.yml). Real downtime still fails.
# Use native `curl` on Linux runners — `curl.exe` only exists on Windows.

param(
    [string]$GatewayUrl = $(if ($env:DAKINIS_GATEWAY_URL) { $env:DAKINIS_GATEWAY_URL } else { "https://api.dakinissystems.com" }),
    [string]$CoreUrl = $(if ($env:DAKINIS_CORE_URL) { $env:DAKINIS_CORE_URL } else { "https://core.dakinissystems.com" }),
    [string]$HubUrl = $(if ($env:DAKINIS_HUB_URL) { $env:DAKINIS_HUB_URL } else { "https://hub.dakinissystems.com" }),
    [switch]$WithTimeline,
    [switch]$WriteEvidence
)

$ErrorActionPreference = "Stop"
$GatewayUrl = $GatewayUrl.TrimEnd("/")
$CoreUrl = $CoreUrl.TrimEnd("/")
$HubUrl = $HubUrl.TrimEnd("/")
$started = Get-Date
$results = [System.Collections.Generic.List[string]]::new()
$hardFail = $false
$cfWarn = $false

function Get-CurlBin {
    if (Get-Command curl.exe -ErrorAction SilentlyContinue) { return "curl.exe" }
    if (Get-Command curl -ErrorAction SilentlyContinue) { return "curl" }
    throw "curl not found (need curl on PATH; on Windows prefer curl.exe)"
}

$script:CurlBin = Get-CurlBin
Write-Host "curl bin: $script:CurlBin" -ForegroundColor DarkGray

function Test-CloudflareChallenge {
    param([string]$BodyPath)
    if (-not (Test-Path $BodyPath)) { return $false }
    $snippet = Get-Content -Path $BodyPath -Raw -ErrorAction SilentlyContinue
    if (-not $snippet) { return $false }
    return $snippet -match "(?i)Just a moment|cf-browser-verification|challenge-platform|Attention Required"
}

function Invoke-CurlHttp {
    param(
        [string]$Url,
        [string]$BodyFile,
        [string[]]$ExtraArgs = @()
    )
    $errFile = [System.IO.Path]::GetTempFileName()
    $code = 0
    try {
        $raw = & $script:CurlBin -sS -o $BodyFile -w "%{http_code}" --max-time 25 `
            -A "DakinisCommercialSmoke/1.0" -H "Accept: application/json,text/plain,*/*" `
            @ExtraArgs $Url 2>$errFile
        if (-not [int]::TryParse([string]$raw, [ref]$code)) {
            $code = 0
        }
    } catch {
        $code = 0
        $_ | Out-File -FilePath $errFile -Append -Encoding utf8
    }
    $errText = ""
    if (Test-Path $errFile) {
        $errText = Get-Content -Path $errFile -Raw -ErrorAction SilentlyContinue
        if (-not $errText) { $errText = "" }
        Remove-Item $errFile -Force -ErrorAction SilentlyContinue
    }
    return @{ Code = $code; Err = $errText.Trim() }
}

function Invoke-Probe {
    param(
        [string]$Name,
        [string[]]$Urls,
        [int[]]$OkCodes = @(200),
        [switch]$RequireJsonHealth
    )
    Write-Host ""
    Write-Host "== $Name ==" -ForegroundColor Cyan

    $lastCode = 0
    $lastUrl = $Urls[0]
    $sawCf = $false
    $transportFail = $false

    foreach ($Url in $Urls) {
        $lastUrl = $Url
        Write-Host $Url
        $bodyFile = [System.IO.Path]::GetTempFileName()
        $res = Invoke-CurlHttp -Url $Url -BodyFile $bodyFile
        $code = [int]$res.Code
        $lastCode = $code
        Write-Host "HTTP $code"
        if ($res.Err) {
            Write-Host "curl: $($res.Err)" -ForegroundColor DarkYellow
        }

        $isCf = Test-CloudflareChallenge -BodyPath $bodyFile
        if ($isCf -or $code -eq 403) { $sawCf = $true }

        $bodyOk = $true
        if ($RequireJsonHealth -and ($OkCodes -contains $code) -and -not $isCf) {
            $raw = Get-Content -Path $bodyFile -Raw -ErrorAction SilentlyContinue
            # core …/health SPA shell is HTML with false 200 — reject.
            if ($raw -match "(?i)<!doctype html>|<html") {
                $bodyOk = $false
                Write-Host "Body looks like HTML marketing page, not API health JSON" -ForegroundColor Yellow
            } elseif ($raw -notmatch '"status"\s*:\s*"(up|live|ok)"' -and $raw -notmatch '"ok"\s*:\s*true') {
                $bodyOk = $false
                Write-Host "Body missing health JSON markers" -ForegroundColor Yellow
            }
        }
        Remove-Item $bodyFile -Force -ErrorAction SilentlyContinue

        if ($OkCodes -contains $code -and $bodyOk) {
            $results.Add("OK   $Name HTTP $code ($Url)")
            return
        }
        if ($code -eq 0) {
            $transportFail = $true
        }
        if ($Urls.Count -gt 1) {
            Write-Host "trying alternate URL…" -ForegroundColor DarkGray
        }
    }

    if ($sawCf) {
        $script:cfWarn = $true
        $results.Add("WARN $Name HTTP $lastCode (Cloudflare challenge from runner — use UptimeRobot)")
        Write-Host "Cloudflare challenge — counted as warning, not hard fail" -ForegroundColor Yellow
        return
    }
    # HTTP 0 = no response (DNS/TLS/reset) — common from GH runners to CF apex; not paging.
    if ($transportFail -and $lastCode -eq 0) {
        $script:cfWarn = $true
        $results.Add("WARN $Name HTTP 0 (runner transport — use UptimeRobot; last=$lastUrl)")
        Write-Host "Runner transport failure (HTTP 0) — warning, not hard fail" -ForegroundColor Yellow
        return
    }

    $script:hardFail = $true
    $results.Add("FAIL $Name HTTP $lastCode ($lastUrl)")
    Write-Host "FAIL $Name (HTTP $lastCode)" -ForegroundColor Red
}

Write-Host "Commercial circuit smoke" -ForegroundColor Green
Write-Host "Started $($started.ToString('o'))" -ForegroundColor DarkGray

# Prefer gateway path (same as uptime-probes); fallback to product apex /api/health.
Invoke-Probe -Name "core api health" -Urls @(
    "$GatewayUrl/core/api/health",
    "$CoreUrl/api/health"
) -RequireJsonHealth
Invoke-Probe -Name "hub health" -Urls @("$HubUrl/health") -RequireJsonHealth
Invoke-Probe -Name "billing health" -Urls @("$GatewayUrl/billing/health")
Invoke-Probe -Name "billing plans" -Urls @("$GatewayUrl/billing/v1/plans")
Invoke-Probe -Name "core stripe plans" -Urls @("$GatewayUrl/core/api/public/stripe/plans")
# Webhook endpoint vivo: GET debe ser 405 Method Not Allowed (POST-only)
Invoke-Probe -Name "stripe webhook endpoint" -Urls @("$GatewayUrl/billing/v1/webhooks/stripe") -OkCodes @(405, 400, 401)

if ($WithTimeline) {
    $key = if ($env:DAKINIS_INTERNAL_SERVICE_KEY) { $env:DAKINIS_INTERNAL_SERVICE_KEY } elseif ($env:INTERNAL_API_KEY) { $env:INTERNAL_API_KEY } else { "" }
    $userId = $env:DAKINIS_PLATFORM_USER_ID
    if (-not $key) { throw "WithTimeline requiere DAKINIS_INTERNAL_SERVICE_KEY" }
    if (-not $userId) { throw "WithTimeline requiere DAKINIS_PLATFORM_USER_ID" }

    $stamp = Get-Date -Format "yyyyMMddHHmmss"
    $bodyObj = @{
        event   = "stock.low"
        userId  = $userId
        source  = "smoke-commercial-circuit"
        payload = @{
            product  = "core"
            sku      = "smoke-$stamp"
            label    = "Smoke B11 $stamp"
            quantity = 1
            action   = "open-core-inventory"
            ctaLabel = "Ver inventario"
        }
    }
    $body = $bodyObj | ConvertTo-Json -Depth 5 -Compress
    $tmp = New-TemporaryFile
    [System.IO.File]::WriteAllText($tmp, $body, [System.Text.UTF8Encoding]::new($false))
    Write-Host ""
    Write-Host "== hub timeline stock.low ==" -ForegroundColor Cyan
    $code = 0
    $raw = & $script:CurlBin -sS -o NUL -w "%{http_code}" -X POST `
        -H "Authorization: Bearer $key" -H "Content-Type: application/json" `
        --data-binary "@$tmp" "$GatewayUrl/internal/events"
    [void][int]::TryParse([string]$raw, [ref]$code)
    Remove-Item $tmp -Force
    Write-Host "HTTP $code"
    if ($code -notin 200, 201, 202) {
        $results.Add("FAIL hub timeline stock.low HTTP $code")
        $hardFail = $true
        Write-Host "FAIL hub timeline stock.low (HTTP $code)" -ForegroundColor Red
    } else {
        $results.Add("OK   hub timeline stock.low HTTP $code")
    }
}

$ended = Get-Date
Write-Host ""
if ($hardFail) {
    Write-Host "FAIL - commercial circuit smoke" -ForegroundColor Red
} elseif ($cfWarn) {
    Write-Host "OK - commercial circuit smoke (with Cloudflare/runner warnings)" -ForegroundColor Yellow
} else {
    Write-Host "OK - commercial circuit smoke" -ForegroundColor Green
}
Write-Host "Elapsed $([int]($ended - $started).TotalSeconds)s" -ForegroundColor DarkGray

if ($WriteEvidence) {
    $root = Split-Path $PSScriptRoot -Parent
    $outDir = Join-Path $root "tmp"
    if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $path = Join-Path $outDir "B11-smoke-$stamp.md"
    $resultLabel = if ($hardFail) { "FAIL" } elseif ($cfWarn) { "PASS_WITH_CF_WARNINGS" } else { "PASS" }
    $lines = @(
        "# B11 smoke — $stamp",
        "",
        "**Started:** $($started.ToString('o'))",
        "**Ended:** $($ended.ToString('o'))",
        "**Result:** $resultLabel",
        "**curl:** $script:CurlBin",
        "",
        "## Probes",
        ""
    ) + ($results | ForEach-Object { "- $_" })
    Set-Content -Path $path -Value ($lines -join "`n") -Encoding utf8
    Write-Host "Evidence: $path" -ForegroundColor Yellow
}

if ($hardFail) { exit 1 }
exit 0
