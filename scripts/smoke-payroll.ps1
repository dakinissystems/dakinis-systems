# Smoke Payroll mutante — enable → jurisdiction → component → engagement → period → run → assert totals → pay → approve.
# No country statutory rates. No SEPA. Uses tenant JWT (DAKINIS_CORE_JWT or Core login).
# Usage:
#   .\scripts\smoke-payroll.ps1
#   .\scripts\smoke-payroll.ps1 -BusinessId "biz_..." -CoreJwt "..."
param(
    [string]$BaseUrl = "https://api.dakinissystems.com",
    [string]$CoreJwt = $env:DAKINIS_CORE_JWT,
    [string]$BusinessId = $env:DAKINIS_BUSINESS_ID
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"

. "$PSScriptRoot/lib/core-smoke-auth.ps1"

$auth = Get-CoreSmokeAuth -CoreBase $CoreBase -CoreJwt $CoreJwt -BusinessId $BusinessId
if ($auth) {
    if (-not $CoreJwt) { $CoreJwt = $auth.Jwt }
    if (-not $BusinessId -and $auth.BusinessId) { $BusinessId = $auth.BusinessId }
}

function Invoke-SmokeJson {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null,
        [int[]]$ExpectCodes = @(200, 201)
    )
    Write-Host ""
    Write-Host "== $Name ==" -ForegroundColor Cyan
    Write-Host "$Method $Url"
    $headerArgs = @()
    foreach ($k in $Headers.Keys) {
        $headerArgs += "-H"
        $headerArgs += "${k}: $($Headers[$k])"
    }
    $outFile = New-TemporaryFile
    if ($Body) {
        $tmp = New-TemporaryFile
        [System.IO.File]::WriteAllText($tmp, $Body, [System.Text.UTF8Encoding]::new($false))
        $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $Url)
        Remove-Item $tmp -Force
    } else {
        $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs $Url)
    }
    $raw = [System.IO.File]::ReadAllText($outFile)
    Remove-Item $outFile -Force
    Write-Host "HTTP $code"
    if ($raw) {
        try { $raw | ConvertFrom-Json | ConvertTo-Json -Depth 8 } catch { Write-Host $raw }
    }
    if ($ExpectCodes -notcontains $code) {
        throw "FAIL $Name (HTTP $code)"
    }
    return @{ Code = $code; Raw = $raw; Json = $(try { $raw | ConvertFrom-Json } catch { $null }) }
}

function Get-PayrollData {
    param($Resp)
    if ($Resp.Json -and $Resp.Json.data) { return $Resp.Json.data }
    return $Resp.Json
}

Write-Host "Payroll smoke mutante - $BaseUrl" -ForegroundColor Green

Invoke-SmokeJson -Name "Core health" -Url "$CoreBase/health" | Out-Null

