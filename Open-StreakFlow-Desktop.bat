@echo off
setlocal
cd /d "%~dp0"
npm.cmd install
npm.cmd run desktop:dev
