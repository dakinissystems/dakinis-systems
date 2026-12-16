<#
.SYNOPSIS
  Structural audit: dakinis-shared (canonical) vs dakinis-systems/packages (mirror).

.DESCRIPTION
  Does not sync or publish. Reports package-folder drift for TECH-DEBT L4 / DES SoT.
  Also lists orchestration-only dirs under packages/ outside the DES compare set.
  Optional -WriteEvidence writes docs/evidence/des-mirror-YYYYMMDD-HHmmssZ.txt (no overwrite).

.EXAMPLE
  .\scripts\audit-des-mirror.ps1
  .\scripts\audit-des-mirror.ps1 -SharedRoot D:\dakinis-shared -MirrorRoot D:\dakinis-systems\packages -WriteEvidence
#>
[CmdletBinding()]
param(
  [string]$SharedRoot = 'D:\dakinis-shared',
  [string]$MirrorRoot = 'D:\dakinis-systems\packages',
  [switch]$WriteEvidence
)

function Get-DesDirs([string]$root) {
  if (-not (Test-Path $root)) { return @() }
  Get-ChildItem $root -Directory -ErrorAction SilentlyContinue |
    Where-Object {
      $_.Name -like 'shared-*' -or
      $_.Name -eq 'sdk' -or
      $_.Name -eq 'design-audit' -or
      $_.Name -eq 'experience-system'
    } |
    Select-Object -ExpandProperty Name |
    Sort-Object
}

function Get-AllPackageDirs([string]$root) {
  if (-not (Test-Path $root)) { return @() }
  Get-ChildItem $root -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -ne 'node_modules' } |
    Select-Object -ExpandProperty Name |
    Sort-Object
}

$now = Get-Date
$checkedAt = $now.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
$stamp = $now.ToUniversalTime().ToString('yyyyMMdd-HHmmss') + 'Z'
$shared = @(Get-DesDirs $SharedRoot)
$mirrorDes = @(Get-DesDirs $MirrorRoot)
$allMirror = @(Get-AllPackageDirs $MirrorRoot)
$orchestrationExtras = @($allMirror | Where-Object { $mirrorDes -notcontains $_ })

Write-Host "DES mirror audit @ $checkedAt"
Write-Host "CANONICAL: $SharedRoot"
Write-Host "MIRROR:    $MirrorRoot"
Write-Host ""
Write-Host "Shared DES set ($($shared.Count)): $($shared -join ', ')"
Write-Host "Mirror DES set ($($mirrorDes.Count)): $($mirrorDes -join ', ')"
Write-Host ""

$onlyShared = @(Compare-Object $shared $mirrorDes | Where-Object SideIndicator -eq '<=' | ForEach-Object InputObject)
$onlyMirrorDes = @(Compare-Object $shared $mirrorDes | Where-Object SideIndicator -eq '=>' | ForEach-Object InputObject)

Write-Host "Only in CANONICAL (missing from mirror DES set): $($onlyShared -join ', ')"
Write-Host "Only in MIRROR DES set (extra vs shared): $($onlyMirrorDes -join ', ')"
Write-Host "Orchestration extras (not in DES compare set): $($orchestrationExtras -join ', ')"
Write-Host ""
Write-Host "Rule: edit CANONICAL only; never treat packages/ as SoT (packages/README.md)."
Write-Host "Sync helpers: sync-des-packages.mjs, sync-shared-brand.mjs, sync-hub-des.ps1, push-dakinis-shared.ps1"

$lines = @(
  "DES mirror audit"
  "checkedAt=$checkedAt"
  "canonical=$SharedRoot"
  "mirror=$MirrorRoot"
  "sharedCount=$($shared.Count)"
  "mirrorDesCount=$($mirrorDes.Count)"
  "shared=$($shared -join ',')"
  "mirrorDes=$($mirrorDes -join ',')"
  "onlyCanonical=$($onlyShared -join ',')"
  "onlyMirrorDes=$($onlyMirrorDes -join ',')"
  "orchestrationExtras=$($orchestrationExtras -join ',')"
  "note=Orchestration extras are intentional until migrated; do not delete without confirm. packages/ is never SoT."
)

if ($WriteEvidence) {
  $dir = Join-Path $PSScriptRoot '..\docs\evidence'
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  $path = Join-Path $dir "des-mirror-$stamp.txt"
  if (Test-Path -LiteralPath $path) {
    Write-Error "Evidence already exists: $path"
    exit 1
  }
  Set-Content -Path $path -Value $lines -Encoding utf8
  Write-Host "Wrote $path"
}

if ($onlyShared.Count -gt 0) { exit 2 }
exit 0
