# Sistema de Instalação Automática - IA Assistant

## 🎯 Estratégia de Distribuição

### **Opção 1: Installer Inteligente (RECOMENDADO)**
```
IA_Assistant_Setup.exe (200MB)
├── Core Application (50MB)
│   ├── Python runtime empacotado
│   ├── Node.js runtime empacotado  
│   ├── React build otimizado
│   └── MongoDB portable
├── Auto Installers (150MB)
│   ├── Ollama installer
│   ├── Docker Desktop installer
│   ├── Python dependencies
│   └── Node.js dependencies
└── Configuration Wizard
    ├── Hardware detection (RTX 3070)
    ├── API keys setup
    └── Simulators installation
```

### **Opção 2: Portable Complete (COMPLEXO)**
```
IA_Assistant_Portable.exe (2-3GB)
├── Todos os runtimes empacotados
├── Simuladores inclusos
├── IA models pré-baixados
└── Zero configuração externa
```

### **Opção 3: Cloud + Local (HÍBRIDO)**
```
IA_Assistant_Lite.exe (50MB)
├── Interface local apenas
├── Backend na nuvem
├── Simulações remotas
└── Sync com PC local
```

## ⚙️ Implementação da Opção 1 (Recomendada)

### **Componentes do Installer:**

1. **Core Empacotado (Sempre funciona):**
   - Python 3.11 portable
   - Node.js 18 portable
   - MongoDB Community portable
   - React build estático
   - FastAPI server

2. **Auto-Installers Condicionais:**
   - Ollama (se não instalado)
   - Docker Desktop (se não instalado)
   - NVIDIA CUDA (se RTX detectada)
   - Simuladores específicos

3. **Configuration Wizard:**
   - Detecção automática de hardware
   - Setup de APIs opcionais
   - Teste de conectividade

### **Tecnologias para Empacotamento:**

```bash
# Backend Python -> Executável
pyinstaller --onefile --windowed server.py

# Frontend React -> Build otimizado  
npm run build

# Installer -> NSIS ou Inno Setup
# Incluir detecção automática de dependências
```

## 📦 Estrutura do Installer Automático

### **installer_config.nsi (NSIS Script)**
```nsis
; Detecção automática de sistema
Section "Core Installation"
  ; Instalar core sempre
  SetOutPath $INSTDIR
  File "IA_Assistant_Core.exe"
  File /r "models"
  File /r "frontend"
SectionEnd

Section "Ollama Installation"
  ; Verificar se já está instalado
  IfFileExists "$PROGRAMFILES64\Ollama\ollama.exe" skip_ollama
  ExecWait "ollama_installer.exe /S"
  skip_ollama:
SectionEnd

Section "Docker Installation"  
  ; Verificar Docker
  nsExec::ExecToStack "docker --version"
  Pop $0
  ${If} $0 != 0
    ExecWait "DockerDesktop.exe install --quiet"
  ${EndIf}
SectionEnd

Section "Hardware Configuration"
  ; Detectar RTX 3070
  nsExec::ExecToStack "nvidia-smi"
  Pop $0
  ${If} $0 == 0
    ExecWait "cuda_installer.exe /s"
  ${EndIf}
SectionEnd
```

## 🎮 Launcher Inteligente

### **IA_Assistant_Launcher.exe**
```python
import subprocess
import sys
import os
import requests
from pathlib import Path

class IAAssistantLauncher:
    def __init__(self):
        self.app_dir = Path(__file__).parent
        self.config_file = self.app_dir / "config.json"
        
    def check_dependencies(self):
        """Verifica e instala dependências em falta"""
        checks = {
            'ollama': self.check_ollama(),
            'docker': self.check_docker(),  
            'mongodb': self.check_mongodb(),
            'cuda': self.check_cuda()
        }
        
        missing = [k for k, v in checks.items() if not v]
        
        if missing:
            print(f"Instalando dependências em falta: {missing}")
            self.install_missing(missing)
            
    def check_ollama(self):
        try:
            result = subprocess.run(['ollama', '--version'], 
                                  capture_output=True, text=True)
            return result.returncode == 0
        except:
            return False
            
    def check_docker(self):
        try:
            result = subprocess.run(['docker', '--version'],
                                  capture_output=True, text=True) 
            return result.returncode == 0
        except:
            return False
            
    def install_missing(self, missing):
        """Auto-instala dependências em falta"""
        installers = {
            'ollama': self.app_dir / 'installers' / 'ollama_install.exe',
            'docker': self.app_dir / 'installers' / 'docker_install.exe'
        }
        
        for dep in missing:
            if dep in installers:
                print(f"Instalando {dep}...")
                subprocess.run([str(installers[dep]), '/S'])
                
    def launch_application(self):
        """Inicia a aplicação principal"""
        # Backend
        backend_exe = self.app_dir / 'backend' / 'server.exe'
        backend_proc = subprocess.Popen([str(backend_exe)])
        
        # Frontend  
        frontend_exe = self.app_dir / 'frontend' / 'start.exe'
        subprocess.Popen([str(frontend_exe)])
        
        print("IA Assistant iniciado com sucesso!")
        print("Acesse: http://localhost:3000")
        
    def run(self):
        print("🤖 Iniciando IA Assistant...")
        print("📋 Verificando dependências...")
        
        self.check_dependencies()
        
        print("🚀 Iniciando aplicação...")
        self.launch_application()

if __name__ == "__main__":
    launcher = IAAssistantLauncher()
    launcher.run()
```

## 📊 Comparação de Abordagens

| Método | Tamanho | Complexidade | Dependências | Manutenção |
|--------|---------|--------------|--------------|------------|
| **Installer Inteligente** | 200MB | Média | Auto-detecta | Fácil |
| **Portable Completo** | 2-3GB | Alta | Zero | Difícil |
| **Cloud + Local** | 50MB | Baixa | Internet | Média |

## 🎯 Recomendação Final

### **Para Distribuição Comercial:**
```
IA_Assistant_Setup.exe
├── 🚀 One-click installation  
├── 🔍 Auto-detection de hardware
├── ⚙️ Configuration wizard
├── 📱 Portable quando possível
└── ☁️ Fallback para cloud quando necessário
```

### **Benefícios:**
- ✅ **Usuário final:** Apenas baixar e clicar
- ✅ **Desenvolvedor:** Controle sobre instalação
- ✅ **Manutenção:** Updates automáticos
- ✅ **Compatibilidade:** Funciona em 90%+ dos PCs

### **Limitações Inevitáveis:**
- ⚠️ **APIs externas:** Ainda precisam chaves (Bing/Google)
- ⚠️ **Hardware específico:** RTX 3070 precisa drivers NVIDIA
- ⚠️ **Internet:** Necessária para downloads iniciais de modelos

**Conclusão: SIM, é viável um installer automático que resolve 95% das dependências sozinho!**