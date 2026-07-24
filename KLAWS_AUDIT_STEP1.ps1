param(
  [string]$ProjectRoot = "C:\KLAWS",
  [string]$OutputFile = "C:\KLAWS\KLAWS_AUDIT_REPORT.txt"
)

$ErrorActionPreference = "Continue"
$lines = @()

function Add-Line($text = "") {
  $script:lines += [string]$text
  Write-Host $text
}

function Section($title) {
  Add-Line ""
  Add-Line ("=" * 72)
  Add-Line $title
  Add-Line ("=" * 72)
}

function Capture($title, [scriptblock]$cmd) {
  Add-Line ""
  Add-Line ">>> $title"
  try {
    $result = & $cmd 2>&1 | Out-String
    Add-Line $result.TrimEnd()
  } catch {
    Add-Line "ERRO: $($_.Exception.Message)"
  }
}

if (-not (Test-Path $ProjectRoot)) {
  Write-Error "Diretório não encontrado: $ProjectRoot"
  exit 1
}

Set-Location $ProjectRoot

Section "KLAWS CRM — AUDITORIA TÉCNICA"
Add-Line "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"
Add-Line "Projeto: $ProjectRoot"

Section "1. GIT"
Capture "Branch" { git branch --show-current }
Capture "Commit atual" { git rev-parse HEAD }
Capture "Status" { git status --short }
Capture "Últimos 40 commits" { git log -40 --date=iso --pretty=format:"%h | %ad | %an | %s" }
Capture "Remotes" { git remote -v }

Section "2. INVENTÁRIO"
Capture "Rotas Next.js" {
  $items = Get-ChildItem -Recurse -File -Filter route.ts -ErrorAction SilentlyContinue
  "Total: $($items.Count)"
  $items.FullName | ForEach-Object { $_.Replace($ProjectRoot, ".") }
}
Capture "Páginas Next.js" {
  $items = Get-ChildItem -Recurse -File -Filter page.tsx -ErrorAction SilentlyContinue
  "Total: $($items.Count)"
  $items.FullName | ForEach-Object { $_.Replace($ProjectRoot, ".") }
}
Capture "Migrations" {
  $items = Get-ChildItem -Recurse -File -Include *.sql -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match "migrations" }
  "Total: $($items.Count)"
  $items.FullName | Sort-Object | ForEach-Object { $_.Replace($ProjectRoot, ".") }
}
Capture "Arquivos de teste" {
  $items = Get-ChildItem -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match "\.(test|spec)\.(ts|tsx|js|jsx)$" }
  "Total: $($items.Count)"
  $items.FullName | Sort-Object | ForEach-Object { $_.Replace($ProjectRoot, ".") }
}

Section "3. PENDÊNCIAS E STUBS"
Capture "TODO / FIXME / NOT_IMPLEMENTED / 501" {
  $files = Get-ChildItem -Recurse -File -Include *.ts,*.tsx,*.js,*.jsx,*.sql -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch "\\node_modules\\|\\.next\\|\\dist\\" }
  $matches = $files | Select-String -Pattern "TODO|FIXME|NOT_IMPLEMENTED|status\s*:\s*501" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path,LineNumber,Line | Format-Table -Wrap -AutoSize
}
Capture "Service role no código" {
  $files = Get-ChildItem -Recurse -File -Include *.ts,*.tsx,*.js,*.jsx -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch "\\node_modules\\|\\.next\\|\\dist\\" }
  $matches = $files | Select-String -Pattern "SUPABASE_SERVICE_ROLE|service_role" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path,LineNumber,Line | Format-Table -Wrap -AutoSize
}

Section "4. FRONTEND"
$crm = Join-Path $ProjectRoot "crm"
if (Test-Path $crm) {
  Set-Location $crm
  Capture "Node / npm" { node --version; npm --version }
  Capture "Scripts npm" {
    $pkg = Get-Content package.json -Raw | ConvertFrom-Json
    $pkg.scripts | Format-List
  }
  Capture "Testes" {
    $pkg = Get-Content package.json -Raw | ConvertFrom-Json
    if ($pkg.scripts.test) { npm test -- --run } else { "Script test não existe." }
  }
  Capture "Lint" {
    $pkg = Get-Content package.json -Raw | ConvertFrom-Json
    if ($pkg.scripts.lint) { npm run lint } else { "Script lint não existe." }
  }
  Capture "Typecheck" {
    $pkg = Get-Content package.json -Raw | ConvertFrom-Json
    if ($pkg.scripts.typecheck) { npm run typecheck } else { "Script typecheck não existe." }
  }
  Capture "Build" {
    $pkg = Get-Content package.json -Raw | ConvertFrom-Json
    if ($pkg.scripts.build) { npm run build } else { "Script build não existe." }
  }
  Set-Location $ProjectRoot
} else {
  Add-Line "Pasta crm não encontrada."
}

Section "5. DOCKER"
Capture "Versões" { docker --version; docker compose version }
Capture "Configuração" {
  if (Test-Path "docker-compose.yml") { docker compose config } else { "docker-compose.yml não encontrado." }
}
Capture "Containers" { docker compose ps }

Section "6. VARIÁVEIS — APENAS NOMES"
Capture ".env.example" {
  Get-ChildItem -Recurse -File -Filter ".env.example" -ErrorAction SilentlyContinue |
    ForEach-Object {
      "ARQUIVO: $($_.FullName.Replace($ProjectRoot,'.'))"
      Get-Content $_.FullName |
        Where-Object { $_ -match "^[A-Za-z_][A-Za-z0-9_]*=" } |
        ForEach-Object { ($_ -split "=",2)[0] }
    }
}

Section "7. OBSERVAÇÃO"
Add-Line "O relatório confirma evidências locais de código, Git, testes, build e serviços."
Add-Line "Ele ainda não valida integrações externas reais nem fluxos operacionais ponta a ponta."

$lines | Set-Content -Path $OutputFile -Encoding UTF8
Write-Host ""
Write-Host "Relatório salvo em: $OutputFile"
