param(
  [string]$BackupDir = "C:\KLAWS\backups\database",
  [string]$DbPassword = $env:SUPABASE_DB_PASSWORD
)

if (-not $DbPassword) {
  Write-Error "SUPABASE_DB_PASSWORD not set. Set SUPABASE_DB_PASSWORD env var or pass -DbPassword."
  exit 1
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$projectRef = "wbmljquydsatacqerlzv"
$dbHost = "db.$projectRef.supabase.co"
$dbUser = "postgres"

if (-not (Test-Path $BackupDir)) { New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null }

$outFile = "klaws_db_$timestamp.sql.gz"
Write-Host "Backing up $dbHost -> $BackupDir\$outFile" -ForegroundColor Cyan

docker run --rm `
  -e PGPASSWORD=$DbPassword `
  -v "${BackupDir}:/backup" `
  postgres:16-alpine `
  pg_dump -h $dbHost -U $dbUser -d postgres --no-owner --no-acl -Z9 -f "/backup/$outFile" 2>&1

if ($LASTEXITCODE -eq 0) {
  $size = (Get-Item "$BackupDir\$outFile").Length / 1MB
  Write-Host "BACKUP OK: $BackupDir\$outFile (${size:n2} MB)" -ForegroundColor Green
} else {
  Write-Error "BACKUP FAILED (exit: $LASTEXITCODE)"
  exit 1
}

# Keep only last 7 backups
Get-ChildItem $BackupDir -Filter "*.sql.gz" | Sort-Object LastWriteTime -Descending | Select-Object -Skip 7 | Remove-Item -Force
Write-Host "Old backups cleaned (keeping 7 most recent)" -ForegroundColor Gray
