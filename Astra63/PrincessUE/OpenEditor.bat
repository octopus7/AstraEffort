@echo off
setlocal
set "UE=%ProgramFiles%\Epic Games\UE_5.8"
if not "%~1"=="" set "UE=%~1"
if not exist "%UE%\Engine\Binaries\Win64\UnrealEditor.exe" (
    echo Specify the Unreal Engine 5.8 installation directory as the first argument.
    pause
    exit /b 1
)
call "%UE%\Engine\Build\BatchFiles\Build.bat" PrincessUEEditor Win64 Development "-Project=%~dp0PrincessUE.uproject" -WaitMutex -NoHotReloadFromIDE -MaxParallelActions=5
if errorlevel 1 (
    pause
    exit /b 1
)
start "" "%UE%\Engine\Binaries\Win64\UnrealEditor.exe" "%~dp0PrincessUE.uproject"
