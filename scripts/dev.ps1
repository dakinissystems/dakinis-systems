# Entrypoint DX: levanta el stack completo desde infrastructure/docker/
# Requiere el workspace completo (platform/ y apps/ clonados); ver README § Clon público vs workspace.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dockerDir = Join-Path $root 'infrastructure\docker'

Set-Location $dockerDir

if (-not (Test-Path '.env')) {
    Copy-Item '.env.example' '.env'
    Write-Host 'Created infrastructure/docker/.env from .env.example (ENV=dev).'
}
if (-not (Test-Path '.env.dev')) {
    Copy-Item '.env.dev.example' '.env.dev'
    Write-Host 'Created infrastructure/docker/.env.dev from .env.dev.example — review JWT_SECRET.'
}

docker compose -f compose.full.yml -f compose.dev.yml up --build
