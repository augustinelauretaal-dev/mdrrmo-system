@echo off
title MDRRMO System Launcher

echo.
echo  =====================================================
echo   MDRRMO Rescue ^& Tracking System
echo   Santo Domingo, Nueva Ecija
echo  =====================================================
echo.

echo  [1/2] Starting Backend (Laravel)...
start "MDRRMO Backend - Laravel" cmd /k "cd /d d:\Government\mdrrmo-system\backend-fresh && echo. && echo  MDRRMO Backend Running at http://localhost:8000 && echo  Press CTRL+C to stop && echo. && php artisan serve --port=8000"

timeout /t 2 /nobreak >nul

echo  [2/2] Starting Frontend (Next.js)...
start "MDRRMO Frontend - Next.js" cmd /k "cd /d d:\Government\mdrrmo-system\frontend && echo. && echo  MDRRMO Frontend Running at http://localhost:3000 && echo  Press CTRL+C to stop && echo. && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo  =====================================================
echo   Both servers are starting up!
echo.
echo   Frontend : http://localhost:3000
echo   Backend  : http://localhost:8000
echo.
echo   Admin    : admin@mdrrmo.gov.ph / Admin@12345
echo   Citizen  : citizen@example.com / Citizen@12345
echo  =====================================================
echo.

pause
