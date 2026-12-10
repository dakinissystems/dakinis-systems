# Prueba de restore PostgreSQL — OBLIGATORIO tras configurar backups
# Uso: .\scripts\restore-postgres-test.ps1 -BackupFile backups\postgres\dakinis-20260524.sql.gz
# Alineado con scripts/restore-postgres-test.mjs (roles stub + OPS-069 integrity).

param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile
)

$ErrorActionPreference = "Stop"
$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$container = "dakinis-postgres-restore-test"
$image = "pgvector/pgvector:pg17"
$sqlFile = $null

function Remove-RestoreContainer {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  docker rm -f $container 2>$null | Out-Null
  $ErrorActionPreference = $prev
}

if (-not (Test-Path $BackupFile)) {
  Write-Error "Backup no encontrado: $BackupFile"
}

Write-Host "Starting ephemeral Postgres container: $container ($image)"
Remove-RestoreContainer
docker run -d --name $container -e POSTGRES_PASSWORD=test -e POSTGRES_USER=test -e POSTGRES_DB=restore_test $image | Out-Null

$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  docker exec $container pg_isready -U test -d restore_test 2>$null | Out-Null
  if ($LASTEXITCODE -eq 0) { $ready = $true; break }
  Start-Sleep -Seconds 2
}
if (-not $ready) {
  Remove-RestoreContainer
  throw "Ephemeral Postgres did not become ready"
}

# Stub Supabase roles referenced by GRANT/RLS (same as restore-postgres-test.mjs).
$roleSql = @"
DO `$`$ BEGIN CREATE ROLE anon NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END `$`$;
DO `$`$ BEGIN CREATE ROLE authenticated NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END `$`$;
DO `$`$ BEGIN CREATE ROLE service_role NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END `$`$;
DO `$`$ BEGIN CREATE ROLE authenticator NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END `$`$;
DO `$`$ BEGIN CREATE ROLE supabase_admin NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END `$`$;
"@
$ErrorActionPreference = "Continue"
$roleSql | docker exec -i $container psql -U test -d restore_test -v ON_ERROR_STOP=1 2>&1 | Out-Host
if ($LASTEXITCODE -ne 0) {
  Remove-RestoreContainer
  throw "Failed to stub Supabase roles"
}
$ErrorActionPreference = "Stop"

Write-Host "Restoring $BackupFile ..."
try {
  if ($BackupFile -match '\.gz$') {
    $sqlFile = Join-Path ([IO.Path]::GetTempPath()) ("dakinis-restore-" + [guid]::NewGuid().ToString("n") + ".sql")
    $in = [IO.File]::OpenRead((Resolve-Path $BackupFile))
    try {
      $gz = New-Object IO.Compression.GzipStream($in, [IO.Compression.CompressionMode]::Decompress)
      try {
        $out = [IO.File]::Create($sqlFile)
        try { $gz.CopyTo($out) } finally { $out.Dispose() }
      } finally { $gz.Dispose() }
    } finally { $in.Dispose() }
  } else {
    $sqlFile = (Resolve-Path $BackupFile).Path
  }

  # Dump may emit ERROR lines for Supabase-only objects; do not treat stderr as terminating.
  $ErrorActionPreference = "Continue"
  Get-Content -LiteralPath $sqlFile -Raw -Encoding UTF8 |
    docker exec -i $container psql -U test -d restore_test 2>&1 | Out-Null
  $ErrorActionPreference = "Stop"
} catch {
  Remove-RestoreContainer
  throw
} finally {
  if ($BackupFile -match '\.gz$' -and $sqlFile -and (Test-Path -LiteralPath $sqlFile)) {
    Remove-Item -LiteralPath $sqlFile -Force -ErrorAction SilentlyContinue
  }
}

Write-Host "OK: restore completed. Listing schemas:"
docker exec $container psql -U test -d restore_test -c "\dn"

# OPS-069: integridad post-restore (−tA sin −c: el SQL va por stdin)
$integritySql = Join-Path $PSScriptRoot "lib\restore-integrity.sql"
if (-not (Test-Path -LiteralPath $integritySql)) {
  Write-Error "Falta scripts/lib/restore-integrity.sql"
}
Write-Host "Running OPS-069 integrity checks..."
$ErrorActionPreference = "Continue"
$integrityOut = Get-Content -LiteralPath $integritySql -Raw -Encoding UTF8 |
  docker exec -i $container psql -U test -d restore_test -v ON_ERROR_STOP=1 -tA 2>&1
$integrityExit = $LASTEXITCODE
$ErrorActionPreference = "Stop"
if ($integrityExit -ne 0) {
  Write-Host $integrityOut
  Remove-RestoreContainer
  throw "Integrity SQL failed (psql exit $integrityExit)"
}
Write-Host $integrityOut
$env:OUT = [string]($integrityOut | Out-String)
Push-Location $repoRoot
$integrityOk = $false
try {
  node --input-type=module -e @"
import { evaluateRestoreIntegrityOutput } from './scripts/lib/restore-integrity.mjs';
const v = evaluateRestoreIntegrityOutput(process.env.OUT || '');
console.log('integrity:', JSON.stringify(v.checks));
if (!v.ok) { console.error('FAIL', v.failures); process.exit(1); }
"@
  $integrityOk = ($LASTEXITCODE -eq 0)
} finally {
  Pop-Location
}
if (-not $integrityOk) {
  Remove-RestoreContainer
  throw "Restore integrity failed"
}

Write-Host "Cleaning up container..."
Remove-RestoreContainer
Write-Host "Restore test PASSED."
