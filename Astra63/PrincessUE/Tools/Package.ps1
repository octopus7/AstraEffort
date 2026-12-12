param([string]$Engine = 'C:\Program Files\Epic Games\UE_5.8',
      [ValidateSet('Development','Shipping')][string]$Configuration = 'Development')
$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path "$PSScriptRoot\..\PrincessUE.uproject").Path
# Build the Editor target first. The game target, staged content and native
# NVIDIA binaries are built/staged by UAT under Saved/StagedBuilds/Windows.
& "$Engine\Engine\Build\BatchFiles\RunUAT.bat" BuildCookRun "-project=$Project" -noP4 -unattended -utf8output -installed -nocompileeditor -skipbuildeditor -platform=Win64 "-clientconfig=$Configuration" -build -cook -stage -pak -iostore "-ubtargs=-WaitMutex -MaxParallelActions=5"
exit $LASTEXITCODE
