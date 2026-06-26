@echo off
echo ==========================================
echo       FAIOM LEARNHUB STARTUP SCRIPT
echo ==========================================
echo.

cd server

IF NOT EXIST "node_modules" (
    echo [INFO] Installing backend dependencies...
    call npm install
    echo [INFO] Seeding database...
    call npm run seed
)

echo [INFO] Starting Backend Server...
:: Kill any existing node process on port 5000 (optional but safer)
taskkill /F /IM node.exe >nul 2>&1

start "Faiom learnhub Backend" npm run dev

echo [INFO] Waiting for server to start...
timeout /t 5 >nul

echo [INFO] Opening Faiom learnhub in Browser...
:: Open localhost instead of file path to avoid CORS issues
start http://localhost:5000

echo.
echo ==========================================
echo [SUCCESS] Project started!
echo - Access app at: http://localhost:5000
echo - Backend API: http://localhost:5000/api
echo ==========================================
echo.
pause
