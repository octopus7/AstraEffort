@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22 or newer. & pause & exit /b 1)
if not exist node_modules\three\package.json call npm ci --no-fund --no-audit
if not exist node_modules\three\package.json (pause & exit /b 1)
node launch.mjs
if errorlevel 1 pause
