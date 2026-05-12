@echo off
title MDRRMO System Stopper

echo.
echo  Stopping MDRRMO servers...
echo.

taskkill /FI "WINDOWTITLE eq MDRRMO Backend - Laravel" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq MDRRMO Frontend - Next.js" /T /F >nul 2>&1

echo  Servers stopped.
echo.
pause
