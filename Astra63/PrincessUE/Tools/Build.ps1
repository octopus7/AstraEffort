param([string]$Engine = 'C:\Program Files\Epic Games\UE_5.8', [string]$Target = 'PrincessUEEditor')
$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path "$PSScriptRoot\..\PrincessUE.uproject").Path
& "$Engine\Engine\Build\BatchFiles\Build.bat" $Target Win64 Development "-Project=$Project" -WaitMutex -NoHotReloadFromIDE -MaxParallelActions=5
exit $LASTEXITCODE
