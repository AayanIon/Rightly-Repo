@echo off
cd /d "%~dp0"
echo Starting Rightly...
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8080"
rightly.exe
echo.
pause
