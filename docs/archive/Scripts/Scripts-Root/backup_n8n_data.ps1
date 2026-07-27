param(
  [string]$BackupDir = "C:\KLAWS\backups\n8n"
)

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
if (-not (Test-Path $BackupDir)) { New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null }

$outFile = "n8n_data_$timestamp.tar.gz"
$outPath = Join-Path $BackupDir $outFile

Write-Host "Backing up n8n data via Docker -> $outPath" -ForegroundColor Cyan

docker exec n8n tar -czf "/tmp/$outFile" -C /home/node .n8n 2>&1
docker cp "n8n:/tmp/$outFile" "$outPath" 2>&1
docker exec n8n rm "/tmp/$outFile" 2>&1

if (Test-Path $outPath) {
  $size = (Get-Item $outPath).Length / 1MB
  Write-Host "BACKUP OK: $outPath (${size:n2} MB)" -ForegroundColor Green
} else {
  Write-Error "BACKUP FAILED"
  exit 1
}

# Keep last 14 backups
Get-ChildItem $BackupDir -Filter "n8n_data_*.tar.gz" | Sort-Object LastWriteTime -Descending | Select-Object -Skip 14 | Remove-Item -Force
Write-Host "Old backups cleaned" -ForegroundColor Gray
