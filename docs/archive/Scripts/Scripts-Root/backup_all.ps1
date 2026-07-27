param([string]$DbPassword = $env:SUPABASE_DB_PASSWORD)

$date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
Write-Host "=== KLAWS Full Backup [$date] ===" -ForegroundColor Cyan

# 1. Database
if ($DbPassword) {
  Write-Host "`n[1/3] Database..." -ForegroundColor Yellow
  & "$PSScriptRoot\backup_database.ps1" -DbPassword $DbPassword
} else {
  Write-Warning "[1/3] Database backup SKIPPED (no SUPABASE_DB_PASSWORD)"
}

# 2. n8n workflows
Write-Host "`n[2/3] n8n data..." -ForegroundColor Yellow
& "$PSScriptRoot\backup_n8n_data.ps1"

Write-Host "`n[3/3] Done!" -ForegroundColor Cyan
Write-Host "Backups location: C:\KLAWS\backups\" -ForegroundColor Cyan
