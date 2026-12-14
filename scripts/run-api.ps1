# Runs the API natively with the "local" profile (no Docker): disk storage,
# Postgres from pixi, Redis-compatible server on :6379, face service on :8000.
# Uses JAVA_HOME if set, otherwise the JDK pinned in api/gradle.properties.
$ErrorActionPreference = "Stop"
$api = Join-Path (Split-Path -Parent $PSScriptRoot) "api"

if (-not $env:JAVA_HOME) {
    $line = Get-Content (Join-Path $api "gradle.properties") | Where-Object { $_ -match '^org\.gradle\.java\.home=' }
    if ($line) { $env:JAVA_HOME = ($line -replace '^org\.gradle\.java\.home=', '') -replace '\\\\', '\' }
}
if (-not $env:SPRING_PROFILES_ACTIVE) { $env:SPRING_PROFILES_ACTIVE = "local" }

Set-Location $api
& .\gradlew.bat bootRun --console=plain
exit $LASTEXITCODE
