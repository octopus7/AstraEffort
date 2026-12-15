# Development checks for Stocking Liquid. Run from any current directory.
[CmdletBinding()]
param(
    [string]$Engine = 'C:\Program Files\Epic Games\UE_5.9\Engine',
    [switch]$Build,
    [switch]$Review,
    [switch]$Fluid,
    [switch]$Benchmark,
    [switch]$Stress
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Project = Join-Path $Root 'StockingLiquid.uproject'
$Editor = Join-Path $Engine 'Binaries\Win64\UnrealEditor-Cmd.exe'
$LogDir = Join-Path $Root 'Saved\Logs'
foreach ($Path in $Project, $Editor) {
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { throw "File missing $Path" }
}
$null = New-Item -ItemType Directory -Force -Path $LogDir
if ($Build) {
    $Builder = Join-Path $Engine 'Build\BatchFiles\Build.bat'
    & $Builder StockingLiquidEditor Win64 Development "-Project=$Project" -WaitMutex
    if ($LASTEXITCODE) { throw "Editor build failed ($LASTEXITCODE)" }
}

function Invoke-StockingCheck {
    param([string]$Mode, [string]$Expected, [int]$Width = 1920, [int]$Height = 1080)
    $Log = Join-Path $LogDir "Verify-$Mode.log"
    $Arguments = @(
        $Project, '/Game/Studio', '-game', "-$Mode", '-RenderOffscreen', '-windowed',
        "-ResX=$Width", "-ResY=$Height", '-NoScreenMessages', '-NoVSync', '-NoSound',
        '-unattended', '-nop4', '-NoSplash', '-NoLiveCoding', '-ModelContextProtocolPort=19862',
        '-stdout', '-UTF8Output', '-NoLogTimes', "-abslog=$Log"
    )
    & $Editor @Arguments | Select-String 'LiquidMetrics|Confluence|KnitPerf|KnitReview|KnitStress|Studio verification|Studio check FAIL|Error:|Failed to compile'
    if ($LASTEXITCODE -ne 0) { throw "$Mode failed ($LASTEXITCODE), see $Log" }
    $Output = Get-Content -LiteralPath $Log -Raw
    if ($Output -notmatch $Expected -or $Output -match 'Studio check FAIL|KnitStress FAIL|Ensure condition failed|Failed to compile Material|Fatal error:') {
        throw "Incomplete or failed checks in $Log"
    }
    if ($Mode -eq 'StudioCheck') {
        Write-Output ("Passed {0} checks" -f [regex]::Matches($Output, 'Studio check PASS').Count)
    }
}

Invoke-StockingCheck 'StudioCheck' 'Studio verification failures=0\b' 1440 810
if ($Review) {
    Invoke-StockingCheck 'TextileReview' 'KnitReview strain UV='
    foreach ($View in 'MatchedRest','MatchedStretch','MatchedReturn','WetRest','WetDraw','WetIvory','SheerFront','SheerSide','SheerTorn') {
        $Shot = Join-Path $Root "Saved\TextileReview\$View.png"
        if (-not (Test-Path -LiteralPath $Shot -PathType Leaf)) { throw "Missing capture $Shot" }
    }
}
if ($Fluid) {
    $Started = (Get-Date).AddSeconds(-2)
    Invoke-StockingCheck 'FluidSequence' 'FlowFrame 300 groups=' 1280 720
    $Frames = Get-ChildItem (Join-Path $Root 'Saved\TextileReview') -Filter 'Fluid_????.png' -File |
        Where-Object { $_.LastWriteTime -ge $Started -and $_.Length -gt 0 }
    if ($Frames.Count -ne 300) { throw "Incomplete fluid sequence ($($Frames.Count) of 300)" }
}
if ($Benchmark) { Invoke-StockingCheck 'TextileBenchmark' 'KnitPerf Flow128 n=600\b' }
if ($Stress) { Invoke-StockingCheck 'TextileStress' 'KnitStress frames=7200 cycles=24 .*failures=0\b' }
