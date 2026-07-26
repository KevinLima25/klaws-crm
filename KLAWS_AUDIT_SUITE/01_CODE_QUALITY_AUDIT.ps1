. "$PSScriptRoot\COMMON.ps1"
$B = New-AuditBuffer

Add-AuditSection $B "AUDITORIA 1 — QUALIDADE DO CÓDIGO"
Add-AuditLine $B "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"

Set-Location $AuditConfig.CrmRoot

Invoke-AuditCommand $B "Git status" { git status --short }
Invoke-AuditCommand $B "Arquivos TypeScript/TSX do CRM" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx")
  "Total: $($files.Count)"
}
Invoke-AuditCommand $B "TODO / FIXME / NOT_IMPLEMENTED / 501 reais" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx", ".js", ".jsx", ".sql")
  $matches = $files | Select-String -Pattern "TODO|FIXME|NOT_IMPLEMENTED|status\s*:\s*501" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "console.log / console.error em código de aplicação" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx", ".js", ".jsx")
  $matches = $files | Select-String -Pattern "console\.(log|debug|warn|error)" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "any explícito" {
  $files = Get-ProjectSourceFiles @(".ts", ".tsx")
  $matches = $files | Select-String -Pattern ":\s*any\b|<any>|as\s+any\b"
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "Scripts package.json" {
  $pkg = Get-Content package.json -Raw | ConvertFrom-Json
  $pkg.scripts | Format-List
}
Invoke-AuditCommand $B "Testes reais do projeto" {
  $tests = Get-ChildItem -Path $AuditConfig.CrmRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
      -not (Test-IsExcludedPath $_.FullName) -and
      $_.Name -match "\.(test|spec|vitest)\.(ts|tsx|js|jsx)$"
    }
  "Total: $($tests.Count)"
  $tests.FullName
}
Invoke-AuditCommand $B "npm test" {
  $pkg = Get-Content package.json -Raw | ConvertFrom-Json
  if ($pkg.scripts.test) { npm test -- --run } else { "SCRIPT_TEST_AUSENTE" }
}
Invoke-AuditCommand $B "npm run lint" {
  $pkg = Get-Content package.json -Raw | ConvertFrom-Json
  if ($pkg.scripts.lint) { npm run lint } else { "SCRIPT_LINT_AUSENTE" }
}
Invoke-AuditCommand $B "npm run typecheck" {
  $pkg = Get-Content package.json -Raw | ConvertFrom-Json
  if ($pkg.scripts.typecheck) { npm run typecheck } else { "SCRIPT_TYPECHECK_AUSENTE" }
}
Invoke-AuditCommand $B "npm run build" {
  $pkg = Get-Content package.json -Raw | ConvertFrom-Json
  if ($pkg.scripts.build) { npm run build } else { "SCRIPT_BUILD_AUSENTE" }
}

Save-AuditReport $B "01_CODE_QUALITY_AUDIT.txt"
