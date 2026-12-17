<#
.SYNOPSIS
  Regenera extractos del catálogo documental (Parte A systems/docs) + chequeo de links relativos básicos.

.DESCRIPTION
  P2 — automatización ligera. No sustituye Parte 0 (vigencia manual) del TEMP catálogo.

  Escribe:
    docs/TEMP-dakinis-catalogo-GENERATED-snippet.md
    docs/evidence/catalog-links-YYYYMMDD-HHmmssZ.txt  (-CheckLinks -WriteEvidence; no sobrescribe)

  Fuera de alcance (documentado a propósito):
    - URLs http(s) / mailto
    - Enlaces HTML <a href>
    - Reference-style Markdown [text][id] / [id]: url
    - Validación de fragmentos #anchor (fase posterior)
    - Clasificación de vigencia (CANONICAL… / dimensiones)

  Con -CheckLinks también revisa Markdown de entrada del repo (README raíz,
  infrastructure/**/README.md) además de docs/ — antes el chequeo solo cubría docs/.

.EXAMPLE
  .\scripts\generate-docs-catalog.ps1
  .\scripts\generate-docs-catalog.ps1 -CheckLinks -WriteEvidence
#>
[CmdletBinding()]
param(
  [string]$DocsRoot = '',
  [switch]$CheckLinks,
  [switch]$WriteEvidence
)

$ErrorActionPreference = 'Continue'
$scriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
if ([string]::IsNullOrWhiteSpace($DocsRoot)) {
  $DocsRoot = Join-Path $scriptDir '..\docs'
}
$DocsRoot = [IO.Path]::GetFullPath($DocsRoot)
if (-not (Test-Path -LiteralPath $DocsRoot)) {
  Write-Error "DocsRoot not found: $DocsRoot"
  exit 1
}
$now = Get-Date
$checkedAt = $now.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
$stamp = $now.ToUniversalTime().ToString('yyyyMMdd-HHmmss') + 'Z'
$utf8 = [Text.UTF8Encoding]::new($false)

$files = Get-ChildItem $DocsRoot -Recurse -File -ErrorAction SilentlyContinue |
  Where-Object {
    $_.Extension -match '\.(md|txt)$' -and
    $_.FullName -notmatch '\\node_modules\\' -and
    $_.Name -notmatch '^TEMP-dakinis-catalogo'
  } |
  Sort-Object FullName

$out = New-Object System.Collections.Generic.List[string]
$out.Add("# GENERATED catalog snippet — do not hand-edit")
$out.Add("")
$out.Add("> generatedAt=$checkedAt · source=$DocsRoot · count=$($files.Count)")
$out.Add("> Merge into TEMP catálogo Parte A manually or replace extract section only. Parte 0 (vigencia) remains hand-maintained.")
$out.Add("> Out of scope: http links, HTML anchors, reference-style links, #fragment validation.")
$out.Add("")

