@echo off
setlocal EnableExtensions EnableDelayedExpansion

cd /d "%~dp0"

echo ==================================================
echo   MeetMind - Meeting Intelligence Launcher
echo ==================================================
echo.

:: 1. Check Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js 18+ from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set "NODE_VER=%%v"
echo [OK] Node.js detected: %NODE_VER%

:: 2. Check and install dependencies if missing
if not exist "node_modules" (
    echo [INFO] Installing npm dependencies ^(first-time setup^)...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies. Check your network connection and npm output.
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed.
) else (
    echo [OK] Dependencies already installed.
)

:: Clean previous runtime files
if exist ".meetmind-server.log" del /f /q ".meetmind-server.log"
if exist ".meetmind-server.pid" del /f /q ".meetmind-server.pid"
if exist ".meetmind-server.port" del /f /q ".meetmind-server.port"

:: 3. Start Vite development server in background and capture PID
echo [INFO] Starting MeetMind local development server...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$proc = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c npm run dev -- --host 127.0.0.1 > .meetmind-server.log 2>&1' -WindowStyle Hidden -PassThru; $proc.Id | Out-File -FilePath '.meetmind-server.pid' -Encoding ascii"

if errorlevel 1 (
    echo [ERROR] Could not start the development server process.
    pause
    exit /b 1
)

:: 4. Detect actual localhost URL/port from Vite output
set "SERVER_URL="
for /l %%i in (1,1,30) do (
    if exist ".meetmind-server.log" (
        for /f "usebackq tokens=*" %%u in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "if (Test-Path '.meetmind-server.log') { $c = Get-Content '.meetmind-server.log' -Raw; if ($c -match 'https?://(?:127\.0\.0\.1|localhost):\d+') { $matches[0] } }"`) do (
            set "SERVER_URL=%%u"
        )
    )
    if defined SERVER_URL goto :server_ready
    timeout /t 1 /nobreak >nul
)

echo [ERROR] MeetMind server did not report a listening URL within 30 seconds.
if exist ".meetmind-server.log" (
    echo --- Server Log ---
    type ".meetmind-server.log"
)
pause
exit /b 1

:server_ready
for /f "tokens=3 delims=:" %%p in ("%SERVER_URL%") do (
    echo %%p> ".meetmind-server.port"
)

echo [OK] MeetMind is running at %SERVER_URL%

:: 5. Open in Google Chrome (with fallback to default browser)
set "CHROME_EXE="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME_EXE if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME_EXE if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if defined CHROME_EXE (
    echo [INFO] Opening %SERVER_URL% in Google Chrome...
    start "" "%CHROME_EXE%" "%SERVER_URL%"
) else (
    where chrome >nul 2>&1
    if not errorlevel 1 (
        echo [INFO] Opening %SERVER_URL% in Google Chrome...
        start "" chrome "%SERVER_URL%"
    ) else (
        echo [WARN] Google Chrome executable not found; opening in default browser...
        start "" "%SERVER_URL%"
    )
)

echo.
echo MeetMind is active. Double-click STOP_WEBSITE.bat when finished.
exit /b 0
