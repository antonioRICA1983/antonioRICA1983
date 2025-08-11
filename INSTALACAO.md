# 🚀 GUIA DE INSTALAÇÃO - MyRustServer Website

## 📋 PRÉ-REQUISITOS

### ✅ Seu PC precisa ter:
- **Windows 10/11** ou **Ubuntu 22.04+**
- **IP público estático** (não CGNAT)
- **Domínio apontado** para seu IP público
- **Portas 80 e 443 abertas** no roteador e firewall
- **Servidor Rust rodando** com RCON habilitado

---

## 📥 1. DOWNLOAD DOS ARQUIVOS

### Opção A: Download via ZIP
1. Acesse o projeto no ambiente atual
2. Baixe todos os arquivos das pastas:
   - `/app/backend/` (servidor Python)
   - `/app/frontend/` (site React)

### Opção B: Copiar arquivos manualmente
Copie todos os arquivos mostrados neste guia para seu PC.

---

## ⚙️ 2. CONFIGURAÇÃO INICIAL

### 📁 Estrutura no seu PC:
```
C:\myrustserver-website\     (Windows)
/srv/myrustserver-website/   (Linux)
├── backend/
├── frontend/
├── .env
└── README.md
```

---

## 🔧 3. INSTALAÇÃO - WINDOWS

### Passo 1: Instalar dependências
```powershell
# Instalar Python 3.11+
# Baixe de: https://www.python.org/downloads/

# Instalar Node.js 18+
# Baixe de: https://nodejs.org/

# Instalar MongoDB Community
# Baixe de: https://www.mongodb.com/try/download/community
```

### Passo 2: Configurar o projeto
```powershell
# Abrir PowerShell como Administrador
cd C:\myrustserver-website

# Backend
cd backend
pip install -r requirements.txt

# Frontend  
cd ..\frontend
npm install
# ou se preferir yarn:
yarn install
```

### Passo 3: Configurar variáveis de ambiente

Edite o arquivo `backend\.env`:
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="myrustserver_db"
CORS_ORIGINS="*"

# 🔑 CONFIGURE SUAS CHAVES AQUI:
# Steam Web API - Obtenha em: https://steamcommunity.com/dev/apikey
STEAM_API_KEY="SUA_CHAVE_STEAM_AQUI"

# BattleMetrics Token - Obtenha em: https://www.battlemetrics.com/developers
BATTLEMETRICS_TOKEN="SEU_TOKEN_BATTLEMETRICS_AQUI"

# Tebex Secret - Configure em: https://server.tebex.io/settings/webhooks
TEBEX_SECRET="SEU_SECRET_TEBEX_AQUI"

# Discord Webhook - Crie em: Configurações do Servidor > Integrações > Webhooks
DISCORD_WEBHOOK="https://discord.com/api/webhooks/SEU_WEBHOOK_AQUI"

# ⚠️ IMPORTANTE: Configure RCON do seu servidor Rust
RCON_HOST="127.0.0.1"  # IP local do servidor Rust
RCON_PORT="28016"      # Porta RCON (padrão 28016)
RCON_PASSWORD="SUA_SENHA_RCON_AQUI"

# Token de administrador - MUDE ESTE TOKEN!
ADMIN_TOKEN="seu_token_super_seguro_64_caracteres_aqui_change_this_now"

# ✅ CONFIGURE SEU IP E PORTA:
SERVER_IP="SEU_IP_PUBLICO_AQUI"  # Ex: 192.168.1.100
SERVER_PORT="28015"               # Porta do seu servidor Rust
```

### Passo 4: Executar o projeto
```powershell
# Terminal 1 - Backend
cd C:\myrustserver-website\backend
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Terminal 2 - Frontend
cd C:\myrustserver-website\frontend
npm start
# ou: yarn start
```

---

## 🐧 4. INSTALAÇÃO - LINUX (Ubuntu)

### Passo 1: Instalar dependências
```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Python 3.11+
sudo apt install python3 python3-pip python3-venv -y

# Instalar Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs -y

# Instalar MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install mongodb-org -y
sudo systemctl enable mongod
sudo systemctl start mongod
```

### Passo 2: Configurar o projeto
```bash
# Criar diretório
sudo mkdir -p /srv/myrustserver-website
sudo chown $USER:$USER /srv/myrustserver-website
cd /srv/myrustserver-website

# Configurar backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Configurar frontend
cd ../frontend
npm install
```

### Passo 3: Configurar .env (igual ao Windows)

### Passo 4: Criar serviços systemd

**Backend Service:**
```bash
sudo nano /etc/systemd/system/myrustserver-backend.service
```

```ini
[Unit]
Description=MyRustServer Backend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/srv/myrustserver-website/backend
Environment=PATH=/srv/myrustserver-website/backend/venv/bin
ExecStart=/srv/myrustserver-website/backend/venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001
Restart=always

