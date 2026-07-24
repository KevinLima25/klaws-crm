. "$PSScriptRoot\AUDIT_CONFIG.ps1"

New-Item -ItemType Directory -Force -Path $AuditConfig.ResultsRoot | Out-Null

function New-AuditBuffer {
  return [System.Collections.Generic.List[string]]::new()
}

function Add-AuditLine {
  param(
    [System.Collections.Generic.List[string]]$Buffer,
    [string]$Text = ""
  )
  $Buffer.Add($Text)
  Write-Host $Text
}

function Add-AuditSection {
  param(
    [System.Collections.Generic.List[string]]$Buffer,
    [string]$Title
  )
  Add-AuditLine $Buffer ""
  Add-AuditLine $Buffer ("=" * 80)
  Add-AuditLine $Buffer $Title
  Add-AuditLine $Buffer ("=" * 80)
}

function Invoke-AuditCommand {
  param(
    [System.Collections.Generic.List[string]]$Buffer,
    [string]$Label,
    [scriptblock]$Command
  )
  Add-AuditLine $Buffer ""
  Add-AuditLine $Buffer ">>> $Label"
  try {
    $out = & $Command 2>&1 | Out-String
    if ([string]::IsNullOrWhiteSpace($out)) {
      Add-AuditLine $Buffer "(sem saída)"
    } else {
      Add-AuditLine $Buffer $out.TrimEnd()
    }
  } catch {
    Add-AuditLine $Buffer "ERRO: $($_.Exception.Message)"
  }
}

function Test-IsExcludedPath {
  param([string]$Path)
  foreach ($name in $AuditConfig.ExcludedDirectories) {
    if ($Path -match [regex]::Escape("\$name\")) {
      return $true
    }
  }
  return $false
}

function Get-ProjectSourceFiles {
  param([string[]]$Extensions)
  Get-ChildItem -Path $AuditConfig.CrmRoot -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object {
      -not (Test-IsExcludedPath $_.FullName) -and
      $Extensions -contains $_.Extension.ToLowerInvariant()
    }
}

function Save-AuditReport {
  param(
    [System.Collections.Generic.List[string]]$Buffer,
    [string]$FileName
  )
  $path = Join-Path $AuditConfig.ResultsRoot $FileName
  $Buffer | Set-Content -Path $path -Encoding UTF8
  Write-Host ""
  Write-Host "Relatório salvo em: $path"
}
