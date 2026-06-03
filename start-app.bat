@echo off
echo ================================================
echo EuroNation Speech AI - Starting Application
echo ================================================
echo.

REM Check if backend venv exists
if not exist "backend\venv" (
    echo [ERROR] Backend virtual environment not found!
    echo Please run: cd backend ^&^& python -m venv venv ^&^& venv\Scripts\activate ^&^& pip install -r requirements.txt
    pause
    exit /b 1
)

REM Check if frontend node_modules exists
if not exist "frontend\node_modules" (
    echo [ERROR] Frontend dependencies not found!
    echo Please run: cd frontend ^&^& npm install
    pause
    exit /b 1
)

echo [1/2] Starting Backend Server...
start "EuroNation Backend" cmd /k "cd backend && venv\Scripts\activate && python main.py"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend Server...
start "EuroNation Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo ================================================
echo Application Started Successfully!
echo ================================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
echo.
echo Press any key to close this window...
echo (Backend and Frontend will continue running in separate windows)
pause >nul
