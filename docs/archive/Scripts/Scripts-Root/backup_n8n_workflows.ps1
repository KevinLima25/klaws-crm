param(
  [string]$BackupDir = "C:\KLAWS\backups\workflows",
  [string]$N8nApiKey = $env:N8N_API_KEY
)

if (-not $N8nApiKey) {
  Write-Error "N8N_API_KEY not set. Set env var or pass -N8nApiKey."
  exit 1
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
if (-not (Test-Path $BackupDir)) { New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null }

$outFile = "n8n_workflows_$timestamp.json"
$workflows = Invoke-RestMethod -Uri "http://localhost:5678/rest/workflows" -Headers @{ "X-N8N-API-KEY" = $N8nApiKey } -Method Get

$workflows | ConvertTo-Json -Depth 10 | Out-File (Join-Path $BackupDir $outFile) -Encoding utf8
Write-Host "BACKUP OK: $BackupDir\$outFile ($(($workflows | Measure-Object | Select-Object -ExpandProperty Count)) workflows)" -ForegroundColor Green

# Keep last 14 backups
Get-ChildItem $BackupDir -Filter "*.json" | Sort-Object LastWriteTime -Descending | Select-Object -Skip 14 | Remove-Item -Force
