# Dependências Completas - Ambiente de IA com Simulação

## 🔧 Dependências Python (Backend)

### Frameworks e Servidor
```bash
# FastAPI e servidor
fastapi==0.110.1
uvicorn==0.25.0
websockets>=12.0

# Banco de dados
motor==3.3.1
pymongo==4.5.0

# Autenticação e segurança
python-jose>=3.3.0
passlib>=1.7.4
python-multipart>=0.0.9
cryptography>=42.0.8

# Utilitários
python-dotenv>=1.0.1
pydantic>=2.6.4
requests>=2.31.0
```

### Integração com IA e Ollama
```bash
# Ollama (instalar separadamente)
# curl -fsSL https://ollama.ai/install.sh | sh

# Para integração com Ollama
ollama-python>=0.1.9
httpx>=0.25.0

# Processamento de imagem
pillow>=10.0.0
opencv-python>=4.8.0

# Processamento de texto e embeddings
transformers>=4.30.0
torch>=2.0.0
sentence-transformers>=2.2.2
```

### APIs de Pesquisa Web
```bash
# DuckDuckGo (sem chave necessária)
duckduckgo-search>=4.1.1

# Bing Search API (requer BING_API_KEY)
azure-cognitiveservices-search-websearch>=2.0.0

# Google Custom Search (requer GOOGLE_API_KEY e GOOGLE_CSE_ID)
google-api-python-client>=2.100.0
```

### Simuladores e Testes Python
```bash
# Playwright para testes web
playwright>=1.40.0
pytest-playwright>=0.4.3

# Docker SDK
docker>=6.1.0

# Selenium WebDriver
selenium>=4.15.0

# Para emulação QEMU
qemu-python>=0.9.0

# Processamento de arquivos
watchdog>=3.0.0
schedule>=1.2.0
```

## 🌐 Dependências Node.js (Frontend)

### Já Instaladas (package.json atual)
```json
{
  "react": "^19.0.0",
  "react-dom": "^19.0.0",
  "react-router-dom": "^7.5.1",
  "axios": "^1.8.4",
  "tailwindcss": "^3.4.17",
  "@radix-ui/*": "várias versões",
  "lucide-react": "^0.507.0"
}
```

### Adicionar para WebSockets e Real-time
```bash
yarn add socket.io-client@^4.7.0
yarn add @tanstack/react-query@^5.0.0
yarn add react-hot-toast@^2.4.1
```

## 🔨 Ferramentas de Sistema (Instalar no Sistema)

### Simuladores de Hardware
```bash
# Wokwi CLI
npm install -g wokwi-cli

# Arduino IDE + PlatformIO
# Download: https://www.arduino.cc/en/software
pip install platformio

# QEMU (emulação de sistemas)
# Ubuntu/Debian:
sudo apt-get install qemu-system qemu-utils
# Windows: https://www.qemu.org/download/

# VirtualBox
# Download: https://www.virtualbox.org/
```

### Simulação de Circuitos
```bash
# LTspice (Windows/Wine)
# Download: https://www.analog.com/en/design-center/design-tools-and-calculators/ltspice-simulator.html

# KiCad (design PCB)
# Ubuntu/Debian:
sudo apt-get install kicad
# Windows: https://www.kicad.org/

# Ngspice (simulação SPICE)
# Ubuntu/Debian:
sudo apt-get install ngspice
# Windows: http://ngspice.sourceforge.net/
```

### Desenvolvimento Mobile
```bash
# Android Studio + Emulator
# Download: https://developer.android.com/studio

# Android SDK Tools
# Configurar via Android Studio ou:
# Ubuntu/Debian:
sudo apt-get install android-sdk
```

### Docker e Containers
```bash
# Docker
# Ubuntu/Debian:
sudo apt-get install docker.io docker-compose
# Windows: https://docs.docker.com/desktop/windows/install/

# Adicionar usuário ao grupo docker
sudo usermod -aG docker $USER
```

## 🗝️ Chaves de API Necessárias

### Obrigatórias para Funcionalidade Completa
```bash
# Bing Search API
export BING_API_KEY="sua_chave_bing"

# Google Custom Search
export GOOGLE_API_KEY="sua_chave_google"
export GOOGLE_CSE_ID="seu_cse_id"

# Opcional: OpenAI para análise adicional
export OPENAI_API_KEY="sua_chave_openai"
```

