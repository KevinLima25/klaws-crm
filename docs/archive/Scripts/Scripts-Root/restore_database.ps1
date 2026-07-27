param(
  [string]$BackupFile,
  [string]$DbPassword = $env:SUPABASE_DB_PASSWORD
)

if (-not $BackupFile -or -not (Test-Path $BackupFile)) {
  Write-Error "Usage: .\restore_database.ps1 -BackupFile C:\KLAWS\backups\database\klaws_db_20260724_030000.sql.gz"
  exit 1
}
if (-not $DbPassword) {
  Write-Error "SUPABASE_DB_PASSWORD not set."
  exit 1
}

$projectRef = "wbmljquydsatacqerlzv"
$dbHost = "db.$projectRef.supabase.co"
$dbUser = "postgres"

Write-Host "RESTORE from $BackupFile to $dbHost" -ForegroundColor Red
Write-Host "WARNING: This will REPLACE the current database!" -ForegroundColor Yellow
$confirm = Read-Host "Type 'RESTORE' to confirm"
if ($confirm -ne "RESTORE") { Write-Host "Cancelled."; exit 0 }

docker run --rm -i `
  -e PGPASSWORD=$DbPassword `
  -v "$(Resolve-Path $BackupFile):/backup/restore.sql.gz" `
  postgres:16-alpine `
  sh -c "gunzip -c /backup/restore.sql.gz | psql -h $dbHost -U $dbUser -d postgres" 2>&1

if ($LASTEXITCODE -eq 0) {
  Write-Host "RESTORE OK" -ForegroundColor Green
} else {
  Write-Error "RESTORE FAILED (exit: $LASTEXITCODE)"
}
