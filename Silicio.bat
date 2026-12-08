@echo off
chcp 65001 >nul
title Silicio
cd /d "%~dp0"

if not exist "backend\venv\Scripts\python.exe" (
  echo Primera vez: preparando Python...
  python -m venv backend\venv || (echo Instala Python 3.11+ desde python.org y vuelve a intentar. & pause & exit /b 1)
  backend\venv\Scripts\python -m pip install -r backend\requirements.txt
)
if not exist "frontend\node_modules" (
  echo Primera vez: preparando Node...
  pushd frontend & call npm install & popd
)

start "Silicio API" /min cmd /c "cd /d backend && venv\Scripts\python -m uvicorn app:app --port 8010"
start "Silicio web" /min cmd /c "cd /d frontend && npm run dev"
timeout /t 5 /nobreak >nul
start http://localhost:5180
echo Silicio esta corriendo. Cierra las ventanas "Silicio API" y "Silicio web" para detenerlo.
