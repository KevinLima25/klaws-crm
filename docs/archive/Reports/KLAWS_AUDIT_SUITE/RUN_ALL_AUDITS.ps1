param(
  [switch]$StopOnCriticalScriptFailure
)

$ErrorActionPreference = "Continue"
$scripts = @(
  "01_CODE_QUALITY_AUDIT.ps1",
  "02_DATABASE_AUDIT.ps1",
  "03_SECURITY_AUDIT.ps1",
  "04_OPERATIONAL_PREFLIGHT_AUDIT.ps1",
  "05_FINAL_ASSESSMENT.ps1"
)

$executionLog = Join-Path "C:\KLAWS\audit-results" "00_MASTER_EXECUTION_LOG.txt"
New-Item -ItemType Directory -Force -Path "C:\KLAWS\audit-results" | Out-Null
"INÍCIO: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')" | Set-Content $executionLog

foreach ($script in $scripts) {
  $path = Join-Path $PSScriptRoot $script
  Add-Content $executionLog ""
  Add-Content $executionLog "INICIANDO: $script — $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
  Write-Host ""
  Write-Host "Executando $script..." -ForegroundColor Cyan

  try {
    powershell -ExecutionPolicy Bypass -File $path
    $code = $LASTEXITCODE
    Add-Content $executionLog "FINALIZADO: $script — ExitCode=$code"
    if ($StopOnCriticalScriptFailure -and $code -ne 0) {
      Add-Content $executionLog "INTERRUPÇÃO: falha crítica de execução do script."
      exit $code
    }
  } catch {
    Add-Content $executionLog "ERRO DE EXECUÇÃO: $($_.Exception.Message)"
    if ($StopOnCriticalScriptFailure) { throw }
  }
}

Add-Content $executionLog ""
Add-Content $executionLog "FIM: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"
Write-Host ""
Write-Host "Auditorias concluídas. Relatórios em C:\KLAWS\audit-results" -ForegroundColor Green
