# Installs Hide and Hunt on Windows, for you only. No administrator needed.
#   irm https://raw.githubusercontent.com/eringeisen/hide-hunt/main/install.ps1 | iex
# Run it again at any time to get the newest version.
& {
  $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $file = 'hide-and-hunt-windows.zip'
  $from = 'https://github.com/eringeisen/hide-hunt/releases/latest/download'
  $dest = Join-Path $env:LOCALAPPDATA 'Programs\Hide and Hunt'
  if (Get-Process -Name 'Hide and Hunt' -ErrorAction SilentlyContinue) { Write-Host 'Hide and Hunt is open. Close it, then run this again.'; return }
  $work = Join-Path ([IO.Path]::GetTempPath()) ('hide-and-hunt-' + [guid]::NewGuid())
  New-Item -ItemType Directory -Path $work | Out-Null
  try {
    Write-Host 'Downloading Hide and Hunt. This can take a few minutes...'
    try { Invoke-WebRequest -UseBasicParsing "$from/$file" -OutFile "$work\$file" } catch {
      if ($_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 404) { throw "This version isn't ready to download yet. If it was just released, wait about 10 minutes and try again." }
      throw
    }
    Invoke-WebRequest -UseBasicParsing "$from/$file.sha256" -OutFile "$work\$file.sha256"
    $want = ((Get-Content "$work\$file.sha256" -Raw).Trim() -split '\s+')[0]
    if ((Get-FileHash "$work\$file" -Algorithm SHA256).Hash -ne $want) { throw 'The download arrived damaged, so nothing was installed. Please try again.' }
    Write-Host 'Installing...'
    Expand-Archive "$work\$file" -DestinationPath "$work\app"
    if (-not (Test-Path "$work\app\Hide and Hunt.exe")) { throw 'The download did not contain the game. Nothing was installed.' }
    New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
    if (Test-Path $dest) { Move-Item $dest "$work\old" }
    try { Move-Item "$work\app" $dest } catch { if (Test-Path "$work\old") { Move-Item "$work\old" $dest }; throw }
    $link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Programs')) 'Hide and Hunt.lnk'))
    $link.TargetPath = "$dest\Hide and Hunt.exe"; $link.WorkingDirectory = $dest; $link.Save()
    Write-Host 'Done. Hide and Hunt is in your Start menu.'
    if (-not $env:HH_NO_OPEN) { Start-Process "$dest\Hide and Hunt.exe" }
  } finally { Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue }
}
