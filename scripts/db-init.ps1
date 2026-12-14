# One-time setup of the native dev database (run via `pixi run db-init`).
# Creates a PostgreSQL cluster in .local/pgdata, starts it on port 5432, and
# creates the same role/database/extensions the Docker setup provides:
# user "gallery" / password "gallery" / database "gallery", with pgvector.
# Local dev credentials only - these match the defaults in application.yml.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$data = Join-Path $root ".local\pgdata"
$log = Join-Path $root ".local\postgres.log"

# conda-forge's Windows PostgreSQL ships without the uuid-ossp contrib module,
# but migration V1 runs `create extension "uuid-ossp"` for uuid_generate_v4().
# Install a SQL-only stand-in that maps it to the built-in gen_random_uuid().
# (Re-run after `pixi install` recreates the environment; harmless if present.)
function Install-UuidOsspShim {
    $extDir = Join-Path ((& pg_config --sharedir).Trim()) "extension"
    $control = Join-Path $extDir "uuid-ossp.control"
    if (Test-Path $control) { return }
    $controlText = "comment = 'uuid_generate_v4() via gen_random_uuid() (local dev stand-in)'`ndefault_version = '1.1'`nrelocatable = true`ntrusted = true`n"
    $sqlText = "create function uuid_generate_v4() returns uuid language sql volatile parallel safe as 'select gen_random_uuid()';`n"
    [IO.File]::WriteAllText($control, $controlText)
    [IO.File]::WriteAllText((Join-Path $extDir "uuid-ossp--1.1.sql"), $sqlText)
    Write-Host "Installed uuid-ossp stand-in into $extDir"
}

Install-UuidOsspShim

if (Test-Path (Join-Path $data "PG_VERSION")) {
    Write-Host "Database cluster already exists at $data - nothing else to do."
    exit 0
}

New-Item -ItemType Directory -Force (Join-Path $root ".local") | Out-Null
$pwFile = New-TemporaryFile
try {
    Set-Content -Path $pwFile -Value "postgres" -NoNewline -Encoding ascii
    & initdb -D $data -U postgres -A scram-sha-256 --pwfile=$pwFile -E UTF8 --locale=C
    if ($LASTEXITCODE -ne 0) { throw "initdb failed" }
} finally {
    Remove-Item $pwFile -ErrorAction SilentlyContinue
}

& pg_ctl -D $data -l $log -o "-p 5432" -w start
if ($LASTEXITCODE -ne 0) { throw "pg_ctl start failed; see $log" }

$env:PGPASSWORD = "postgres"
& psql -h localhost -p 5432 -U postgres -v ON_ERROR_STOP=1 -c "create role gallery login password 'gallery'" -c "create database gallery owner gallery"
if ($LASTEXITCODE -ne 0) { throw "creating role/database failed" }
# pgvector needs a superuser to install; the app's migration then finds it present.
# (The uuid-ossp stand-in is marked trusted, so the migration creates it as the gallery owner.)
& psql -h localhost -p 5432 -U postgres -d gallery -v ON_ERROR_STOP=1 -c "create extension if not exists vector"
if ($LASTEXITCODE -ne 0) { throw "creating extensions failed" }

Write-Host "Database ready: postgres://gallery:gallery@localhost:5432/gallery (server is running; stop with 'pixi run db-stop')"
