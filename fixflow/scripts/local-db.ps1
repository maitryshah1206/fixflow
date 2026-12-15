# Optional Windows helper for a dedicated local-only development cluster.
param([string]$Bin = 'C:\Program Files\PostgreSQL\18\bin', [switch]$Stop)
$ErrorActionPreference = 'Stop'
$dir = Join-Path $env:LOCALAPPDATA 'FixFlow\postgres18'
$config = Join-Path $PSScriptRoot '..\.env'
$ctl = Join-Path $Bin 'pg_ctl.exe'
if ($Stop) {
    & $ctl stop -D $dir -m fast -w
    exit $LASTEXITCODE
}
$fresh = !(Test-Path -LiteralPath $dir)
if ($fresh) {
    if (Test-Path -LiteralPath $config) { throw 'An .env already exists. Use your configured database.' }
    $admin = [guid]::NewGuid().ToString('N')
    $tempFile = [IO.Path]::GetTempFileName()
    try {
        Set-Content -LiteralPath $tempFile -Value $admin -Encoding ascii
        & "$Bin\initdb.exe" -D $dir -U ff_admin -E UTF8 --locale=C --auth=scram-sha-256 --pwfile=$tempFile
        if ($LASTEXITCODE) { throw 'Database initialization failed' }
    } finally { Remove-Item -LiteralPath $tempFile }
} elseif (!(Test-Path -LiteralPath $config)) {
    throw 'Existing cluster found. Restore your matching .env before starting.'
}
& $ctl status -D $dir
if ($LASTEXITCODE) {
    & $ctl start -D $dir -l "$dir\run.log" -o "-p 55467 -h 127.0.0.1" -w
    if ($LASTEXITCODE) { throw 'Cannot start the local database' }
}
if ($fresh) {
    $pass = [guid]::NewGuid().ToString('N')
    $prior = $env:PGPASSWORD
    try {
        $env:PGPASSWORD = $admin
        @(
          "CREATE ROLE ff_app LOGIN PASSWORD '$pass';",
          "CREATE DATABASE fixflow OWNER ff_app;"
        ) | & "$Bin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55467 -U ff_admin -d postgres
        if ($LASTEXITCODE) { throw 'Cannot create application database' }
        "DATABASE_URL=postgresql://ff_app:${pass}@127.0.0.1:55467/fixflow" | Out-File -FilePath $config -NoClobber -Encoding ascii
    } finally { $env:PGPASSWORD = $prior }
}
Write-Output 'FixFlow development database ready on 127.0.0.1 port 55467.'
