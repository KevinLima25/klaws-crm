Write-Host "=== KLAWS Backup Scheduler Setup ===" -ForegroundColor Cyan

$scriptDir = "C:\KLAWS\scripts"
$taskName = "KLAWS-Daily-Backup"
$dbPassword = $env:SUPABASE_DB_PASSWORD

if (-not $dbPassword) {
  Write-Warning "SUPABASE_DB_PASSWORD not set. Add it to your env or edit the scheduled task action."
  Write-Warning "Get the DB password from Supabase Dashboard > Project Settings > Database > Connection string"
}

# Create the scheduled task that runs daily at 3:00 AM
$action = @"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "
  `$env:SUPABASE_DB_PASSWORD = '$dbPassword';
  & '$scriptDir\backup_database.ps1';
  & '$scriptDir\backup_n8n_workflows.ps1' -N8nApiKey '$env:N8N_API_KEY';
"
"@

$trigger = New-ScheduledTaskTrigger -Daily -At "03:00"
$principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable

try {
  Register-ScheduledTask -TaskName $taskName -Trigger $trigger -Action $action -Principal $principal -Settings $settings -Force
  Write-Host "Scheduled task '$taskName' created: runs daily at 03:00" -ForegroundColor Green
} catch {
  Write-Error "Failed: $_"
}

Write-Host "`nManual test: .\backup_database.ps1" -ForegroundColor Yellow
Write-Host "Manual test: .\backup_n8n_workflows.ps1" -ForegroundColor Yellow
