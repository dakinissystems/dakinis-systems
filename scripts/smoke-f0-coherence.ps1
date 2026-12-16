<#
.SYNOPSIS
  F0 coherence probe — health of key public surfaces vs TECH-DEBT / STATUS planes.

.DESCRIPTION
  Does NOT claim commercial Live Billing or client pilot done.
  Writes a dated summary under docs/evidence/ (optional -WriteEvidence).

.EXAMPLE
  .\scripts\smoke-f0-coherence.ps1
  .\scripts\smoke-f0-coherence.ps1 -WriteEvidence
#>
[CmdletBinding()]
param(
  [switch]$WriteEvidence
)

$ErrorActionPreference = 'Continue'
$probes = @(
  @{ Id = 'hub';     Url = 'https://hub.dakinissystems.com/health'; Plane = 'platform' }
  @{ Id = 'core';    Url = 'https://core.dakinissystems.com/health'; Plane = 'product-one' }
  @{ Id = 'billing'; Url = 'https://billing.dakinissystems.com/health'; Plane = 'billing-service' }
  @{ Id = 'billing-gw'; Url = 'https://api.dakinissystems.com/billing/health'; Plane = 'billing-via-gateway' }
  @{ Id = 'auth';    Url = 'https://auth.dakinissystems.com/health'; Plane = 'platform' }
  @{ Id = 'gateway'; Url = 'https://api.dakinissystems.com/health'; Plane = 'infra' }
)

$checkedAt = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
$rows = @()

Write-Host "F0 coherence probe @ $checkedAt"
Write-Host "Note: billing health != Billing Live B6 (TECH-DEBT#B1). Client capa C = TECH-DEBT#C1."
Write-Host ""

foreach ($p in $probes) {
  $ok = $false
  $status = $null
  $detail = ''
  $ms = 0
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  try {
    $resp = Invoke-WebRequest -Uri $p.Url -Method GET -TimeoutSec 15 -UseBasicParsing
    $sw.Stop()
    $ms = [int]$sw.ElapsedMilliseconds
    $status = [int]$resp.StatusCode
    $ok = ($status -ge 200 -and $status -lt 300)
    $detail = if ($resp.Content.Length -gt 120) { $resp.Content.Substring(0, 120) } else { $resp.Content }
    $detail = ($detail -replace '\s+', ' ').Trim()
  } catch {
    $sw.Stop()
    $ms = [int]$sw.ElapsedMilliseconds
    $detail = $_.Exception.Message
    $ok = $false
  }
  $mark = if ($ok) { 'PASS' } else { 'FAIL' }
  Write-Host ("{0,-8} {1,-4} {2,5}ms  [{3}]  {4}" -f $p.Id, $mark, $ms, $p.Plane, $p.Url)
  if (-not $ok) { Write-Host "         $detail" }
  $rows += [pscustomobject]@{
    id = $p.Id; plane = $p.Plane; ok = $ok; status = $status; latencyMs = $ms; url = $p.Url; detail = $detail
  }
}

Write-Host ""
Write-Host "Debt (do not auto-close):"
Write-Host "  DEBT-BILLING B1 — Live E2E deferred"
Write-Host "  DEBT-CLIENT  C1 — Copérnico capa C humana"

$fail = @($rows | Where-Object { -not $_.ok }).Count
$pass = @($rows | Where-Object { $_.ok }).Count
Write-Host ""
Write-Host "Summary: PASS=$pass FAIL=$fail"

if ($WriteEvidence) {
  $day = (Get-Date).ToString('yyyyMMdd')
  $dir = Join-Path $PSScriptRoot '..\docs\evidence'
  $path = Join-Path $dir "f0-coherence-$day.txt"
  $lines = @(
    "F0 coherence probe"
    "checkedAt=$checkedAt"
    "TECH-DEBT: B1 billing live deferred; C1 client capa C not in scope"
    ""
  )
  foreach ($r in $rows) {
    $st = if ($null -eq $r.status) { 'null' } else { $r.status }
    $lines += ("{0}`tok={1}`tstatus={2}`tms={3}`turl={4}`tdetail={5}" -f $r.id, $r.ok, $st, $r.latencyMs, $r.url, $r.detail)
  }
  $lines += ""
  $lines += "PASS=$pass FAIL=$fail"
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  Set-Content -Path $path -Value $lines -Encoding utf8
  Write-Host "Wrote $path"
}

if ($fail -gt 0) { exit 1 }
exit 0
