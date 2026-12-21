@echo off
rem CampusVoice: double-click to start. Works from any folder, also with spaces in the path.
rem Needs Node.js 22+ and MySQL 8. Steps and checks are in scripts\run-campusvoice.mjs; help in README.md.
title CampusVoice
cd /d "%~dp0"

rem Find Node.js: on the PATH, in the usual install folders, or wherever PowerShell finds it.
where node >nul 2>nul && goto :have_node
for %%D in ("%ProgramFiles%\nodejs" "%ProgramFiles(x86)%\nodejs" "%LOCALAPPDATA%\Programs\nodejs" "%NVM_SYMLINK%" "%APPDATA%\nvm\nodejs") do (
  if exist "%%~D\node.exe" (
    set "PATH=%%~D;%PATH%"
    goto :have_node
  )
)
for /f "usebackq delims=" %%P in (`powershell -NoLogo -Command "(Get-Command node -ErrorAction SilentlyContinue).Source" 2^>nul`) do (
  if exist "%%P" (
    set "PATH=%%~dpP;%PATH%"
    goto :have_node
  )
)
echo.
echo   Node.js is not installed, or Windows cannot find it.
echo   1. Install the LTS version from https://nodejs.org with the default options.
echo   2. Restart the computer (so Windows picks it up), then double-click run_campusvoice.bat again.
echo   Or open PowerShell in this folder and type:  .\run_campusvoice.bat
echo.
pause
exit /b 1

:have_node
node "%~dp0scripts\run-campusvoice.mjs"
if errorlevel 1 (
  echo.
  echo   CampusVoice did not start. Read the message above, fix it, then run this file again.
  pause
  exit /b 1
)
