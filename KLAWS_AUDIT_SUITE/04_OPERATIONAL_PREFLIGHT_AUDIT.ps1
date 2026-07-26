. "$PSScriptRoot\COMMON.ps1"
$B = New-AuditBuffer

Add-AuditSection $B "AUDITORIA 4 — PRÉ-VOO OPERACIONAL"
Add-AuditLine $B "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"

Invoke-AuditCommand $B "Docker e Compose" { docker --version; docker compose version }
Invoke-AuditCommand $B "Containers ativos" { docker compose -f "$($AuditConfig.ProjectRoot)\docker-compose.yml" ps }
Invoke-AuditCommand $B "Health dos containers" {
  docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
}
Invoke-AuditCommand $B "Configuração final do Compose" {
  docker compose -f "$($AuditConfig.ProjectRoot)\docker-compose.yml" config
}
Invoke-AuditCommand $B "Endpoints locais health/readiness/version" {
  $urls = @(
    "http://localhost:3000/api/v1/health",
    "http://localhost:3000/api/v1/readiness",
    "http://localhost:3000/api/v1/version"
  )
  foreach ($url in $urls) {
    try {
      $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 10
      "$url => HTTP $($r.StatusCode) $($r.Content)"
    } catch {
      "$url => FALHA: $($_.Exception.Message)"
    }
  }
}
Invoke-AuditCommand $B "Variáveis obrigatórias presentes — sem mostrar valores" {
  $envFiles = Get-ChildItem $AuditConfig.CrmRoot -Force -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match "^\.env($|\.)" }
  $required = @(
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GOOGLE_DRIVE_FOLDER_ID",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "N8N_WEBHOOK_URL",
    "WAHA_BASE_URL"
  )
  $declared = @{}
  foreach ($file in $envFiles) {
    foreach ($line in Get-Content $file.FullName) {
      if ($line -match "^([A-Za-z_][A-Za-z0-9_]*)=(.*)$") {
        $declared[$Matches[1]] = -not [string]::IsNullOrWhiteSpace($Matches[2])
      }
    }
  }
  foreach ($name in $required) {
    if ($declared.ContainsKey($name) -and $declared[$name]) {
      "$name = PRESENTE"
    } else {
      "$name = AUSENTE_OU_VAZIA"
    }
  }
}
Invoke-AuditCommand $B "Arquivos de runbook" {
  Get-ChildItem $AuditConfig.ProjectRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
      -not (Test-IsExcludedPath $_.FullName) -and
      $_.Name -match "RUNBOOK|BACKUP|RESTORE|GO_LIVE|DEPLOY"
    } | ForEach-Object { $_.FullName }
}
Invoke-AuditCommand $B "Workflows n8n" {
  $n8n = Join-Path $AuditConfig.ProjectRoot "n8n"
  if (Test-Path $n8n) {
    Get-ChildItem $n8n -Recurse -File | Select-Object FullName, Length, LastWriteTime
  } else {
    "Pasta n8n ausente."
  }
}
Invoke-AuditCommand $B "Pendências de integração em código real" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx", ".js", ".jsx")
  $matches = $files | Select-String -Pattern "Google Drive|Google Calendar|n8n|WAHA|OCR|NOT_IMPLEMENTED|TODO" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}

Save-AuditReport $B "04_OPERATIONAL_PREFLIGHT_AUDIT.txt"
