@echo off
echo.
echo ========================================
echo   MyRustServer Website - Inicio Rapido
echo ========================================
echo.

echo [1/4] Verificando Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python nao encontrado! Instale Python 3.11+ de https://python.org
    pause
    exit /b 1
)

echo [2/4] Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js nao encontrado! Instale Node.js 18+ de https://nodejs.org
    pause
    exit /b 1
)

echo [3/4] Instalando dependencias do backend...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Erro ao instalar dependencias do Python
    pause
    exit /b 1
)

echo [4/4] Instalando dependencias do frontend...
cd ../frontend
npm install
if errorlevel 1 (
    echo ❌ Erro ao instalar dependencias do Node.js
    pause
    exit /b 1
)

echo.
echo ✅ Instalacao concluida com sucesso!
echo.
echo Para iniciar o projeto:
echo 1. Configure o arquivo backend/.env com suas chaves
echo 2. Execute: start_backend.bat
echo 3. Execute: start_frontend.bat
echo.
pause
