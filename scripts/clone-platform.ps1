# Clone platform services into platform/ (contextos de infrastructure/docker/compose.full.yml)
# Usage: .\scripts\clone-platform.ps1
# Salvo dakinis-core, estos repos son privados: requieren acceso a la org dakinissystems.

$ErrorActionPreference = "Stop"
$Root = Split-Path $PSScriptRoot -Parent
$Base = Join-Path $Root "platform"

$Repos = @(
  @{ Name = "auth"; Remote = "https://github.com/dakinissystems/dakinis-auth.git" },
  @{ Name = "core"; Remote = "https://github.com/dakinissystems/dakinis-core.git" },
  @{ Name = "ai"; Remote = "https://github.com/dakinissystems/dakinis-ai.git" },
  @{ Name = "billing"; Remote = "https://github.com/dakinissystems/dakinis-billing.git" },
  @{ Name = "hub"; Remote = "https://github.com/dakinissystems/dakinis-hub.git" },
  @{ Name = "internal"; Remote = "https://github.com/dakinissystems/dakinis-internal-api.git" },
  @{ Name = "knowledge"; Remote = "https://github.com/dakinissystems/dakinis-knowledge.git" },
  @{ Name = "notifications"; Remote = "https://github.com/dakinissystems/dakinis-notifications.git" },
  @{ Name = "search"; Remote = "https://github.com/dakinissystems/dakinis-search.git" }
)

New-Item -ItemType Directory -Force -Path $Base | Out-Null

foreach ($repo in $Repos) {
  $dest = Join-Path $Base $repo.Name
  if (Test-Path (Join-Path $dest ".git")) {
    Write-Host "OK $($repo.Name) - already cloned: $dest"
    continue
  }
  if (Test-Path $dest) {
    $items = Get-ChildItem $dest -Force
    if ($items.Count -gt 0) {
      Write-Error "Abort: $dest exists but is not a git repo."
    }
  }
  Write-Host "Cloning $($repo.Remote) -> $dest"
  git clone $repo.Remote $dest
}

Write-Host ""
Write-Host "Platform clones under platform/{$(($Repos | ForEach-Object { $_.Name }) -join ',')}"
