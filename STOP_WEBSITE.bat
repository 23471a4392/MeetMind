@echo off
setlocal EnableExtensions

cd /d "%~dp0"

echo ==================================================
echo   Stopping MeetMind Local Server
echo ==================================================

set "STOPPED=0"

if exist ".meetmind-server.pid" (
    set /p SERVER_PID=<".meetmind-server.pid"
    if defined SERVER_PID (
        echo [INFO] Stopping tracked server process tree ^(PID %SERVER_PID%^)...
        taskkill /PID %SERVER_PID% /T /F >nul 2>&1
        if not errorlevel 1 set "STOPPED=1"
    )
    del /f /q ".meetmind-server.pid"
)

if exist ".meetmind-server.port" (
    set /p SERVER_PORT=<".meetmind-server.port"
    if defined SERVER_PORT (
        for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":%SERVER_PORT% " ^| findstr "LISTENING"') do (
            echo [INFO] Stopping process listening on port %SERVER_PORT% ^(PID %%a^)...
            taskkill /PID %%a /T /F >nul 2>&1
            if not errorlevel 1 set "STOPPED=1"
        )
    )
    del /f /q ".meetmind-server.port"
)

if exist ".meetmind-server.log" del /f /q ".meetmind-server.log"

if "%STOPPED%"=="1" (
    echo [OK] MeetMind server stopped cleanly.
) else (
    echo [INFO] No active MeetMind server process was found.
)

timeout /t 2 /nobreak >nul
exit /b 0