Invoke-SmokeJson -Name "payroll settings sin auth -> 400/401" `
    -Url "$CoreBase/tenant/payroll/settings" -ExpectCodes @(400, 401) | Out-Null

if (-not $CoreJwt -or -not $BusinessId) {
    Write-Host ""
    Write-Host "Omitido mutante - define DAKINIS_TEST_EMAIL/PASSWORD o DAKINIS_CORE_JWT + DAKINIS_BUSINESS_ID" -ForegroundColor DarkYellow
    Write-Host "OK - Payroll smoke (auth gate only)" -ForegroundColor Green
    exit 0
}

$headers = @{
    Authorization   = "Bearer $CoreJwt"
    "x-business-id" = $BusinessId
}
$tag = Get-Date -Format "HHmmss"
$jCode = "SMK$tag"

$enableBody = (@{ enabled = $true; defaultCurrency = "EUR"; defaultJurisdiction = $jCode; rounding = "half_up"; exponent = 2 } | ConvertTo-Json -Compress)
$en = Invoke-SmokeJson -Name "PATCH payroll settings (enable)" -Url "$CoreBase/tenant/payroll/settings" -Method "PATCH" -Headers $headers -Body $enableBody
$settings = (Get-PayrollData $en).settings
if (-not $settings.enabled) { throw "FAIL settings.enabled != true" }

$jurisBody = (@{
    code     = $jCode
    name     = "Smoke $tag"
    currency = "EUR"
    exponent = 2
    rounding = "half_up"
} | ConvertTo-Json -Compress)
$jur = Invoke-SmokeJson -Name "POST jurisdiction" -Url "$CoreBase/tenant/payroll/jurisdictions" -Method "POST" -Headers $headers -Body $jurisBody
$jurisdiction = (Get-PayrollData $jur).jurisdiction
if (-not $jurisdiction.id) { throw "FAIL jurisdiction.id missing" }

Invoke-SmokeJson -Name "POST jurisdiction duplicate -> 409" `
    -Url "$CoreBase/tenant/payroll/jurisdictions" -Method "POST" -Headers $headers -Body $jurisBody `
    -ExpectCodes @(409) | Out-Null

$baseCode = "BASE$tag"
$compBody = (@{
    code             = $baseCode
    name             = "Base smoke $tag"
    kind             = "earning"
    method           = "contract"
    sequence         = 10
    taxable          = $true
    jurisdictionCode = $jCode
} | ConvertTo-Json -Compress)
$comp = Invoke-SmokeJson -Name "POST component BASE" -Url "$CoreBase/tenant/payroll/components" -Method "POST" -Headers $headers -Body $compBody
$component = (Get-PayrollData $comp).component
if (-not $component.id) { throw "FAIL component.id missing" }

$amountMinor = 300000
$engBody = (@{
    workerRef         = "smoke-worker-$tag"
    displayName       = "Smoke Worker $tag"
    workerKind        = "employee"
    jurisdictionCode  = $jCode
    currency          = "EUR"
    payBasis          = "salary"
    amountMinor       = $amountMinor
    payFrequency      = "monthly"
    proration         = "none"
} | ConvertTo-Json -Compress)
$eng = Invoke-SmokeJson -Name "POST engagement" -Url "$CoreBase/tenant/payroll/engagements" -Method "POST" -Headers $headers -Body $engBody
$engagement = (Get-PayrollData $eng).engagement
if (-not $engagement.id) { throw "FAIL engagement.id missing" }

$periodBody = (@{
    frequency        = "monthly"
    jurisdictionCode = $jCode
    startOn          = "2026-12-01"
    endOn            = "2026-12-31"
    payOn            = "2027-01-05"
} | ConvertTo-Json -Compress)
$per = Invoke-SmokeJson -Name "POST period" -Url "$CoreBase/tenant/payroll/periods" -Method "POST" -Headers $headers -Body $periodBody
$period = (Get-PayrollData $per).period
if (-not $period.id) { throw "FAIL period.id missing" }

$runBody = (@{
    periodId      = $period.id
    engagementIds = @($engagement.id)
} | ConvertTo-Json -Compress)
$runResp = Invoke-SmokeJson -Name "POST run (calculate)" -Url "$CoreBase/tenant/payroll/runs" -Method "POST" -Headers $headers -Body $runBody
$runData = Get-PayrollData $runResp
$run = $runData.run
$slips = @($runData.slips)
if (-not $run.id) { throw "FAIL run.id missing" }
if ($slips.Count -lt 1) { throw "FAIL no slips returned" }

$slip = $slips[0]
Write-Host "Slip gross=$($slip.grossMinor) net=$($slip.netMinor) currency=$($slip.currency)" -ForegroundColor Yellow
if ($slip.currency -ne "EUR") { throw "FAIL currency expected EUR" }
if ([int]$slip.grossMinor -lt $amountMinor) { throw "FAIL grossMinor expected >= $amountMinor got $($slip.grossMinor)" }
if ([int]$slip.netMinor -lt $amountMinor) { throw "FAIL netMinor expected >= $amountMinor got $($slip.netMinor)" }
$baseLine = @($slip.lines) | Where-Object { $_.code -eq $baseCode } | Select-Object -First 1
if (-not $baseLine) { throw "FAIL slip missing line for component $baseCode" }
if ([int]$baseLine.amountMinor -ne $amountMinor) {
    throw "FAIL line $baseCode amount expected $amountMinor got $($baseLine.amountMinor)"
}
if ([int]$slip.grossMinor -ne [int]$slip.netMinor) {
    Write-Host "WARN gross != net (deductions present from residual components)" -ForegroundColor DarkYellow
}

$got = Invoke-SmokeJson -Name "GET run" -Url "$CoreBase/tenant/payroll/runs/$($run.id)" -Headers $headers
$gotRun = (Get-PayrollData $got).run
if ($gotRun.id -ne $run.id) { throw "FAIL GET run id mismatch" }

$list = Invoke-SmokeJson -Name "GET slips?run_id=" -Url "$CoreBase/tenant/payroll/slips?run_id=$($run.id)" -Headers $headers
$listSlips = @((Get-PayrollData $list).slips)
if ($listSlips.Count -lt 1) { throw "FAIL slips list empty" }

$payBody = (@{
    method        = "bank_transfer"
    instrumentRef = "smoke-ref-$tag"
} | ConvertTo-Json -Compress)
$pay = Invoke-SmokeJson -Name "POST slip pay" -Url "$CoreBase/tenant/payroll/slips/$($slip.id)/pay" -Method "POST" -Headers $headers -Body $payBody
$payment = (Get-PayrollData $pay).payment
if (-not $payment.id) { throw "FAIL payment.id missing" }
if ([int]$payment.amountMinor -ne [int]$slip.netMinor) {
    throw "FAIL payment amount expected net $($slip.netMinor) got $($payment.amountMinor)"
}

$appr = Invoke-SmokeJson -Name "POST run approve" -Url "$CoreBase/tenant/payroll/runs/$($run.id)/approve" -Method "POST" -Headers $headers -Body "{}"
$apprRun = (Get-PayrollData $appr).run
if ($apprRun.status -ne "approved") {
    Write-Host "WARN approve status=$($apprRun.status) (slips may already be paid)" -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "OK - Payroll smoke mutante complete (jurisdiction=$jCode run=$($run.id) slip=$($slip.id))" -ForegroundColor Green
