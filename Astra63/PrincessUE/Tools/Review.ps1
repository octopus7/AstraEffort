# Run only against a staged Development game. The test flag is compiled out of Shipping.
param([ValidateSet('GameWeather','GameSeasons','Game1080','Game720','GameMatrix')][string[]]$Only)
$ErrorActionPreference = 'Stop'
$Project = (Resolve-Path "$PSScriptRoot\..").Path
$Stage = Join-Path $Project 'Saved\StagedBuilds\Windows'
if (!(Test-Path "$Stage\PrincessUE\Binaries\Win64\PrincessUE.exe")) {
    throw "Build the Development package first."
}
foreach ($Case in @(@('GameWeather',1920,1080,'-SalonWeather'),@('GameSeasons',1920,1080,'-SalonLight'),@('Game1080',1920,1080,''),@('Game720',1280,720,''),@('GameMatrix',960,540,'-SalonMatrix'))) {
    $Name = $Case[0]
    if ($Only -and $Name -notin $Only) { continue }
    $Log = "$Project\Saved\$Name.log"
    $ArgsUE = "-windowed -RenderOffscreen -ResX=$($Case[1]) -ResY=$($Case[2]) -ForceRes -d3d12 -SalonReview -unattended -nosplash -NoCrashDialog -abslog=""$Log"" $($Case[3])"
    $Started = Get-Date
    $Game = Start-Process "$Stage\PrincessUE.exe" -ArgumentList $ArgsUE -WorkingDirectory $Stage -PassThru -WindowStyle Hidden -Wait
    Write-Output "$Name returned $($Game.ExitCode)"
    Select-String -Path $Log -Pattern 'SALON_|LIGHT_REVIEW|Error:|Creating   NGX DLSS Feature|Salon viewport|Fatal error' | ForEach-Object Line | Select-Object -First 10
    $Success = if ($Name -eq 'GameWeather') { 'SALON_WEATHER_OK' } elseif ($Name -eq 'GameSeasons') { 'LIGHT_REVIEW_OK' } elseif ($Name -eq 'GameMatrix') { 'SALON_MATRIX_OK' } else { 'SALON_REVIEW_OK' }
    if ($Game.ExitCode -ne 0 -or !(Select-String -Quiet -Path $Log -Pattern $Success) -or (Select-String -Quiet -Path $Log -Pattern 'Fatal error|Failed to compile Material|Ensure condition failed')) {
        throw "Runtime test failed. See $Log"
    }
    $Kind = if ($Name -eq 'GameWeather') { 'Weather' } elseif ($Name -eq 'GameMatrix') { 'Matrix' } elseif ($Name -eq 'GameSeasons') { 'Seasons' } else { 'Review' }
    $Required = if ($Name -eq 'GameWeather') { 74 } elseif ($Kind -eq 'Matrix') { 144 } elseif ($Kind -eq 'Seasons') { 22 } else { 16 }
    $Captures = @(Get-ChildItem "$Stage\PrincessUE\Saved\$Kind" -Filter '*.png' -File | Where-Object { $_.LastWriteTime -ge $Started })
    if ($Captures.Count -ne $Required) { throw "Expected $Required screenshots for $Name, got $($Captures.Count)" }
    $Dest = New-Item -ItemType Directory -Path "$Project\Saved\$Name" -Force
    $Captures | Copy-Item -Destination $Dest.FullName
    if ($Kind -eq 'Seasons') {
        $TransitionDir = New-Item -ItemType Directory -Path "$Project\Saved\GameTransitions" -Force
        foreach ($Frame in 'Day','Mid','Night','Empty','Still') {
            $Shot = Get-Item -LiteralPath "$Stage\PrincessUE\Saved\Transitions\$Frame.png"
            if ($Shot.LastWriteTime -lt $Started) { throw "No fresh light transition capture for $Frame" }
            $Shot | Copy-Item -Destination $TransitionDir.FullName
        }
    }
}
