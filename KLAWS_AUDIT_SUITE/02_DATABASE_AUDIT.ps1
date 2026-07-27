. "$PSScriptRoot\COMMON.ps1"
$B = New-AuditBuffer

Add-AuditSection $B "AUDITORIA 2 — BANCO DE DADOS E MIGRATIONS"
Add-AuditLine $B "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"

$migrationsPath = Join-Path $AuditConfig.CrmRoot "supabase\migrations"

Invoke-AuditCommand $B "Lista ordenada de migrations" {
  $items = Get-ChildItem $migrationsPath -File -Filter "*.sql" | Sort-Object Name
  "Total: $($items.Count)"
  $items.Name
}
Invoke-AuditCommand $B "Números duplicados ou lacunas" {
  $items = Get-ChildItem $migrationsPath -File -Filter "*.sql" | Sort-Object Name
  $numbers = $items | ForEach-Object {
    if ($_.BaseName -match "^(\d+)") { [int]$Matches[1] }
  }
  "Sequência: $($numbers -join ', ')"
  $duplicates = $numbers | Group-Object | Where-Object Count -gt 1
  if ($duplicates) { "DUPLICADOS:"; $duplicates } else { "Sem números duplicados." }
}
Invoke-AuditCommand $B "Tabelas criadas" {
  $files = Get-ChildItem $migrationsPath -File -Filter "*.sql"
  $matches = $files | Select-String -Pattern "create\s+table\s+(if\s+not\s+exists\s+)?([a-zA-Z0-9_.]+)" -AllMatches
  $matches | ForEach-Object {
    foreach ($m in $_.Matches) { $m.Groups[2].Value }
  } | Sort-Object -Unique
}
Invoke-AuditCommand $B "Tabelas com RLS habilitada" {
  $files = Get-ChildItem $migrationsPath -File -Filter "*.sql"
  $matches = $files | Select-String -Pattern "alter\s+table\s+([a-zA-Z0-9_.]+)\s+enable\s+row\s+level\s+security" -AllMatches
  $matches | ForEach-Object {
    foreach ($m in $_.Matches) { $m.Groups[1].Value }
  } | Sort-Object -Unique
}
Invoke-AuditCommand $B "Policies criadas" {
  $files = Get-ChildItem $migrationsPath -File -Filter "*.sql"
  $matches = $files | Select-String -Pattern "create\s+policy" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "Uso de SECURITY DEFINER" {
  $files = Get-ChildItem $migrationsPath -File -Filter "*.sql"
  $matches = $files | Select-String -Pattern "security\s+definer" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "Triggers e funções" {
  $files = Get-ChildItem $migrationsPath -File -Filter "*.sql"
  $matches = $files | Select-String -Pattern "create\s+(or\s+replace\s+)?function|create\s+trigger" -CaseSensitive:$false
  "Total: $($matches.Count)"
  $matches | Select-Object Path, LineNumber, Line | Format-Table -Wrap -AutoSize
}
Invoke-AuditCommand $B "Possíveis FKs ausentes em colunas *_id" {
  $files = Get-ChildItem $migrationsPath -File -Filter "*.sql"
  $text = ($files | Get-Content) -join "`n"
  $idColumns = [regex]::Matches($text, "(?im)^\s*([a-zA-Z0-9_]+_id)\s+uuid\b") |
    ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
  "Colunas *_id encontradas:"
  $idColumns
  "Revisão manual obrigatória: confirmar quais devem possuir FK."
}
Invoke-AuditCommand $B "Supabase CLI disponível" { supabase --version }
Invoke-AuditCommand $B "Status local Supabase" { supabase status }

Save-AuditReport $B "02_DATABASE_AUDIT.txt"