### Como Obter as Chaves:
- **Bing Search API**: https://azure.microsoft.com/en-us/services/cognitive-services/bing-web-search-api/
- **Google Custom Search**: https://developers.google.com/custom-search/v1/overview
- **OpenAI API**: https://platform.openai.com/api-keys

## 📁 Estrutura de Diretórios Necessária

```
projeto/
├── inbox/          # Tarefas para processar (.task.json)
├── processing/     # Tarefas sendo executadas
├── done/          # Tarefas concluídas com sucesso
├── failed/        # Tarefas que falharam
├── logs/          # Logs de execução
├── temp/          # Arquivos temporários
└── uploads/       # Arquivos enviados pelos usuários
```

## 🐳 Docker Containers Pré-configurados

### Para Execução de Código Isolado
```dockerfile
# Python Environment
FROM python:3.11-slim
RUN pip install numpy pandas scipy matplotlib requests

# Node.js Environment  
FROM node:18-slim
RUN npm install -g typescript ts-node

# C++ Environment
FROM gcc:latest
RUN apt-get update && apt-get install -y cmake make
```

## ⚙️ Configuração do Ambiente

### Variáveis de Ambiente (.env)
```env
# Banco de dados
MONGO_URL=mongodb://localhost:27017
DB_NAME=ia_assistant

# APIs
BING_API_KEY=
GOOGLE_API_KEY=
GOOGLE_CSE_ID=
OPENAI_API_KEY=

# Ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b

# Simuladores
WOKWI_CLI_PATH=/usr/local/bin/wokwi-cli
ARDUINO_CLI_PATH=/usr/local/bin/arduino-cli
QEMU_PATH=/usr/bin/qemu-system-x86_64

# Pastas
TASK_INBOX=./inbox
TASK_PROCESSING=./processing  
TASK_DONE=./done
TASK_FAILED=./failed

# Segurança (opcional)
API_KEY=sua_chave_secreta
JWT_SECRET=sua_chave_jwt
```

## 🚀 Scripts de Instalação

### install_dependencies.sh (Linux/Mac)
```bash
#!/bin/bash
# Instalar dependências Python
pip install -r requirements.txt

# Instalar Playwright browsers
playwright install

# Instalar Node.js dependencies  
cd frontend && yarn install

# Criar diretórios necessários
mkdir -p inbox processing done failed logs temp uploads

# Configurar permissões
chmod +x scripts/*.sh
```

### install_dependencies.bat (Windows)
```bat
@echo off
# Instalar dependências Python
pip install -r requirements.txt

# Instalar Playwright browsers
playwright install

# Instalar Node.js dependencies
cd frontend
yarn install
cd ..

# Criar diretórios necessários
mkdir inbox processing done failed logs temp uploads
```

## 📊 Hardware Recomendado

### Mínimo
- **CPU**: 4 cores, 2.5GHz
- **RAM**: 8GB DDR4
- **Storage**: 50GB SSD livre
- **GPU**: Integrada (para testes básicos)

### Recomendado (RTX 3070 Setup)
- **CPU**: Intel Xeon ou AMD Ryzen 7+
- **RAM**: 16GB+ DDR4
- **Storage**: 100GB+ NVMe SSD
- **GPU**: RTX 3070 (para aceleração CUDA)

### Configuração CUDA (RTX 3070)
```bash
# NVIDIA CUDA Toolkit
# Download: https://developer.nvidia.com/cuda-downloads

# PyTorch com CUDA
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# TensorRT (opcional para otimização)
pip install nvidia-tensorrt
```

## 🔍 Verificação de Instalação

### Script de Teste
```python
# test_environment.py
import subprocess
import sys

def test_dependencies():
    tests = {
        'Python': lambda: sys.version,
        'Ollama': lambda: subprocess.check_output(['ollama', '--version']),
        'Docker': lambda: subprocess.check_output(['docker', '--version']),
        'Node.js': lambda: subprocess.check_output(['node', '--version']),
        'Playwright': lambda: subprocess.check_output(['playwright', '--version']),
    }
    
    for name, test in tests.items():
        try:
            result = test()
            print(f"✅ {name}: OK")
        except Exception as e:
            print(f"❌ {name}: {e}")

if __name__ == "__main__":
    test_environment()
```

Execute `python test_environment.py` para verificar se tudo está instalado corretamente.