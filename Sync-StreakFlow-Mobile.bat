@echo off
setlocal
cd /d "%~dp0"
echo Syncing StreakFlow to Capacitor mobile projects...
npm.cmd install
npm.cmd run mobile:sync
echo.
echo Android/iOS native folders are now ready if the platform tooling is installed.
pause
