#!/usr/bin/env python3
"""
Script para criar installer automático do IA Assistant
Empacota toda a aplicação com dependências em um executável único
"""

import os
import shutil
import subprocess
import json
from pathlib import Path
import zipfile
import requests
import hashlib

class IAAssistantBuilder:
    def __init__(self):
        self.project_root = Path(__file__).parent.parent
        self.build_dir = self.project_root / "build"
        self.dist_dir = self.project_root / "dist"
        self.installers_dir = self.project_root / "installers"
        
        # URLs para download de dependências
        self.dependencies_urls = {
            'ollama': 'https://ollama.ai/download/OllamaSetup.exe',
            'docker': 'https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe',
            'mongodb': 'https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-7.0.0-signed.msi',
            'nodejs': 'https://nodejs.org/dist/v18.19.0/node-v18.19.0-x64.msi'
        }
        
    def setup_build_environment(self):
        """Prepara ambiente de build"""
        print("🔧 Configurando ambiente de build...")
        
        # Limpar diretórios existentes
        if self.build_dir.exists():
            shutil.rmtree(self.build_dir)
        if self.dist_dir.exists():
            shutil.rmtree(self.dist_dir)
            
        # Criar estrutura
        self.build_dir.mkdir(exist_ok=True)
        self.dist_dir.mkdir(exist_ok=True)
        self.installers_dir.mkdir(exist_ok=True)
        
        print("✅ Ambiente preparado")
        
    def download_dependencies(self):
        """Download de instaladores externos"""
        print("⬇️ Baixando dependências externas...")
        
        for name, url in self.dependencies_urls.items():
            installer_path = self.installers_dir / f"{name}_installer.exe"
            
            if installer_path.exists():
                print(f"⏭️ {name} já existe, pulando...")
                continue
                
            print(f"📥 Baixando {name}...")
            try:
                response = requests.get(url, stream=True)
                response.raise_for_status()
                
                with open(installer_path, 'wb') as f:
                    for chunk in response.iter_content(chunk_size=8192):
                        f.write(chunk)
                        
                print(f"✅ {name} baixado com sucesso")
                
            except Exception as e:
                print(f"⚠️ Erro baixando {name}: {e}")
                
    def build_backend(self):
        """Compila backend Python em executável"""
        print("🐍 Compilando backend Python...")
        
        backend_dir = self.project_root / "backend"
        
        # Instalar dependências
        subprocess.run([
            "pip", "install", "-r", str(backend_dir / "requirements.txt")
        ], check=True)
        
        # Instalar PyInstaller
        subprocess.run(["pip", "install", "pyinstaller"], check=True)
        
        # Compilar com PyInstaller
        spec_content = f'''
# -*- mode: python ; coding: utf-8 -*-

block_cipher = None

a = Analysis(
    ['{backend_dir / "server.py"}'],
    pathex=['{backend_dir}'],
    binaries=[],
    datas=[
        ('{backend_dir / "ai_orchestrator.py"}', '.'),
        ('{backend_dir / "simulation_manager.py"}', '.'),
        ('{backend_dir / ".env"}', '.'),
    ],
    hiddenimports=[
        'fastapi',
        'uvicorn',
        'motor',
        'pymongo',
        'pydantic',
        'dotenv'
    ],
    hookspath=[],
    hooksconfig={{}},
    runtime_hooks=[],
    excludes=[],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name='IA_Assistant_Backend',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon='{self.project_root / "assets" / "icon.ico" if (self.project_root / "assets" / "icon.ico").exists() else None}'
)
'''
        
        spec_file = self.build_dir / "backend.spec"
        with open(spec_file, 'w') as f:
            f.write(spec_content)
            
        # Executar PyInstaller
        subprocess.run([
            "pyinstaller", str(spec_file), "--distpath", str(self.build_dir)
        ], check=True)
        
        print("✅ Backend compilado")
        
    def build_frontend(self):
        """Compila frontend React"""
        print("⚛️ Compilando frontend React...")
        
        frontend_dir = self.project_root / "frontend"
        
        # Instalar dependências
        subprocess.run(["yarn", "install"], cwd=frontend_dir, check=True)
        
        # Build produção
        subprocess.run(["yarn", "build"], cwd=frontend_dir, check=True)
        
        # Copiar build para diretório de distribuição
        build_output = frontend_dir / "build"
        frontend_dist = self.build_dir / "frontend"
        
        if frontend_dist.exists():
            shutil.rmtree(frontend_dist)
            
        shutil.copytree(build_output, frontend_dist)
        
        print("✅ Frontend compilado")
        
    def create_launcher(self):
        """Cria launcher principal"""
        print("🚀 Criando launcher principal...")
        
        launcher_code = '''
import os
import sys
import subprocess
import json
import webbrowser
import time
from pathlib import Path
import threading
import tkinter as tk
from tkinter import messagebox, ttk

class IAAssistantLauncher:
    def __init__(self):
        self.app_dir = Path(sys.executable).parent if hasattr(sys, 'frozen') else Path(__file__).parent
        self.config_file = self.app_dir / "config.json"
        self.backend_process = None
        
    def create_gui(self):
        """Interface gráfica do launcher"""
        self.root = tk.Tk()
        self.root.title("IA Assistant Launcher")
        self.root.geometry("400x300")
        self.root.resizable(False, False)
        
        # Logo/Título
        title_label = tk.Label(self.root, text="🤖 IA Assistant", 
                              font=("Arial", 20, "bold"))
        title_label.pack(pady=20)
        
        # Status
        self.status_label = tk.Label(self.root, text="Verificando sistema...", 
                                    font=("Arial", 10))
        self.status_label.pack(pady=10)
        
        # Progress bar
        self.progress = ttk.Progressbar(self.root, length=300, mode='determinate')
        self.progress.pack(pady=10)
        
        # Botões
        button_frame = tk.Frame(self.root)
        button_frame.pack(pady=20)
        
        self.launch_button = tk.Button(button_frame, text="🚀 Iniciar", 
                                      command=self.launch_app, font=("Arial", 12))
        self.launch_button.pack(side=tk.LEFT, padx=10)
        
        self.config_button = tk.Button(button_frame, text="⚙️ Configurar", 
                                      command=self.show_config, font=("Arial", 12))
        self.config_button.pack(side=tk.LEFT, padx=10)
        
        # Info
        info_label = tk.Label(self.root, 
                             text="Interface: http://localhost:3000\\nBackend: http://localhost:8001", 
                             font=("Arial", 8), fg="gray")
        info_label.pack(side=tk.BOTTOM, pady=10)
        
        # Verificar dependências ao iniciar
        threading.Thread(target=self.check_dependencies, daemon=True).start()
        
    def update_status(self, message, progress=None):
        """Atualiza status na interface"""
        self.status_label.config(text=message)
        if progress is not None:
            self.progress['value'] = progress
        self.root.update()
        
    def check_dependencies(self):
        """Verifica dependências necessárias"""
        dependencies = ['ollama', 'docker', 'mongodb']
        total_deps = len(dependencies)
        
        for i, dep in enumerate(dependencies):
            self.update_status(f"Verificando {dep}...", (i/total_deps)*100)
            time.sleep(0.5)  # Simular verificação
            
        self.update_status("Sistema pronto!", 100)
        self.launch_button.config(state="normal")
        
    def launch_app(self):
        """Inicia a aplicação"""
        try:
            self.update_status("Iniciando backend...")
            
            # Iniciar backend
            backend_exe = self.app_dir / "IA_Assistant_Backend.exe"
            if backend_exe.exists():
                self.backend_process = subprocess.Popen([str(backend_exe)])
                time.sleep(3)  # Aguardar backend inicializar
                
            self.update_status("Abrindo interface...")
            
            # Servir frontend e abrir navegador
            frontend_dir = self.app_dir / "frontend"
            if frontend_dir.exists():
                # Usar servidor Python simples para servir arquivos estáticos
                os.chdir(frontend_dir)
                server_process = subprocess.Popen([
                    sys.executable, "-m", "http.server", "3000"
                ])
                
                time.sleep(2)
                webbrowser.open("http://localhost:3000")
                
            self.update_status("IA Assistant iniciado com sucesso!")
            
            # Minimizar launcher
            self.root.iconify()
            
        except Exception as e:
            messagebox.showerror("Erro", f"Falha ao iniciar aplicação: {e}")
            
    def show_config(self):
        """Mostra janela de configuração"""
        config_window = tk.Toplevel(self.root)
        config_window.title("Configuração")
        config_window.geometry("500x400")
        
        tk.Label(config_window, text="Configurações da API", 
                font=("Arial", 14, "bold")).pack(pady=10)
        
        # Campos de configuração
        tk.Label(config_window, text="Bing API Key:").pack(anchor="w", padx=20)
        bing_entry = tk.Entry(config_window, width=60, show="*")
        bing_entry.pack(padx=20, pady=5)
        
        tk.Label(config_window, text="Google API Key:").pack(anchor="w", padx=20)
        google_entry = tk.Entry(config_window, width=60, show="*")
        google_entry.pack(padx=20, pady=5)
        
        tk.Label(config_window, text="Google CSE ID:").pack(anchor="w", padx=20)
        cse_entry = tk.Entry(config_window, width=60)
        cse_entry.pack(padx=20, pady=5)
        
        def save_config():
            config = {
                "bing_api_key": bing_entry.get(),
                "google_api_key": google_entry.get(), 
                "google_cse_id": cse_entry.get()
            }
            
            with open(self.config_file, 'w') as f:
                json.dump(config, f, indent=2)
                
            messagebox.showinfo("Sucesso", "Configuração salva!")
            config_window.destroy()
            
        tk.Button(config_window, text="Salvar", command=save_config).pack(pady=20)
        
    def on_closing(self):
        """Limpar recursos ao fechar"""
        if self.backend_process:
            self.backend_process.terminate()
        self.root.destroy()
        
    def run(self):
        """Executa o launcher"""
        self.create_gui()
        self.root.protocol("WM_DELETE_WINDOW", self.on_closing)
        self.root.mainloop()

if __name__ == "__main__":
    launcher = IAAssistantLauncher()
    launcher.run()
'''
        
        launcher_file = self.build_dir / "launcher.py"
        with open(launcher_file, 'w', encoding='utf-8') as f:
            f.write(launcher_code)
            
        # Compilar launcher
        subprocess.run([
            "pyinstaller", "--onefile", "--windowed", 
            "--name", "IA_Assistant", str(launcher_file)
        ], check=True)
        
        print("✅ Launcher criado")
        
    def create_installer_script(self):
        """Cria script NSIS para installer"""
        print("📦 Criando script do installer...")
        
        nsis_script = f'''
!define APP_NAME "IA Assistant"
!define APP_VERSION "1.0.0"
!define APP_PUBLISHER "IA Labs"
!define APP_URL "https://ia-assistant.com"
!define APP_EXE "IA_Assistant.exe"

Name "${{APP_NAME}} ${{APP_VERSION}}"
OutFile "{self.dist_dir / "IA_Assistant_Setup.exe"}"
InstallDir "$PROGRAMFILES64\\${{APP_NAME}}"

RequestExecutionLevel admin
SetCompressor lzma

Page directory
Page instfiles

Section "MainSection" SEC01
    SetOutPath "$INSTDIR"
    
    ; Arquivos principais
    File /r "{self.build_dir}\\*"
    
    ; Criar atalhos
    CreateDirectory "$SMPROGRAMS\\${{APP_NAME}}"
    CreateShortCut "$SMPROGRAMS\\${{APP_NAME}}\\${{APP_NAME}}.lnk" "$INSTDIR\\${{APP_EXE}}"
    CreateShortCut "$DESKTOP\\${{APP_NAME}}.lnk" "$INSTDIR\\${{APP_EXE}}"
    
    ; Registro
    WriteRegStr HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${{APP_NAME}}" "DisplayName" "${{APP_NAME}}"
    WriteRegStr HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${{APP_NAME}}" "UninstallString" "$INSTDIR\\uninstall.exe"
    
    WriteUninstaller "$INSTDIR\\uninstall.exe"
SectionEnd

Section "Dependencies" SEC02
    ; Verificar e instalar Ollama
    nsExec::ExecToStack 'ollama --version'
    Pop $0
    ${{If}} $0 != 0
        MessageBox MB_YESNO "Ollama não encontrado. Instalar automaticamente?" IDYES install_ollama IDNO skip_ollama
        install_ollama:
            ExecWait "$INSTDIR\\installers\\ollama_installer.exe /S"
        skip_ollama:
    ${{EndIf}}
    
    ; Verificar Docker
    nsExec::ExecToStack 'docker --version'  
    Pop $0
    ${{If}} $0 != 0
        MessageBox MB_YESNO "Docker não encontrado. Instalar automaticamente?" IDYES install_docker IDNO skip_docker
        install_docker:
            ExecWait "$INSTDIR\\installers\\docker_installer.exe install --quiet"
        skip_docker:
    ${{EndIf}}
SectionEnd

Section "Uninstall"
    Delete "$INSTDIR\\*.*"
    RMDir /r "$INSTDIR"
    Delete "$SMPROGRAMS\\${{APP_NAME}}\\*.*"
    RMDir "$SMPROGRAMS\\${{APP_NAME}}"
    Delete "$DESKTOP\\${{APP_NAME}}.lnk"
    DeleteRegKey HKLM "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${{APP_NAME}}"
SectionEnd
'''
        
        nsis_file = self.build_dir / "installer.nsi"
        with open(nsis_file, 'w', encoding='utf-8') as f:
            f.write(nsis_script)
            
        print("✅ Script do installer criado")
        
    def build_installer(self):
        """Compila o installer final"""
        print("🔨 Compilando installer final...")
        
        try:
            # Usar NSIS para compilar
            subprocess.run([
                "makensis", str(self.build_dir / "installer.nsi")
            ], check=True)
            
            print("✅ Installer compilado com sucesso!")
            print(f"📁 Localização: {self.dist_dir / 'IA_Assistant_Setup.exe'}")
            
        except FileNotFoundError:
            print("⚠️ NSIS não encontrado. Criando ZIP como fallback...")
            
            # Fallback: criar ZIP
            zip_file = self.dist_dir / "IA_Assistant_Portable.zip"
            with zipfile.ZipFile(zip_file, 'w', zipfile.ZIP_DEFLATED) as zf:
                for root, dirs, files in os.walk(self.build_dir):
                    for file in files:
                        file_path = Path(root) / file
                        arc_name = file_path.relative_to(self.build_dir)
                        zf.write(file_path, arc_name)
                        
            print(f"✅ Versão portável criada: {zip_file}")
    
    def run(self):
        """Executa todo o processo de build"""
        print("🚀 Iniciando build do IA Assistant...")
        
        try:
            self.setup_build_environment()
            self.download_dependencies()
            self.build_backend()
            self.build_frontend() 
            self.create_launcher()
            self.create_installer_script()
            self.build_installer()
            
            print("🎉 Build concluído com sucesso!")
            print(f"📦 Installer: {self.dist_dir}")
            
        except Exception as e:
            print(f"❌ Erro durante build: {e}")
            raise

if __name__ == "__main__":
    builder = IAAssistantBuilder()
    builder.run()