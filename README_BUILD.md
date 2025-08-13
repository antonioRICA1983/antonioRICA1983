# 🚀 Build e Distribuição - IA Assistant

## Como Criar o Instalador Automático

### 📋 Pré-requisitos

**Ferramentas Necessárias:**
- Python 3.8+ (com pip)
- Node.js 18+ (com npm/yarn)
- Git
- NSIS (Nullsoft Scriptable Install System) - opcional

**No Windows:**
```bash
# Instalar chocolatey (se não tiver)
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Instalar ferramentas
choco install python nodejs git nsis -y
```

### 🔨 Processo de Build

**Opção 1: Build Automático (Recomendado)**
```bash
# Clone o repositório
git clone <seu-repo>
cd ia-assistant

# Execute o script de build
cd build_scripts
build.bat
```

**Opção 2: Build Manual**
```bash
# 1. Preparar ambiente
python -m venv build_env
build_env\Scripts\activate
pip install -r requirements.txt

# 2. Build backend
cd backend
pip install pyinstaller
pyinstaller --onefile server.py

# 3. Build frontend
cd ../frontend
yarn install
yarn build

# 4. Criar installer
cd ../build_scripts  
python create_installer.py
```

### 📦 Resultados do Build

Após o build, você terá:

```
dist/
├── IA_Assistant_Setup.exe        # Installer completo (200MB)
├── IA_Assistant_Portable.zip     # Versão portável (100MB)
└── checksums.txt                  # Verificação de integridade
```

### 🎯 Tipos de Distribuição

**1. IA_Assistant_Setup.exe (RECOMENDADO)**
- Installer inteligente com wizard
- Auto-detecção de dependências
- Instalação de Ollama, Docker automaticamente
- Configuração de APIs opcional
- Atalhos no desktop e menu iniciar

**2. IA_Assistant_Portable.zip**
- Versão portável (não precisa instalar)
- Ideal para ambientes corporativos
- Executa direto de pasta ou USB
- Dependências precisam estar instaladas

### ⚙️ Configuração do Build

**Arquivo: build_config.json**
```json
{
  "app_name": "IA Assistant",
  "version": "1.0.0",
  "publisher": "IA Labs",
  "include_dependencies": true,
  "auto_download_models": false,
  "installer_type": "nsis",
  "compression_level": "high",
  "languages": ["pt-BR", "en-US"],
  "target_platforms": ["win64", "win32"]
}
```

### 🔧 Personalização

**Mudar Ícone:**
```bash
# Adicionar icon.ico em assets/
assets/icon.ico
```

**Adicionar Modelos Pré-baixados:**
```python
# Em create_installer.py, descomentar:
# self.download_ollama_models()
```

**Configurar Auto-Updates:**
```python
# Adicionar em launcher.py:
def check_for_updates(self):
    # Verificar versão mais recente
    pass
```

### 📊 Tamanhos dos Componentes

| Componente | Tamanho | Descrição |
|------------|---------|-----------|
| Backend compilado | 30MB | FastAPI + dependências |
| Frontend build | 5MB | React otimizado |
| Installers externos | 150MB | Ollama, Docker, etc |
| Runtime Python | 15MB | Python embarcado |
| **Total Installer** | **200MB** | Tudo incluído |

### 🧪 Teste do Installer

**Script de Teste Automático:**
```bash
# build_scripts/test_installer.bat
cd dist
IA_Assistant_Setup.exe /S  # Instalação silenciosa

# Aguardar instalação
timeout 30

# Testar executável
"C:\Program Files\IA Assistant\IA_Assistant.exe" --test

# Cleanup
"C:\Program Files\IA Assistant\uninstall.exe" /S
```

### 🌐 Distribuição

**Upload Automático (CI/CD):**
```yaml
# .github/workflows/build.yml
name: Build and Release
on:
  push:
    tags: ['v*']
    
jobs:
  build-windows:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build Installer
        run: |
          cd build_scripts
          build.bat
      - name: Upload Release
        uses: actions/upload-artifact@v3
        with:
          name: IA_Assistant_Setup
          path: dist/IA_Assistant_Setup.exe
```

### 🐛 Troubleshooting

**Erro: "PyInstaller não encontrado"**
```bash
pip install pyinstaller
```

**Erro: "NSIS não encontrado"**
- Baixar de: https://nsis.sourceforge.io/
- Ou usar fallback ZIP

**Erro: "Yarn não encontrado"**
```bash
npm install -g yarn
```

**Build muito lento:**
- Remover `--upx` do PyInstaller
- Usar SSD para build
- Aumentar RAM disponível

### 📈 Otimizações

**Reduzir Tamanho:**
```python
# Remover dependências desnecessárias
excludes=['matplotlib', 'pandas', 'scipy']

# Usar UPX compressor
upx=True
```

**Acelerar Build:**
```python
# Build incremental
if not backend_changed:
    skip_backend_build()
```

**Melhorar Performance:**
```python
# Compilar com optimizações
python -O -m PyInstaller
```

### 🎉 Resultado Final

Após seguir estes passos, você terá um **instalador profissional** que:

✅ Instala com 1 clique  
✅ Configura tudo automaticamente  
✅ Detecta hardware (RTX 3070)  
✅ Instala dependências necessárias  
✅ Cria atalhos e registra no sistema  
✅ Inclui desinstalador limpo  

**Pronto para distribuir para usuários finais!** 🚀