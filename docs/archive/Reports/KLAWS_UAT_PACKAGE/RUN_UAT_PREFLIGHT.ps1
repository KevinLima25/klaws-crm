param(
  [string]$ProjectRoot = "C:\KLAWS",
  [string]$CrmBaseUrl = "http://localhost:3001",
  [string]$OutputFile = "C:\KLAWS\audit-results\UAT_PREFLIGHT_REPORT.txt"
)

$ErrorActionPreference = "Continue"

$configPath = Join-Path $PSScriptRoot "UAT_CONFIG.ps1"
if (Test-Path $configPath) {
  . $configPath
  if ($UatConfig.CrmBaseUrl) {
    $CrmBaseUrl = $UatConfig.CrmBaseUrl
  }
}

$lines = [System.Collections.Generic.List[string]]::new()

function Add-Line([string]$text = "") {
  $lines.Add($text)
  Write-Host $text
}

function Check-Url([string]$url) {
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 15
    Add-Line "$url => HTTP $($r.StatusCode) $($r.Content)"
  } catch {
    Add-Line "$url => FALHA: $($_.Exception.Message)"
  }
}

function Read-EnvPresence([string]$crmPath) {
  $declared = @{}
  $envFiles = Get-ChildItem $crmPath -Force -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match "^\.env($|\.)" }

  foreach ($file in $envFiles) {
    foreach ($line in Get-Content $file.FullName) {
      if ($line -match "^([A-Za-z_][A-Za-z0-9_]*)=(.*)$") {
        $declared[$Matches[1]] = -not [string]::IsNullOrWhiteSpace($Matches[2])
      }
    }
  }
  return $declared
}

New-Item -ItemType Directory -Force -Path (Split-Path $OutputFile) | Out-Null

$crmPath = Join-Path $ProjectRoot "crm"

Add-Line "KLAWS CRM — UAT PREFLIGHT CORRIGIDO"
Add-Line "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"
Add-Line "CRM Base URL: $CrmBaseUrl"
Add-Line ""

if (-not (Test-Path $crmPath)) {
  Add-Line "BLOQUEADOR: pasta crm ausente."
} else {
  Add-Line "CRM: PRESENTE"
}

Add-Line ""
Add-Line "Endpoints do CRM:"
Check-Url "$CrmBaseUrl/api/v1/health"
Check-Url "$CrmBaseUrl/api/v1/readiness"
Check-Url "$CrmBaseUrl/api/v1/version"

Add-Line ""
Add-Line "Docker:"
try {
  $compose = Join-Path $ProjectRoot "docker-compose.yml"
  if (Test-Path $compose) {
    docker compose -f $compose ps 2>&1 | ForEach-Object { Add-Line $_ }
  } else {
    Add-Line "docker-compose.yml não encontrado na raiz."
  }
} catch {
  Add-Line "Falha ao consultar Docker: $($_.Exception.Message)"
}

Add-Line ""
Add-Line "Variáveis do CRM — somente presença:"
$declared = Read-EnvPresence $crmPath

$required = @(
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY"
)

foreach ($name in $required) {
  if ($declared.ContainsKey($name) -and $declared[$name]) {
    Add-Line "$name = PRESENTE"
  } else {
    Add-Line "$name = AUSENTE_OU_VAZIA"
  }
}

Add-Line ""
Add-Line "Integrações gerenciadas pelo n8n:"
Add-Line "Google Calendar = VALIDAR NO N8N"
Add-Line "Google Drive = VALIDAR NO N8N"
Add-Line "Supabase service role = VALIDAR NO N8N"
Add-Line "Gemini = VALIDAR NO N8N"

Add-Line ""
Add-Line "Variáveis opcionais no CRM:"
$optional = @(
  "GOOGLE_DRIVE_FOLDER_ID",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "N8N_WEBHOOK_URL",
  "WAHA_BASE_URL"
)

foreach ($name in $optional) {
  if ($declared.ContainsKey($name) -and $declared[$name]) {
    Add-Line "$name = PRESENTE_NO_CRM"
  } else {
    Add-Line "$name = NÃO_CONFIGURADA_NO_CRM — pode estar gerenciada pelo n8n"
  }
}

Add-Line ""
Add-Line "Observação:"
Add-Line "A ausência de credenciais Google no .env do CRM não é bloqueador quando a integração é executada pelo n8n."
Add-Line "A validação funcional deve ocorrer executando os workflows correspondentes no n8n."

$lines | Set-Content -Path $OutputFile -Encoding UTF8
Write-Host ""
Write-Host "Relatório salvo em: $OutputFile"
