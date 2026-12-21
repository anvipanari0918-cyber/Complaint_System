@echo off
rem CampusVoice: double-click to start. Works from any folder, also with spaces in the path.
rem Needs Node.js 22+ and MySQL 8. Steps and checks are in scripts\run-campusvoice.mjs; help in README.md.
title CampusVoice
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js is not installed, or Windows cannot find it.
  echo   1. Install the LTS version from https://nodejs.org with the default options.
  echo   2. Close this window and double-click run_campusvoice.bat again.
  echo.
  pause
  exit /b 1
)
node "%~dp0scripts\run-campusvoice.mjs"
if errorlevel 1 (
  echo.
  echo   CampusVoice did not start. Read the message above, fix it, then run this file again.
  pause
  exit /b 1
)
