@echo off
chcp 65001 >nul
powershell -ExecutionPolicy Bypass -File "%~dp0import_lan.ps1" %*
pause
