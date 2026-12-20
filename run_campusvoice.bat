@echo off
rem Runs CampusVoice on this Windows computer. Double-click this file.
rem Needs Node.js 22+ (https://nodejs.org) and MySQL 8 running. See RUN_LOCALLY.md.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js is not installed. Install the LTS version from https://nodejs.org, then run this again.
  echo.
  pause
  exit /b 1
)
node scripts\run-campusvoice.mjs
if errorlevel 1 pause
