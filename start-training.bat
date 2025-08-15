@echo off
echo.
echo ===============================================
echo    FinOps Agent Intelligence Training System
echo ===============================================
echo.

REM Start the server in background
echo Starting server...
start /B node server.js > server.log 2>&1

REM Wait for server to start
echo Waiting for server to initialize...
timeout /t 3 /nobreak > nul

REM Install Python dependencies if needed
echo Checking Python dependencies...
pip install numpy requests --quiet

REM Start the intelligence trainer
echo.
echo Starting Intelligence Trainer...
echo ===============================================
python intelligence_trainer.py

REM When training stops, kill the server
echo.
echo Stopping server...
taskkill /F /IM node.exe > nul 2>&1

echo.
echo Training session complete!
pause