# Run against a disposable cluster, never against the workspace .env database.
param([string]$Bin='C:\Program Files\PostgreSQL\18\bin')
$ErrorActionPreference='Stop'
$tempRoot = [IO.Path]::GetFullPath($env:TEMP).TrimEnd('\')
$dir = Join-Path $tempRoot ('fixflowtest-'+[guid]::NewGuid().ToString('N'))
$pw = [guid]::NewGuid().ToString('N')
$previous = $env:DATABASE_URL
$flag = $env:FIXFLOW_DB_TESTS
$started = $false
Push-Location (Join-Path $PSScriptRoot '..')
try {
    $pw | Set-Content -Encoding ascii -LiteralPath "$dir.txt"
    try {
        & "$Bin\initdb.exe" -D $dir -U ff_test -E UTF8 --locale=C --auth=scram-sha-256 --pwfile="$dir.txt" | Out-Null
        if ($LASTEXITCODE) { throw 'Temporary database initialization failed' }
    } finally { Remove-Item -LiteralPath "$dir.txt" }
    & "$Bin\pg_ctl.exe" start -D $dir -l "$dir\run.log" -o "-p 55468 -h 127.0.0.1" -w
    if ($LASTEXITCODE) { throw 'Temporary database failed to start' }
    $started = $true
    $env:DATABASE_URL="postgresql://ff_test:${pw}@127.0.0.1:55468/postgres"
    $env:FIXFLOW_DB_TESTS='1'
    foreach ($task in @('db:migrate','db:seed','db:seed','test','test:e2e')) {
        & npm.cmd run $task
        if ($LASTEXITCODE) { throw "Failed npm task $task" }
    }
} finally {
    $env:DATABASE_URL = $previous
    $env:FIXFLOW_DB_TESTS = $flag
    Pop-Location
    if ($started) {
        & "$Bin\pg_ctl.exe" stop -D $dir -m fast -w
        if ($LASTEXITCODE) { throw 'Stop the temporary cluster before cleanup' }
        $target = (Resolve-Path -LiteralPath $dir).Path
        if ((Split-Path $target -Parent) -eq $tempRoot -and (Split-Path $target -Leaf) -match '^fixflowtest-[a-f0-9]{32}$') {
            Remove-Item -LiteralPath $target -Recurse -Force
        }
    }
}
