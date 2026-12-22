#Requires -RunAsAdministrator
# ==============================================================================
# Hugo Luna (daca.me) — Automated Windows DISM, SFC & CHKDSK Maintenance Utility
# Release Asset: https://github.com/Shinydude100/Shinydude100.github.io/releases/tag/v1.0.0
# ==============================================================================
param(
  [string]$LogFile = "$PSScriptRoot\Logs\Maintenance_$(Get-Date -Format 'yyyyMMdd_HHmmss').log"
)

$logDir = Split-Path -Parent $LogFile
if ($logDir -and -not (Test-Path $logDir)) {
  New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

function Run-Stage {
  param(
    [int]   $Number,
    [int]   $Total,
    [string]$Label,
    [scriptblock]$Action
  )

  $pct = [math]::Floor((($Number - 1) / $Total) * 100)
  Write-Progress -Activity "System Maintenance" `
                 -Status "Stage ${Number} of ${Total}: ${Label}" `
                 -PercentComplete $pct

  & $Action

  $pct = [math]::Floor(($Number / $Total) * 100)
  Write-Progress -Activity "System Maintenance" `
                 -Status "Stage ${Number} of ${Total}: ${Label} (Done)" `
                 -PercentComplete $pct
}

$totalStages = 3

# Stage 1: DISM Component Store Repair (run before SFC so SFC repairs from a healthy image)
Run-Stage -Number 1 -Total $totalStages -Label "Repairing Windows image (DISM)" -Action {
  DISM /Online /Cleanup-Image /RestoreHealth >> $LogFile 2>&1
}

# Stage 2: System File Checker
Run-Stage -Number 2 -Total $totalStages -Label "Scanning system files (SFC)" -Action {
  sfc /scannow >> $LogFile 2>&1
}

# Stage 3: Disk Check
Run-Stage -Number 3 -Total $totalStages -Label "Checking disk for errors (CHKDSK)" -Action {
  "Y" | chkdsk C: /f /r >> $LogFile 2>&1
}

Write-Progress -Activity "System Maintenance" -Completed
Write-Host "`nMaintenance complete!" -ForegroundColor Green
Read-Host "Press Enter to exit"
