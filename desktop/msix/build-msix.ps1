<#
.SYNOPSIS
  Builds the Microsoft Store package (MSIX) for the Driftdeck desktop app.

.DESCRIPTION
  Run on Windows from any folder:
    powershell -ExecutionPolicy Bypass -File desktop\msix\build-msix.ps1          # Store upload
    powershell -ExecutionPolicy Bypass -File desktop\msix\build-msix.ps1 -Local   # try it on this PC

  Needs Python 3.9+, the .NET SDK, the .NET Framework 4.8 developer pack and the
  Windows SDK (for makeappx.exe and makepri.exe).

  Store mode reads desktop\msix\identity.json, which must hold the values from
  Partner Center > Product identity. The .msix it writes is unsigned on purpose:
  the Microsoft Store signs it after certification.

  -Local uses throwaway identity values and leaves an unpacked folder that you
  can register with Developer Mode turned on:
    Add-AppxPackage -Register dist\msix\layout\AppxManifest.xml
  Remove it afterwards from Settings > Apps, or with Remove-AppxPackage.
#>
param(
  [switch]$Local,
  [string]$Identity = (Join-Path $PSScriptRoot 'identity.json')
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$dist = Join-Path $root 'dist\msix'
$layout = Join-Path $dist 'layout'

function Find-Tool($name) {
  $kits = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
  $found = Get-ChildItem $kits -Recurse -Filter $name -ErrorAction SilentlyContinue |
    Where-Object { $_.Directory.Name -eq 'x64' -and $_.Directory.Parent.Name -match '^\d+\.\d+\.\d+\.\d+$' } |
    Sort-Object { [version]$_.Directory.Parent.Name } -Descending |
    Select-Object -First 1
  if (-not $found) { throw "$name not found. Install the Windows SDK (winget install Microsoft.WindowsSDK.10.0.26100)." }
  $found.FullName
}
function Invoke-Checked($exe) {
  & $exe @args
  if ($LASTEXITCODE -ne 0) { throw "$exe failed with exit code $LASTEXITCODE" }
}

# 1. The offline page must match source.
$python = @('py', 'python', 'python3') | Where-Object { Get-Command $_ -ErrorAction SilentlyContinue } | Select-Object -First 1
if (-not $python) { throw 'Install Python 3.9 or later.' }
Push-Location $root
try { Invoke-Checked $python build.py --check } finally { Pop-Location }

# 2. Identity values.
if ($Local) {
  $id = [pscustomobject]@{ IdentityName = 'Driftdeck.LocalTest'; Publisher = 'CN=Driftdeck Local Test'; PublisherDisplayName = 'Driftdeck local test'; DisplayName = 'Driftdeck (local test)' }
} else {
  $id = Get-Content $Identity -Raw | ConvertFrom-Json
  foreach ($key in 'IdentityName', 'Publisher', 'PublisherDisplayName', 'DisplayName') {
    if (-not $id.$key -or $id.$key -match '^PASTE') { throw "Fill $key in $Identity from Partner Center > Product identity, or use -Local." }
  }
  if ($id.Publisher -notmatch '^CN=') { throw 'Publisher must start with CN= exactly as Partner Center shows it.' }
}

# 3. Version comes from the desktop host. The Store requires the last part to be 0.
$cs = Get-Content (Join-Path $root 'desktop\Driftdeck.cs') -Raw
if ($cs -notmatch 'AssemblyVersion\("(\d+\.\d+\.\d+)\.(\d+)"\)') { throw 'AssemblyVersion not found in Driftdeck.cs' }
$version = "$($Matches[1]).0"

# 4. Build the app into a clean layout folder.
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory -Path $layout | Out-Null
Invoke-Checked dotnet build (Join-Path $root 'desktop\Driftdeck.csproj') --configuration Release --output (Join-Path $dist 'bin')
Get-ChildItem (Join-Path $dist 'bin') -File | Where-Object { $_.Extension -ne '.pdb' } | Copy-Item -Destination $layout
foreach ($need in 'Driftdeck.exe', 'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll') {
  if (-not (Test-Path (Join-Path $layout $need))) { throw "Build output is missing $need" }
}
Copy-Item (Join-Path $root 'LICENSE') (Join-Path $layout 'LICENSE.txt')
Get-ChildItem (Join-Path $root 'notices') -Filter *.txt | Copy-Item -Destination $layout
Copy-Item (Join-Path $PSScriptRoot 'Assets') (Join-Path $layout 'Assets') -Recurse

# 5. Fill the manifest.
$manifest = Get-Content (Join-Path $PSScriptRoot 'AppxManifest.xml') -Raw
$escape = { param($v) [System.Security.SecurityElement]::Escape([string]$v) }
$manifest = $manifest.Replace('$IdentityName$', (& $escape $id.IdentityName))
$manifest = $manifest.Replace('$PublisherDisplayName$', (& $escape $id.PublisherDisplayName))
$manifest = $manifest.Replace('$Publisher$', (& $escape $id.Publisher))
$manifest = $manifest.Replace('$DisplayName$', (& $escape $id.DisplayName))
$manifest = $manifest.Replace('$Version$', $version)
if ($manifest -match '\$[A-Za-z]+\$') { throw "Unfilled manifest value $($Matches[0])" }
[xml]$manifest | Out-Null
[System.IO.File]::WriteAllText((Join-Path $layout 'AppxManifest.xml'), $manifest, (New-Object System.Text.UTF8Encoding $false))

# 6. Resource index, so Windows picks the right icon size for each scale and theme.
$makepri = Find-Tool 'makepri.exe'
$config = Join-Path $dist 'priconfig.xml'
Invoke-Checked $makepri createconfig /cf $config /dq en-US /pv 10.0.0 /o
Invoke-Checked $makepri new /pr $layout /cf $config /mn (Join-Path $layout 'AppxManifest.xml') /of (Join-Path $layout 'resources.pri') /o

if ($Local) {
  Write-Host "`nLocal test layout ready: $layout"
  Write-Host 'Turn on Developer Mode, then run:'
  Write-Host "  Add-AppxPackage -Register `"$layout\AppxManifest.xml`""
  return
}

# 7. Pack. Partner Center accepts this unsigned file and signs it for the Store.
$makeappx = Find-Tool 'makeappx.exe'
$package = Join-Path $dist "Driftdeck_$($version)_x64.msix"
Invoke-Checked $makeappx pack /d $layout /p $package /o
Write-Host "`nUpload this file in Partner Center > Packages: $package"
