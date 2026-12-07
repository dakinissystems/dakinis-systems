# Smoke One jornada (capa B live) — fondo → comanda → cocina → entregada/pago → cash-day.
# Tenant controlado (OneVal). No muta Copérnico. No Billing Live.
# Usage:
#   .\scripts\smoke-one-jornada.ps1
#   .\scripts\smoke-one-jornada.ps1 -BusinessId "biz_..." -CoreJwt "..."
param(
    [string]$BaseUrl = "https://api.dakinissystems.com",
    [string]$CoreJwt = $env:DAKINIS_CORE_JWT,
    [string]$BusinessId = $env:DAKINIS_BUSINESS_ID,
    [string]$EvidencePath = ""
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"
$log = New-Object System.Collections.Generic.List[string]

function Write-Log {
    param([string]$Message, [string]$Color = "Gray")
    Write-Host $Message -ForegroundColor $Color
    $log.Add($Message) | Out-Null
}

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
        [System.IO.File]::WriteAllText($tmp, $Body, [System.Text.UTF8Encoding]::new($false))
        $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs -H "Content-Type: application/json" --data-binary "@$tmp" $Url)
        Remove-Item $tmp -Force
    } else {
        $code = [int](curl.exe -s -o "$outFile" -w "%{http_code}" -X $Method @headerArgs $Url)
    }
    $raw = [System.IO.File]::ReadAllText($outFile)
    Remove-Item $outFile -Force
    Write-Log "HTTP $code"
    if ($raw.Length -gt 1200) {
        Write-Log ($raw.Substring(0, 1200) + "...[truncated]")
    } else {
        Write-Log $raw
    }
    if ($ExpectCodes -notcontains $code) {
        throw "FAIL $Name (HTTP $code)"
    }
    return @{ Code = $code; Raw = $raw; Json = $(try { $raw | ConvertFrom-Json } catch { $null }) }
}

function Get-Data {
    param($Resp)
    if ($Resp.Json -and $Resp.Json.data) { return $Resp.Json.data }
    return $Resp.Json
}

Write-Log "One jornada smoke - $BaseUrl" "Green"
Invoke-SmokeJson -Name "Core health" -Url "$CoreBase/health" | Out-Null

if (-not $CoreJwt -or -not $BusinessId) {
    Write-Log "Omitido mutante - define DAKINIS_CORE_JWT + DAKINIS_BUSINESS_ID o login Core" "Yellow"
    Write-Log "OK - One jornada (auth gate only)" "Green"
    exit 0
}

$headers = @{
    Authorization   = "Bearer $CoreJwt"
    "x-business-id" = $BusinessId
}
$tag = Get-Date -Format "HHmmss"
$dateKey = (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd")

$cashPut = (@{ dateKey = $dateKey; openingFloat = 50 } | ConvertTo-Json -Compress)
Invoke-SmokeJson -Name "PUT cash-day opening float" -Url "$CoreBase/tenant/restaurant/cash-day" -Method "PUT" -Headers $headers -Body $cashPut | Out-Null

$menu = Invoke-SmokeJson -Name "GET menu" -Url "$CoreBase/tenant/restaurant/menu" -Headers $headers
$data = Get-Data $menu
$items = @($data.menu)
if ($items.Count -lt 1) { $items = @($data.items) }
$dish = $items | Where-Object { $_.id -and -not $_.soldOut } | Select-Object -First 1
if (-not $dish) { throw "FAIL no menu item available for smoke" }
$menuId = [string]$dish.id
$unitPrice = 0
foreach ($field in @("priceEur", "price", "unitPrice")) {
    if ($dish.PSObject.Properties.Name -contains $field -and $dish.$field) {
        $unitPrice = [double]$dish.$field
        break
    }
}
if ($unitPrice -le 0) { $unitPrice = 5 }
$dishName = if ($dish.name) { [string]$dish.name } else { "Smoke dish" }
Write-Log "Using dish id=$menuId name=$dishName price=$unitPrice" "Yellow"

$orderBody = (@{
    channel      = "salon"
    table        = "S$tag"
    customerName = "Smoke Jornada $tag"
    lines        = @(@{
        menuId    = $menuId
        name      = $dishName
        qty       = 1
        unitPrice = $unitPrice
    })
} | ConvertTo-Json -Compress -Depth 5)

$created = Invoke-SmokeJson -Name "POST order" -Url "$CoreBase/tenant/restaurant/orders" -Method "POST" -Headers $headers -Body $orderBody
$order = (Get-Data $created).order
if (-not $order.id) { throw "FAIL order.id missing" }
$orderId = $order.id
Write-Log "orderId=$orderId" "Yellow"

$patchCocina = (@{ status = "cocina" } | ConvertTo-Json -Compress)
Invoke-SmokeJson -Name "PATCH order -> cocina" -Url "$CoreBase/tenant/restaurant/orders/$orderId" -Method "PATCH" -Headers $headers -Body $patchCocina | Out-Null

$patchPay = (@{ status = "entregada"; paymentMethod = "efectivo" } | ConvertTo-Json -Compress)
$paid = Invoke-SmokeJson -Name "PATCH order -> entregada + pago" -Url "$CoreBase/tenant/restaurant/orders/$orderId" -Method "PATCH" -Headers $headers -Body $patchPay
$paidOrder = (Get-Data $paid).order
$status = [string]$paidOrder.status
if ($status.ToLower() -ne "entregada") { throw "FAIL expected entregada got $status" }

$cashGet = Invoke-SmokeJson -Name "GET cash-day" -Url "$CoreBase/tenant/restaurant/cash-day?dateKey=$dateKey" -Headers $headers
$day = (Get-Data $cashGet).day
if ($null -eq $day.openingFloat -and $null -eq $day.opening_float) {
    Write-Log "WARN cash-day openingFloat empty after PUT" "DarkYellow"
} else {
    Write-Log "cash-day openingFloat ok dateKey=$dateKey" "Green"
}

$list = Invoke-SmokeJson -Name "GET orders" -Url "$CoreBase/tenant/restaurant/orders" -Headers $headers
$found = @((Get-Data $list).orders) | Where-Object { $_.id -eq $orderId } | Select-Object -First 1
if (-not $found) { throw "FAIL order $orderId not in list" }

Write-Log ""
Write-Log "OK - One jornada smoke complete (order=$orderId status=entregada business=$BusinessId)" "Green"

if ($EvidencePath) {
    $dir = Split-Path -Parent $EvidencePath
    if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    $header = @(
        "One jornada smoke evidence",
        "dateUtc=$((Get-Date).ToUniversalTime().ToString('o'))",
        "baseUrl=$BaseUrl",
        "businessId=$BusinessId",
        "orderId=$orderId",
        "dateKey=$dateKey",
        "dishId=$menuId",
        "---"
    )
    ($header + $log) | Set-Content -Path $EvidencePath -Encoding utf8
    Write-Log "Evidence written: $EvidencePath" "DarkGray"
}
