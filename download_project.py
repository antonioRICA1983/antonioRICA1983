#!/usr/bin/env python3
"""
Script para criar um pacote completo do projeto MyRustServer Website
Execute este script para gerar um arquivo ZIP com todos os arquivos necessários
"""

import os
import zipfile
import shutil
from pathlib import Path

def create_project_package():
    """Cria um pacote ZIP com todos os arquivos do projeto"""
    
    # Diretórios a incluir
    directories_to_include = [
        'backend',
        'frontend/src',
        'frontend/public'
    ]
    
    # Arquivos específicos a incluir
    files_to_include = [
        'frontend/package.json',
        'frontend/tailwind.config.js',
        'frontend/postcss.config.js',
        'backend/requirements.txt',
        'INSTALACAO.md'
    ]
    
    # Nome do arquivo ZIP
    zip_filename = 'myrustserver-website-completo.zip'
    
    print("🚀 Criando pacote do projeto MyRustServer Website...")
    
    with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        
        # Incluir diretórios
        for directory in directories_to_include:
            dir_path = Path(directory)
            if dir_path.exists():
                for file_path in dir_path.rglob('*'):
                    if file_path.is_file() and not should_exclude_file(file_path):
                        arcname = str(file_path)
                        zipf.write(file_path, arcname)
                        print(f"  ✅ Adicionado: {arcname}")
        
        # Incluir arquivos específicos
        for file_path in files_to_include:
            path = Path(file_path)
            if path.exists():
                zipf.write(path, str(path))
                print(f"  ✅ Adicionado: {file_path}")
        
        # Criar estrutura de pastas necessárias no ZIP
        zipf.writestr('uploads/.gitkeep', '')
        zipf.writestr('logs/.gitkeep', '')
        zipf.writestr('backups/.gitkeep', '')
        
        print(f"\n🎉 Pacote criado com sucesso: {zip_filename}")
        print(f"📦 Tamanho do arquivo: {os.path.getsize(zip_filename) / 1024 / 1024:.2f} MB")

def should_exclude_file(file_path):
    """Verifica se um arquivo deve ser excluído do pacote"""
    exclude_patterns = [
        'node_modules',
        '.git',
        '__pycache__',
        '.env',
        'venv',
        '.DS_Store',
        'Thumbs.db',
        '.vscode',
        '.idea',
        'build',
        'dist',
        '*.log',
        '*.tmp'
    ]
    
    file_str = str(file_path)
    return any(pattern in file_str for pattern in exclude_patterns)

def create_quick_start_script():
    """Cria script de início rápido para Windows"""
    
    windows_script = """@echo off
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
"""
    
    with open('quick_start.bat', 'w', encoding='utf-8') as f:
        f.write(windows_script)
    
    # Scripts para iniciar backend e frontend
    backend_script = """@echo off
echo Iniciando backend do MyRustServer Website...
cd backend
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload
pause
"""
    
    frontend_script = """@echo off
echo Iniciando frontend do MyRustServer Website...
cd frontend
npm start
pause
"""
    
    with open('start_backend.bat', 'w', encoding='utf-8') as f:
        f.write(backend_script)
    
    with open('start_frontend.bat', 'w', encoding='utf-8') as f:
        f.write(frontend_script)
    
    print("📝 Scripts de início rápido criados:")
    print("  - quick_start.bat (instalação)")
    print("  - start_backend.bat (iniciar backend)")
    print("  - start_frontend.bat (iniciar frontend)")

def create_linux_scripts():
    """Cria scripts para Linux"""
    
    install_script = """#!/bin/bash
echo "========================================"
echo "  MyRustServer Website - Instalação"
echo "========================================"
echo

echo "[1/6] Verificando Python..."
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 não encontrado! Instalando..."
    sudo apt update
    sudo apt install python3 python3-pip python3-venv -y
fi

echo "[2/6] Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado! Instalando..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install nodejs -y
fi

echo "[3/6] Verificando MongoDB..."
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB não encontrado! Instalando..."
    wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
    echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
    sudo apt update
    sudo apt install mongodb-org -y
    sudo systemctl enable mongod
    sudo systemctl start mongod
fi

echo "[4/6] Criando ambiente virtual Python..."
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

echo "[5/6] Instalando dependências do frontend..."
cd ../frontend
npm install

echo "[6/6] Definindo permissões..."
chmod +x ../start_backend.sh
chmod +x ../start_frontend.sh

echo
echo "✅ Instalação concluída com sucesso!"
echo
echo "Para iniciar o projeto:"
echo "1. Configure o arquivo backend/.env com suas chaves"
echo "2. Execute: ./start_backend.sh"
echo "3. Execute: ./start_frontend.sh"
echo
"""
    
    backend_start = """#!/bin/bash
echo "Iniciando backend do MyRustServer Website..."
cd backend
source venv/bin/activate
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload
"""
    
    frontend_start = """#!/bin/bash
echo "Iniciando frontend do MyRustServer Website..."
cd frontend
npm start
"""
    
    with open('install.sh', 'w') as f:
        f.write(install_script)
    
    with open('start_backend.sh', 'w') as f:
        f.write(backend_start)
    
    with open('start_frontend.sh', 'w') as f:
        f.write(frontend_start)
    
    # Tornar executáveis
    os.chmod('install.sh', 0o755)
    os.chmod('start_backend.sh', 0o755)
    os.chmod('start_frontend.sh', 0o755)
    
    print("📝 Scripts Linux criados:")
    print("  - install.sh (instalação)")
    print("  - start_backend.sh (iniciar backend)")
    print("  - start_frontend.sh (iniciar frontend)")

if __name__ == "__main__":
    print("🔧 Preparando projeto MyRustServer Website para download...")
    
    # Criar pacote ZIP
    create_project_package()
    
    # Criar scripts de início rápido
    create_quick_start_script()
    create_linux_scripts()
    
    print("\n🎯 Projeto pronto para download!")
    print("\n📋 Arquivos criados:")
    print("  📦 myrustserver-website-completo.zip")
    print("  📄 INSTALACAO.md")
    print("  🚀 Scripts de início rápido (Windows e Linux)")
    
    print("\n✅ Tudo pronto! Baixe os arquivos e siga o INSTALACAO.md")