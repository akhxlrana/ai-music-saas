@echo off
echo ===================================================
echo AI Music Generation SaaS - Automated Setup ^& Run
echo ===================================================
echo.

echo Checking prerequisites...
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b
)

where python >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Python is not installed. Please install Python from https://www.python.org/
    pause
    exit /b
)

echo Prerequisites found!
echo.
echo Setting up Frontend...
cd frontend

echo Installing frontend dependencies...
call npm install

echo.
echo Starting frontend development server...
echo The app will be available at http://localhost:3000
echo.
call npm run dev

pause
