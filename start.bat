@echo off
setlocal

cd /d "%~dp0"
title XP Tournament - Local Server

where node.exe >nul 2>&1
if errorlevel 1 (
  echo.
  echo [ERROR] Node.js was not found.
  echo Install Node.js 20 or newer, then run start.bat again.
  echo https://nodejs.org/
  echo.
  pause
  exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo.
  echo [ERROR] npm was not found.
  echo Reinstall Node.js and make sure npm is included.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo.
  echo Installing project dependencies for the first run...
  echo.
  call npm.cmd install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [ERROR] Dependency installation failed. Check your network and try again.
    echo.
    pause
    exit /b 1
  )
)

echo.
echo Starting XP Tournament...
echo The browser will open automatically when the site is ready.
echo Keep this window open. Press Ctrl+C to stop the site.
echo.

call npm.cmd run dev -- --host 127.0.0.1 --open

if errorlevel 1 (
  echo.
  echo [ERROR] The local server stopped unexpectedly.
  echo.
  pause
)

endlocal
