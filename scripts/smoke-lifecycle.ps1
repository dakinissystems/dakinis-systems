# Smoke ciclo de vida (Auth export gate + Core lifecycle export gate).
# Does NOT wipe or erase live data unless -AllowMutate is set (still requires confirm).
# Usage:
#   .\scripts\smoke-lifecycle.ps1
#   .\scripts\smoke-lifecycle.ps1 -CoreJwt "..." -BusinessId "biz_..." -AuthJwt "..." -ReauthToken "..."
param(
    [string]$BaseUrl = "https://api.dakinissystems.com",
    [string]$CoreJwt = $env:DAKINIS_CORE_JWT,
    [string]$BusinessId = $env:DAKINIS_BUSINESS_ID,
    [string]$AuthJwt = $env:DAKINIS_AUTH_JWT,
    [string]$ReauthToken = $env:DAKINIS_REAUTH_TOKEN
)

$ErrorActionPreference = "Stop"
$BaseUrl = $BaseUrl.TrimEnd("/")
$CoreBase = "$BaseUrl/core/api"
$AuthBase = "https://auth.dakinissystems.com"

function Invoke-Smoke {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null,
        [int[]]$ExpectCodes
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
    if ($raw.Length -lt 800) { Write-Host $raw } else { Write-Host ($raw.Substring(0, 800) + "…") }
    if ($ExpectCodes -notcontains $code) { throw "FAIL $Name (HTTP $code)" }
    return @{ Code = $code; Raw = $raw }
}

Write-Host "Lifecycle smoke - $BaseUrl" -ForegroundColor Green

Invoke-Smoke -Name "Auth /me/export sin auth -> 401" `
    -Url "$AuthBase/auth/me/export" -ExpectCodes @(401) | Out-Null

Invoke-Smoke -Name "Core lifecycle export sin auth -> 400/401" `
    -Url "$CoreBase/tenant/lifecycle/export" -ExpectCodes @(400, 401) | Out-Null

Invoke-Smoke -Name "Core lifecycle wipe sin auth -> 400/401" `
    -Url "$CoreBase/tenant/lifecycle/wipe" -Method "POST" -Body "{}" -ExpectCodes @(400, 401) | Out-Null

if ($AuthJwt -and $ReauthToken) {
    Invoke-Smoke -Name "Auth /me/export con reauth" `
        -Url "$AuthBase/auth/me/export" `
        -Headers @{ Authorization = "Bearer $AuthJwt"; "X-Reauth-Token" = $ReauthToken } `
        -ExpectCodes @(200) | Out-Null
} else {
    Write-Host "Omitido Auth export mutante - define DAKINIS_AUTH_JWT + DAKINIS_REAUTH_TOKEN" -ForegroundColor DarkYellow
}

if ($CoreJwt -and $BusinessId -and $ReauthToken) {
    Invoke-Smoke -Name "Core lifecycle export con reauth" `
        -Url "$CoreBase/tenant/lifecycle/export" `
        -Headers @{
            Authorization     = "Bearer $CoreJwt"
            "x-business-id"   = $BusinessId
            "X-Reauth-Token"  = $ReauthToken
        } `
        -ExpectCodes @(200) | Out-Null
} else {
    Write-Host "Omitido Core export mutante - define DAKINIS_CORE_JWT + DAKINIS_BUSINESS_ID + DAKINIS_REAUTH_TOKEN" -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "OK - Lifecycle smoke (gates + optional authenticated export)" -ForegroundColor Green
