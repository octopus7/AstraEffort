# Run only against a staged Development game. The test flag is compiled out of Shipping.
$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path "$PSScriptRoot\..").Path
$Stage = Join-Path $Project 'Saved\StagedBuilds\Windows'
if (!(Test-Path "$Stage\PrincessUE\Binaries\Win64\PrincessUE.exe")) {
    throw "Build the Development package first."
}
foreach ($Case in @(@('Game1080',1920,1080,''),@('Game720',1280,720,''),@('GameMatrix',960,540,'-SalonMatrix'))) {
    $Name = $Case[0]
    $Log = "$Project\Saved\$Name.log"
    $ArgsUE = "-windowed -RenderOffscreen -ResX=$($Case[1]) -ResY=$($Case[2]) -ForceRes -d3d12 -SalonReview -unattended -nosplash -NoCrashDialog -abslog=""$Log"" $($Case[3])"
    $Started = Get-Date
    $Game = Start-Process "$Stage\PrincessUE.exe" -ArgumentList $ArgsUE -WorkingDirectory $Stage -PassThru -WindowStyle Hidden -Wait
    Write-Output "$Name returned $($Game.ExitCode)"
    Select-String -Path $Log -Pattern 'SALON_|Error:|Creating   NGX DLSS Feature|Salon viewport|Fatal error' | ForEach-Object Line | Select-Object -First 10
    if ($Game.ExitCode -ne 0 -or !(Select-String -Quiet -Path $Log -Pattern 'SALON_(REVIEW|MATRIX)_OK')) {
        throw "Runtime test failed. See $Log"
    }
    $Kind = if ($Name -eq 'GameMatrix') { 'Matrix' } else { 'Review' }
    $Required = if ($Kind -eq 'Matrix') { 144 } else { 16 }
    $Captures = @(Get-ChildItem "$Stage\PrincessUE\Saved\$Kind" -Filter '*.png' -File | Where-Object { $_.LastWriteTime -ge $Started })
    if ($Captures.Count -ne $Required) { throw "Expected $Required screenshots for $Name, got $($Captures.Count)" }
    $Dest = New-Item -ItemType Directory -Path "$Project\Saved\$Name" -Force
    $Captures | Copy-Item -Destination $Dest.FullName
}
