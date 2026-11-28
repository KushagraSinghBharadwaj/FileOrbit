<#
 Makes the FileOrbit window transparent + borderless by editing src-tauri\tauri.conf.json ONLY.
 Default is a DRY RUN (prints what would change). Use -Apply to write (a backup is made first).
 If tauri.conf.json declares no windows, the overlay window is created in Rust: nothing is changed
 and the required builder calls are printed instead.

   .\tools\Patch-TauriWindow.ps1 -ProjectRoot "C:\Users\91930\Desktop\FileOrbit-Tauri2"
   .\tools\Patch-TauriWindow.ps1 -ProjectRoot "..." -Apply
   .\tools\Patch-TauriWindow.ps1 -ProjectRoot "..." -Apply -Label overlay   # only that window
#>
param(
  [string]$ProjectRoot = (Get-Location).Path,
  [string]$Label = "",
  [switch]$Apply
)

$ErrorActionPreference = "Stop"
$conf = Join-Path $ProjectRoot "src-tauri\tauri.conf.json"
if (-not (Test-Path $conf)) { throw "Not found: $conf" }

$json = Get-Content $conf -Raw | ConvertFrom-Json
$windows = @()
if ($json.app -and $json.app.windows) { $windows = @($json.app.windows) }

if ($windows.Count -eq 0) {
  Write-Warning "No windows declared in tauri.conf.json. The overlay window is probably built in Rust."
  Write-Host "No change made. In the Rust WebviewWindowBuilder for the overlay add:" -ForegroundColor Yellow
  Write-Host "    .transparent(true).decorations(false).shadow(false)"
  exit 0
}

$wanted = [ordered]@{ transparent = $true; decorations = $false; shadow = $false }

foreach ($w in $windows) {
  $name = if ($w.label) { $w.label } else { "(unnamed)" }
  if ($Label -and $w.label -ne $Label) { continue }
  foreach ($key in $wanted.Keys) {
    $current = $w.PSObject.Properties[$key]
    if ($null -eq $current -or $current.Value -ne $wanted[$key]) {
      Write-Host ("window {0}: {1} -> {2}" -f $name, $key, $wanted[$key].ToString().ToLower())
      if ($Apply) { Add-Member -InputObject $w -NotePropertyName $key -NotePropertyValue $wanted[$key] -Force }
    }
  }
}

if (-not $Apply) { Write-Host "Dry run only. Re-run with -Apply to write the file." -ForegroundColor Cyan; exit 0 }

$backup = "$conf.bak-$(Get-Date -Format yyyyMMdd-HHmmss)"
Copy-Item $conf $backup
$text = ConvertTo-Json -InputObject $json -Depth 32
[System.IO.File]::WriteAllText($conf, $text, (New-Object System.Text.UTF8Encoding($false)))
Write-Host "Updated tauri.conf.json (backup: $backup). Review it with git diff / a text compare." -ForegroundColor Green
