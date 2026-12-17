# Levanta el stack Docker desde infrastructure/docker/. Preferir .\scripts\dev.ps1 (compose.full + compose.dev).
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location (Join-Path $root "infrastructure\docker")
docker compose up --build @args
