@echo off
echo 🚀 Iniciando build automático do IA Assistant...
echo.

REM Verificar Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python não encontrado!
    echo Instale Python 3.8+ antes de continuar
    pause
    exit /b 1
)

REM Verificar Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js não encontrado!
    echo Instale Node.js 18+ antes de continuar
    pause
    exit /b 1
)

REM Verificar Yarn
yarn --version >nul 2>&1
if errorlevel 1 (
    echo 📦 Yarn não encontrado, instalando...
    npm install -g yarn
)

echo ✅ Dependências de build verificadas
echo.

REM Executar build
echo 🔧 Executando build script...
cd /d "%~dp0"
python create_installer.py

if errorlevel 1 (
    echo ❌ Build falhou!
    pause
    exit /b 1
) else (
    echo 🎉 Build concluído com sucesso!
    echo 📁 Verifique a pasta 'dist' para os arquivos finais
    echo.
    pause
)