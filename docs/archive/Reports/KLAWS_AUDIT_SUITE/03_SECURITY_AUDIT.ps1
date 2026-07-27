. "$PSScriptRoot\COMMON.ps1"
$B = New-AuditBuffer

Add-AuditSection $B "AUDITORIA 3 — SEGURANÇA"
Add-AuditLine $B "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"

Invoke-AuditCommand $B "Arquivos .env presentes — somente caminhos" {
  Get-ChildItem $AuditConfig.ProjectRoot -Recurse -Force -File -ErrorAction SilentlyContinue |
    Where-Object {
      -not (Test-IsExcludedPath $_.FullName) -and
      $_.Name -match "^\.env($|\.)"
    } | ForEach-Object { $_.FullName }
}
Invoke-AuditCommand $B "Nomes de variáveis declaradas" {
  Get-ChildItem $AuditConfig.ProjectRoot -Recurse -Force -File -Filter ".env.example" -ErrorAction SilentlyContinue |
    Where-Object { -not (Test-IsExcludedPath $_.FullName) } |
    ForEach-Object {
      "ARQUIVO: $($_.FullName)"
      Get-Content $_.FullName |
        Where-Object { $_ -match "^[A-Za-z_][A-Za-z0-9_]*=" } |
        ForEach-Object { ($_ -split "=", 2)[0] }
    }
}
Invoke-AuditCommand $B "Possíveis segredos hardcoded" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx", ".js", ".jsx", ".json", ".yml", ".yaml")
  $pattern = "sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|SUPABASE_SERVICE_ROLE\s*=\s*['""][^'""]+"
  $matches = $files | Select-String -Pattern $pattern -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "Uso de service role" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx", ".js", ".jsx")
  $matches = $files | Select-String -Pattern "SUPABASE_SERVICE_ROLE|service_role" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "Rotas administrativas e internas" {
  Get-ChildItem (Join-Path $AuditConfig.CrmRoot "src\app\api") -Recurse -File -Filter "route.ts" |
    Where-Object { $_.FullName -match "\\admin\\|\\internal\\|\\dev\\" } |
    ForEach-Object { $_.FullName }
}
Invoke-AuditCommand $B "Rota de aplicação de migration em dev" {
  $path = Join-Path $AuditConfig.CrmRoot "src\app\api\dev\apply-migration\route.ts"
  if (Test-Path $path) { Get-Content $path -Raw } else { "Não encontrada." }
}
Invoke-AuditCommand $B "Headers/CSP/middleware" {
  $candidates = @(
    (Join-Path $AuditConfig.CrmRoot "src\middleware.ts"),
    (Join-Path $AuditConfig.CrmRoot "middleware.ts"),
    (Join-Path $AuditConfig.CrmRoot "next.config.ts"),
    (Join-Path $AuditConfig.CrmRoot "next.config.js")
  )
  foreach ($p in $candidates) {
    if (Test-Path $p) {
      "ARQUIVO: $p"
      Get-Content $p -Raw
    }
  }
}
Invoke-AuditCommand $B "URLs localhost/ngrok hardcoded" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx", ".js", ".jsx", ".json", ".yml", ".yaml")
  $matches = $files | Select-String -Pattern "localhost:|127\.0\.0\.1|ngrok-free\.app|ngrok\.io" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "npm audit" {
  Set-Location $AuditConfig.CrmRoot
  npm audit --audit-level=high
}
Invoke-AuditCommand $B "Dependências desatualizadas" {
  Set-Location $AuditConfig.CrmRoot
  npm outdated
}

Save-AuditReport $B "03_SECURITY_AUDIT.txt"
