@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the current LTS release from https://nodejs.org/
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue) { exit 1 }"
if errorlevel 1 (
  echo Port 5173 is already in use. Stop that server before launching this app.
  pause
  exit /b 1
)
start "" /b powershell -NoProfile -Command "$ready = $false; for ($i = 0; $i -lt 60; $i++) { try { $null = Invoke-WebRequest 'http://127.0.0.1:5173' -UseBasicParsing -TimeoutSec 1; $ready = $true; break } catch { Start-Sleep -Seconds 1 } }; if ($ready) { Start-Process 'http://127.0.0.1:5173' } else { Write-Host 'The local server did not become ready.' }"
call npm run dev
if errorlevel 1 pause