foreach ($f in $files) {
  $rel = $f.FullName.Substring($DocsRoot.Length).TrimStart('\').Replace('\', '/')
  $kb = [math]::Round($f.Length / 1KB, 1)
  $lines = Get-Content -LiteralPath $f.FullName -Encoding UTF8 -TotalCount 14 -ErrorAction SilentlyContinue
  # Exclude all ATX heading levels (# … ######)
  $title = ($lines | Where-Object { $_ -match '^#{1,6}\s+' } | Select-Object -First 1)
  if (-not $title) { $title = $rel }
  $body = (($lines | Where-Object {
        $_ -and
        $_ -notmatch '^#{1,6}\s' -and
        $_ -notmatch '^>\s' -and
        $_ -notmatch '^---$' -and
        $_ -notmatch '^\s*$' -and
        $_ -notmatch '^```'
      } | Select-Object -First 2) -join ' ') -replace '\s+', ' '
  if ($body.Length -gt 200) { $body = $body.Substring(0, 200) + [char]0x2026 }
  $out.Add(("#### ``{0}`` · {1} KB" -f $rel, $kb))
  $out.Add("")
  $titleClean = ($title -replace '^#{1,6}\s+', '').Trim()
  $out.Add("**$titleClean**")
  $out.Add("")
  if ($body) { $out.Add($body); $out.Add("") }
}

$snippetPath = Join-Path $DocsRoot 'TEMP-dakinis-catalogo-GENERATED-snippet.md'
[IO.File]::WriteAllLines($snippetPath, $out, $utf8)
Write-Host "Wrote $snippetPath ($($files.Count) files)"

function Normalize-LinkTarget([string]$raw) {
  $t = $raw.Trim().Trim('"').Trim("'")
  if ($t -match '\s+"') { $t = ($t -split '\s+"')[0] }
  # Drop fragment; keep path only for existence check
  $t = ($t -split '#')[0]
  # Drop query string
  $t = ($t -split '\?')[0]
  if ([string]::IsNullOrWhiteSpace($t)) { return $null }
  try {
    $t = [Uri]::UnescapeDataString($t)
  } catch { }
  return $t.Trim()
}

if ($CheckLinks) {
  $broken = New-Object System.Collections.Generic.List[string]
  $skipped = 0
  $repoRoot = [IO.Path]::GetFullPath((Join-Path $scriptDir '..'))
  $mdOnly = [System.Collections.Generic.List[IO.FileInfo]]::new()
  Get-ChildItem $DocsRoot -Recurse -Filter '*.md' -File -ErrorAction SilentlyContinue |
    Where-Object {
      $_.FullName -notmatch '\\node_modules\\' -and
      $_.FullName -notmatch '\\archive\\' -and
      $_.Name -notmatch '^TEMP' -and
      $_.Name -notmatch 'GENERATED'
    } | ForEach-Object { [void]$mdOnly.Add($_) }

  # Entrada pública: README raíz + READMEs de infrastructure (no solo docs/)
  $extraRoots = @(
    (Join-Path $repoRoot 'README.md'),
    (Join-Path $repoRoot 'infrastructure')
  )
  foreach ($extra in $extraRoots) {
    if (Test-Path -LiteralPath $extra -PathType Leaf) {
      [void]$mdOnly.Add((Get-Item -LiteralPath $extra))
    } elseif (Test-Path -LiteralPath $extra -PathType Container) {
      Get-ChildItem $extra -Recurse -Filter 'README.md' -File -ErrorAction SilentlyContinue |
        ForEach-Object { [void]$mdOnly.Add($_) }
    }
  }

  foreach ($f in $mdOnly) {
    $text = Get-Content -LiteralPath $f.FullName -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
    if (-not $text) { continue }
    $relFrom = $f.DirectoryName
    if ($f.FullName.StartsWith($DocsRoot, [StringComparison]::OrdinalIgnoreCase)) {
      $fromRel = 'docs/' + $f.FullName.Substring($DocsRoot.Length).TrimStart('\').Replace('\', '/')
    } else {
      $fromRel = $f.FullName.Substring($repoRoot.Length).TrimStart('\').Replace('\', '/')
    }
    foreach ($m in [regex]::Matches($text, '\[[^\]]*\]\(([^)]+)\)')) {
      $target = $m.Groups[1].Value
      if ($target -match '^(https?:|mailto:|tel:|data:|#)') { continue }
      $clean = Normalize-LinkTarget $target
      if (-not $clean) { continue }
      if ($clean -match '[\*\?\|<>"]' -or $clean.Contains([char]0x2026)) {
        $skipped++
        continue
      }
      try {
        $candidate = Join-Path $relFrom ($clean -replace '/', [IO.Path]::DirectorySeparatorChar)
        $resolved = [IO.Path]::GetFullPath($candidate)
      } catch {
        $skipped++
        continue
      }
      if (-not (Test-Path -LiteralPath $resolved)) {
        $broken.Add("$fromRel -> $target")
      }
    }
  }
  Write-Host "Broken relative links: $($broken.Count) (skipped invalid targets: $skipped)"
  $broken | Select-Object -First 40 | ForEach-Object { Write-Host "  $_" }
  if ($WriteEvidence) {
    $evDir = Join-Path $DocsRoot 'evidence'
    if (-not (Test-Path -LiteralPath $evDir)) { New-Item -ItemType Directory -Path $evDir | Out-Null }
    $ev = Join-Path $evDir "catalog-links-$stamp.txt"
    if (Test-Path -LiteralPath $ev) {
      Write-Error "Evidence path already exists: $ev"
      exit 1
    }
    $lines = @(
      'catalog link check',
      "checkedAt=$checkedAt",
      "broken=$($broken.Count)",
      "skippedInvalid=$skipped",
      'note=excludes TEMP*, archive/; no http/HTML/reference-style/#anchor validation',
      'scope=docs/ + README.md raíz + infrastructure/**/README.md; inline [text](relative) existence only'
    ) + $broken
    [IO.File]::WriteAllLines($ev, $lines, $utf8)
    Write-Host "Wrote $ev"
  }
  if ($broken.Count -gt 0) { exit 2 }
}
exit 0
