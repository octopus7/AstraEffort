# Rebuild the authored scenery, calendar, weather and Parlor map in this project.
# The sibling Princess project is read-only. Existing generated UE assets are
# replaced, so run from a working copy where those edits can be recovered.
# Requires Node.js and a Python environment containing NumPy and Pillow.
# Example: .\Tools\RebuildDecor.ps1 -Python 'D:\Art Tools\Python\python.exe'
param(
    [string]$Engine = 'C:\Program Files\Epic Games\UE_5.8',
    [string]$Python = 'py'
)

$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath "$PSScriptRoot\..").Path
$Project = (Resolve-Path -LiteralPath "$Root\PrincessUE.uproject").Path
$Editor = (Resolve-Path -LiteralPath "$Engine\Engine\Binaries\Win64\UnrealEditor-Cmd.exe").Path
$Node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
$Interpreter = (Get-Command $Python -CommandType Application | Select-Object -First 1).Source
$Launcher = if ([IO.Path]::GetFileName($Interpreter) -eq 'py.exe') { '-3.12 ' } else { '' }

# Older versions of SalonImport treat unrecognized flags as a full character
# and menu rebuild. Check the commandlet before launching asset generation.
$Commandlet = Get-Content -LiteralPath "$Root\Source\SalonEditor\SalonImportCommandlet.cpp" -Raw
foreach ($Mode in 'Decor', 'Calendar', 'Weather') {
    if (!$Commandlet.Contains('TEXT("' + $Mode + '")')) {
        throw "Missing SalonImport -$Mode handler. Check the editor source before rebuilding."
    }
}

$Run = (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '-' + $PID
$LogDir = (New-Item -ItemType Directory -Path "$Root\Saved\Decor\Logs\$Run" -Force).FullName
Write-Host "Rebuild logs in $LogDir"

# The three authors write into separate directories. Wait for all three
# before baking the unified mesh manifest or opening the project.
$Generators = foreach ($Name in 'ArchitectureSalon', 'Furnishings', 'Garden') {
    $Script = Join-Path $PSScriptRoot "$Name.py"
    $Arguments = $Launcher + '-B "' + $Script + '"'
    $Child = Start-Process -FilePath $Interpreter -ArgumentList $Arguments -WorkingDirectory $Root -WindowStyle Hidden -PassThru -RedirectStandardOutput "$LogDir\$Name.log" -RedirectStandardError "$LogDir\$Name.err"
    # Retain a process handle so Windows PowerShell can read ExitCode even
    # when this generator finishes before we reach it in the second loop.
    $null = $Child.Handle
    [PSCustomObject]@{ Name = $Name; Child = $Child }
}
$Failures = foreach ($Job in $Generators) {
    $Job.Child.WaitForExit()
    if ($Job.Child.ExitCode -ne 0) {
        "$($Job.Name) failed. See $LogDir\$($Job.Name).err"
    }
}
if ($Failures) { throw ($Failures -join [Environment]::NewLine) }

& $Node "$PSScriptRoot\Decor.cjs"
if ($LASTEXITCODE -ne 0) { throw "Decor.cjs failed with code $LASTEXITCODE" }

& "$PSScriptRoot\Build.ps1" -Engine $Engine -Target PrincessUEEditor
if ($LASTEXITCODE -ne 0) { throw "Editor build failed with code $LASTEXITCODE" }

function Invoke-ParlorGeneration {
    param([string]$Name, [string]$Command, [string]$Expected)
    $Log = Join-Path $LogDir "$Name.log"
    $Flags = '-nullrhi -NoShaderCompile -unattended -nop4 -nosplash -nosound -NoLiveCoding -NoCrashDialog'
    $Arguments = '"{0}" {1} {2} -abslog="{3}"' -f $Project, $Command, $Flags, $Log
    Write-Host "Generating $Name"
    $EditorProcess = Start-Process -FilePath $Editor -WorkingDirectory $Root -ArgumentList $Arguments -WindowStyle Hidden -Wait -PassThru
    if ($EditorProcess.ExitCode -ne 0 -or !(Test-Path -LiteralPath $Log)) {
        throw "$Name failed with code $($EditorProcess.ExitCode). Check $Log"
    }
    if ($Expected -and !(Select-String -LiteralPath $Log -SimpleMatch $Expected -Quiet)) {
        throw "$Name did not report $Expected. Check $Log"
    }
}

Invoke-ParlorGeneration 'Decor' '-run=SalonImport -Decor' 'DECOR_IMPORTED'
Invoke-ParlorGeneration 'Calendar' '-run=SalonImport -Calendar'
Invoke-ParlorGeneration 'Weather' '-run=SalonImport -Weather'
$Map = (Resolve-Path -LiteralPath "$PSScriptRoot\Map.py").Path.Replace('\', '/')
Invoke-ParlorGeneration 'Parlor' ('-run=pythonscript -EnablePlugins=PythonScriptPlugin -script="' + $Map + '"') 'PARLOR_SAVED'
Write-Host "Rebuilt PrincessUE scenery and map. Logs in $LogDir"