[Install]
WantedBy=multi-user.target
```

**Frontend Service:**
```bash
sudo nano /etc/systemd/system/myrustserver-frontend.service
```

```ini
[Unit]
Description=MyRustServer Frontend
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/srv/myrustserver-website/frontend
Environment=PATH=/usr/bin:/bin
ExecStart=/usr/bin/npm start
Restart=always

[Install]
WantedBy=multi-user.target
```

**Ativar serviços:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable myrustserver-backend
sudo systemctl enable myrustserver-frontend
sudo systemctl start myrustserver-backend
sudo systemctl start myrustserver-frontend
```

---

## 🌐 5. CONFIGURAÇÃO DO PROXY REVERSO (NGINX)

### Instalar Nginx
```bash
# Ubuntu
sudo apt install nginx -y

# Windows - Baixe de: https://nginx.org/en/download.html
```

### Configurar Nginx
```bash
sudo nano /etc/nginx/sites-available/myrustserver
```

```nginx
server {
    listen 80;
    server_name SEU_DOMINIO.COM;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Ativar site:**
```bash
sudo ln -s /etc/nginx/sites-available/myrustserver /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 🔒 6. CONFIGURAR HTTPS COM LET'S ENCRYPT

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obter certificado SSL
sudo certbot --nginx -d SEU_DOMINIO.COM

# Renovação automática
sudo crontab -e
# Adicionar linha:
0 12 * * * /usr/bin/certbot renew --quiet
```

---

## 🎮 7. CONFIGURAÇÃO DO SERVIDOR RUST

### No seu servidor.cfg do Rust:
```cfg
# Habilitar RCON
rcon.web 1
rcon.port 28016
rcon.password "SUA_SENHA_RCON_FORTE_AQUI"
rcon.ip 127.0.0.1

# Configurações do servidor
server.hostname "myrustserver - Sobreviva, Construa, Domine"
server.description "O melhor servidor Rust do Brasil"
server.maxplayers 100
server.worldsize 4000
server.port 28015
```

---

## 🔑 8. OBTER CHAVES DE API

### Steam Web API Key:
1. Acesse: https://steamcommunity.com/dev/apikey
2. Faça login com sua conta Steam
3. Preencha o domínio: `SEU_DOMINIO.COM`
4. Copie a chave gerada

### BattleMetrics Token:
1. Acesse: https://www.battlemetrics.com/developers
2. Crie uma conta
3. Vá em "Personal Access Tokens"
4. Crie um novo token com permissões de leitura

### Discord Webhook:
1. No seu servidor Discord, vá em "Configurações do Servidor"
2. Clique em "Integrações" → "Webhooks"
3. Clique "Criar Webhook"
4. Configure o canal e copie a URL

### Tebex (Loja):
1. Acesse: https://server.tebex.io/
2. Crie uma conta e configure sua loja
3. Vá em "Settings" → "Webhooks"
4. Configure o webhook para: `https://SEU_DOMINIO.COM/api/webhooks/tebex`

---

## ✅ 9. VERIFICAR INSTALAÇÃO

### Teste as URLs:
- `https://SEU_DOMINIO.COM` - Site principal
- `https://SEU_DOMINIO.COM/admin/login` - Login admin
- `https://SEU_DOMINIO.COM/api/health` - Status da API

### Token Admin padrão (MUDE IMEDIATAMENTE):
```
myrustserver_admin_2025_secure_token_64chars_long_please_change_this
```

---

## 🆘 10. SOLUÇÃO DE PROBLEMAS

### Site não carrega:
```bash
# Verificar serviços
sudo systemctl status myrustserver-backend
sudo systemctl status myrustserver-frontend
sudo systemctl status nginx

# Ver logs
sudo journalctl -u myrustserver-backend -f
sudo journalctl -u myrustserver-frontend -f
```

### RCON não funciona:
1. Verifique se o servidor Rust está rodando
2. Confirme `rcon.web 1` no server.cfg
3. Teste RCON manualmente: `telnet 127.0.0.1 28016`

### API não funciona:
1. Verifique se MongoDB está rodando: `sudo systemctl status mongod`
2. Teste a API: `curl http://localhost:8001/api/health`

---

## 🎯 11. FINALIZAÇÃO

### Após tudo configurado:
1. ✅ Site acessível via HTTPS
2. ✅ Admin funcionando com seu token
3. ✅ RCON conectado ao servidor Rust
4. ✅ APIs integradas (Steam, Discord, etc.)
5. ✅ Banco de dados funcionando

**🎉 Seu site do servidor Rust está pronto!**

### Funcionalidades disponíveis:
- ✅ Página inicial com status em tempo real
- ✅ Sistema de players com integração Steam
- ✅ Histórico de wipes automático
- ✅ Sistema de notícias
- ✅ Painel admin completo
- ✅ Console RCON via web
- ✅ Sistema de votação
- ✅ Integração com loja Tebex

---

## 📞 SUPORTE

Se tiver problemas na instalação:
1. Verifique os logs dos serviços
2. Confirme que todas as portas estão abertas
3. Teste cada componente individualmente
4. Verifique se o IP público está correto

**Boa sorte com seu servidor!** 🚀