@echo off
REM News Portal - Quick Start Script for Windows

echo ===================================
echo News Portal - Quick Start Script
echo ===================================
echo.

REM Check prerequisites
echo Checking prerequisites...

where java >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Java not found. Please install Java 17+
    exit /b 1
)

where mvn >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Maven not found. Please install Maven
    exit /b 1
)

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found. Please install Node.js 16+
    exit /b 1
)

echo ✓ All prerequisites found
echo.

REM Start backend
echo Starting backend server...
cd backend
start cmd /k "mvn spring-boot:run"
echo Backend started in new window
echo.

REM Wait for backend
timeout /t 10 /nobreak

REM Start frontend
echo Starting frontend server...
cd ..\frontend
start cmd /k "npm start"
echo Frontend started in new window
echo.

echo ===================================
echo ✓ News Portal is starting!
echo ===================================
echo.
echo Backend: http://localhost:8080/api
echo Frontend: http://localhost:3000
echo.
echo Close the windows to stop the servers
echo.

pause
