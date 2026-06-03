@echo off
setlocal
cd /d "%~dp0"
echo Building StreakFlow Windows installer...
npm.cmd install
set NODE_OPTIONS=--max-old-space-size=4096
npm.cmd run desktop:dist
echo.
echo Done. Check the dist-desktop folder for the installer.
pause
