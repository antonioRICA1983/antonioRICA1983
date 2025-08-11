#!/bin/bash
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
