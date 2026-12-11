@echo off
echo ============================================
echo   Ivy Barchebo Portfolio - Backend Server
echo ============================================
echo.

cd /d "%~dp0"

:: Try npm in PATH first, then fall back to nvm location
where npm >nul 2>nul
if %ERRORLEVEL%==0 (
    echo Starting server with npm...
    npm start
) else (
    :: Try nvm node directly
    set NODE_EXE=C:\Users\hp\AppData\Local\nvm\v22.14.0\node.exe
    if exist "%NODE_EXE%" (
        echo Starting server with node directly...
        "%NODE_EXE%" server.js
    ) else (
        echo ERROR: Node.js not found!
        echo Please install Node.js from https://nodejs.org/
        echo Or run: nvm use 22.14.0
        pause
    )
)
