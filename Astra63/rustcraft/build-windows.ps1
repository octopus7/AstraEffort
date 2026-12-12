[CmdletBinding()]
param(
    [switch]$BinaryOnly,
    [switch]$Offline
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$target = 'x86_64-pc-windows-msvc'
$oldFlags = $env:CARGO_ENCODED_RUSTFLAGS
Push-Location -LiteralPath $PSScriptRoot
try {
    # Include the C runtime so players need no separate VC runtime download.
    $env:CARGO_ENCODED_RUSTFLAGS = '-Ctarget-feature=+crt-static'
    $build = @('build', '--release', '--locked', '--target', $target, '--features', 'desktop', '--jobs', '4')
    if ($Offline) { $build += '--offline' }
    & cargo @build
    if ($LASTEXITCODE -ne 0) { throw "Cargo failed with exit code $LASTEXITCODE" }
    $outputRoot = if ($env:CARGO_TARGET_DIR) { $env:CARGO_TARGET_DIR } else { 'target' }
    $binary = Join-Path $outputRoot "$target\release\rustcraft.exe"
    $bytes = [IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $binary).Path)
    $pe = [BitConverter]::ToInt32($bytes, 0x3c)
    if ([BitConverter]::ToUInt32($bytes,$pe) -ne 0x4550 -or
        [BitConverter]::ToUInt16($bytes,$pe+4) -ne 0x8664 -or
        [BitConverter]::ToUInt16($bytes,$pe+92) -ne 2) {
        throw 'Expected a Windows x64 GUI executable'
    }
    $dist = Join-Path $PSScriptRoot 'dist'
    New-Item -ItemType Directory -Path $dist -Force | Out-Null
    $exe = Join-Path $dist 'rustcraft.exe'
    Copy-Item -LiteralPath $binary -Destination $exe -Force
    Get-FileHash -LiteralPath $exe -Algorithm SHA256 | Format-List
    if (-not $BinaryOnly) {
        $notice = Join-Path $dist 'THIRD-PARTY.txt'
        $help = Join-Path $dist 'PLAY.md'
        $archive = Join-Path $dist 'rustcraft-windows-x64.zip'
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'PLAY.md') -Destination $help -Force
        & (Join-Path $PSScriptRoot 'tools\third-party.ps1') -OutputPath $notice
        Compress-Archive -LiteralPath $exe,$help,$notice -DestinationPath $archive -CompressionLevel Optimal -Force
        Get-FileHash -LiteralPath $archive -Algorithm SHA256 | Format-List
    }
} finally {
    $env:CARGO_ENCODED_RUSTFLAGS = $oldFlags
    Pop-Location
}
