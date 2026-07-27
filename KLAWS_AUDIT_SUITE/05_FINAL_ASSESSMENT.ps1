. "$PSScriptRoot\COMMON.ps1"
$B = New-AuditBuffer

Add-AuditSection $B "AUDITORIA 5 — AVALIAÇÃO FINAL AUTOMÁTICA"
Add-AuditLine $B "Data: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"

$reports = Get-ChildItem $AuditConfig.ResultsRoot -File -Filter "0*_*.txt" | Sort-Object Name
foreach ($report in $reports) {
  Add-AuditLine $B ""
  Add-AuditLine $B "RELATÓRIO: $($report.Name)"
  $text = Get-Content $report.FullName -Raw

  $signals = [ordered]@{
    "ERRO" = ([regex]::Matches($text, "(?i)\bERRO\b")).Count
    "FALHA" = ([regex]::Matches($text, "(?i)\bFALHA\b")).Count
    "NOT_IMPLEMENTED" = ([regex]::Matches($text, "(?i)NOT_IMPLEMENTED")).Count
    "TODO" = ([regex]::Matches($text, "(?i)\bTODO\b")).Count
    "AUSENTE" = ([regex]::Matches($text, "(?i)AUSENTE")).Count
    "501" = ([regex]::Matches($text, "\b501\b")).Count
  }

  foreach ($entry in $signals.GetEnumerator()) {
    Add-AuditLine $B "$($entry.Key): $($entry.Value)"
  }
}

Add-AuditSection $B "CLASSIFICAÇÃO"
Add-AuditLine $B "A classificação automática é preliminar."
Add-AuditLine $B "GO exige ausência de bloqueadores e validação manual das integrações externas."
Add-AuditLine $B "Se houver migration conflitante, RLS insegura, segredo exposto, build/teste crítico falhando ou integração essencial ausente: NO-GO."
Add-AuditLine $B "Caso contrário: GO PARA HOMOLOGAÇÃO, não GO direto para produção."

Save-AuditReport $B "05_FINAL_ASSESSMENT.txt"
