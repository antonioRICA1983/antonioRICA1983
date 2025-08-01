# 🔧 Máquina de Corte de Fios - Sistema Completo

## 📋 Visão Geral

Sistema completo para controle de máquina de corte de fios usando **ESP32-CYD**, **driver TB6600** e **servo motor de 13kg**. O projeto inclui:

- ✅ **Interface Web moderna** (React + FastAPI)
- ✅ **Interface touchscreen local** no ESP32-CYD
- ✅ **Comunicação Wi-Fi** em tempo real
- ✅ **Controle preciso** de motores sem sensores
- ✅ **Sistema de calibração** avançado

## 🔧 Hardware Necessário

### Componentes Principais
- **ESP32-CYD (ESP32-2432S028R)** - Controlador com display touchscreen 2.8"
- **Driver TB6600** - Para controle do motor de passo
- **Motor de Passo NEMA 17** - Para puxar o fio
- **Servo Motor 13kg** - Para mecanismo de corte
- **Fonte 12V/24V** - Para alimentar motores

### Especificações ESP32-CYD
- **Microcontrolador:** ESP32-WROOM-32
- **Display:** TFT 2.8" (320x240)
- **Touch:** Capacitivo
- **Conectividade:** Wi-Fi integrado
- **GPIOs:** Múltiplas saídas disponíveis

## 🔌 Conexões

### Motor de Passo (TB6600)
```
ESP32-CYD  →  TB6600
GPIO 2     →  PUL+ (Step)
GPIO 4     →  DIR+ (Direction)  
GPIO 5     →  ENA+ (Enable)
GND        →  PUL-, DIR-, ENA-
```

### Servo Motor
```
ESP32-CYD  →  Servo
GPIO 15    →  Sinal (PWM)
5V         →  VCC
GND        →  GND
```

### Alimentação
- **ESP32-CYD:** 5V via USB ou conector
- **TB6600:** 12V-24V (conforme motor)
- **Servo:** 5V-6V

## 💻 Software

### 1. Interface Web (React + FastAPI)

#### Recursos da Interface Web:
- **Dashboard:** Status em tempo real, estatísticas
- **Gerenciamento de Trabalhos:** Criar, executar, monitorar cortes
- **Perfis:** Salvar configurações para trabalhos repetitivos
- **Controle Manual:** Movimentação e teste dos motores
- **Configurações:** Calibração e parâmetros da máquina

#### APIs Disponíveis:
- `GET /api/status` - Status da máquina
- `POST /api/jobs` - Criar novo trabalho
- `GET /api/jobs` - Listar trabalhos
- `POST /api/control` - Enviar comandos
- `GET /api/statistics` - Estatísticas de uso
- `WebSocket /ws/web` - Comunicação em tempo real

### 2. Interface Local (ESP32-CYD)

#### Menus Disponíveis:
- **Menu Principal:** Navegação geral
- **Controle Manual:** Movimentação e corte manual
- **Calibração:** Ajuste de precisão
- **Configurações:** Parâmetros do sistema
- **Status:** Informações de conexão
- **Operação:** Monitoramento de trabalhos

#### Funcionalidades Touch:
- **Navegação intuitiva** por menus
- **Controle de movimento** em tempo real
- **Calibração visual** com feedback
- **Status de conexão** sempre visível

## ⚙️ Configuração

### 1. Configuração do ESP32

#### Bibliotecas Necessárias:
```cpp
#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <TFT_eSPI.h>
#include <AccelStepper.h>
#include <ESP32Servo.h>
#include <Preferences.h>
```

#### Instalação via Arduino IDE:
1. Instale o **ESP32 Board Package**
2. Instale as bibliotecas listadas acima
3. Configure **TFT_eSPI** para ESP32-CYD
4. Faça upload do firmware

### 2. Configuração da Interface Web

#### Instalação:
```bash
# Backend
cd /app/backend
pip install -r requirements.txt

# Frontend  
cd /app/frontend
yarn install
yarn start
```

#### Variáveis de Ambiente:
- **Frontend:** `REACT_APP_BACKEND_URL`
- **Backend:** `MONGO_URL`, `DB_NAME`

## 🎯 Operação

### 1. Processo de Calibração

#### Calibração de Precisão:
1. **Defina comprimento teste** (ex: 100mm)
2. **Execute movimento** via interface
3. **Meça comprimento real** do fio puxado
4. **Ajuste passos/mm** conforme necessário
5. **Repita** até obter precisão desejada

#### Fórmula de Calibração:
```
Novos_Passos_mm = Passos_Atuais × (Comprimento_Desejado / Comprimento_Real)
```

### 2. Criação de Trabalhos

#### Via Interface Web:
1. Acesse **"Trabalhos"**
2. Clique **"Novo Trabalho"**
3. Defina **comprimento** e **quantidade**
4. Execute **automaticamente**

#### Via Interface Local:
1. Menu **"Manual"**
2. Configure **comprimento**
3. Execute **corte direto**

### 3. Perfis de Corte

#### Criação de Perfis:
1. Defina **nome** do perfil
2. Adicione **múltiplos comprimentos**
3. Configure **quantidades**
4. **Salve** para reutilização

#### Execução de Perfis:
- **Um clique** executa todo o perfil
- **Múltiplos trabalhos** criados automaticamente
- **Acompanhamento** em tempo real

## 📊 Monitoramento

### Dashboard Web
- **Status da máquina** (conectada/trabalhando)
- **Posição atual** do motor
- **Estatísticas** de uso
- **Trabalhos recentes**
- **Taxa de sucesso**

### Interface Local
- **Status de conexão** Wi-Fi
- **Posição atual** em mm
- **Estado dos motores**
- **Trabalho atual**

## 🛠️ Manutenção

### Calibração Periódica
- **Verifique precisão** mensalmente
- **Ajuste passos/mm** se necessário
- **Teste com comprimentos conhecidos**

### Configurações Recomendadas
- **Passos/mm:** 80-200 (típico para NEMA 17)
- **Velocidade máxima:** 1000 passos/seg
- **Aceleração:** 500 passos/seg²
- **Ângulo corte:** 90°
- **Ângulo liberação:** 0°

## 🔒 Segurança

### Precauções Importantes
- ⚠️ **Mantenha área livre** ao redor da máquina
- ⚠️ **Teste em baixa velocidade** primeiro
- ⚠️ **Use botão PARAR** em emergências
- ⚠️ **Verifique conexões** antes de operar
- ⚠️ **Não deixe funcionando** sem supervisão

### Recursos de Segurança
- **Parada de emergência** via web e local
- **Limite de velocidade** configurável
- **Timeout de comunicação**
- **Status visual** sempre disponível

## 📈 Expansões Futuras

### Melhorias Possíveis
- **Sensores de fim de curso** para maior precisão
- **Contador de fios** automático
- **Diferentes tipos de corte**
- **Histórico detalhado** de operações
- **Integração com sistemas** externos
- **Controle por voz** ou automação

## 🆘 Solução de Problemas

### Problemas Comuns

#### Motor não se move:
- Verifique **conexões TB6600**
- Confirme **alimentação** do driver
- Teste **configuração de passos**

#### Cortes imprecisos:
- **Recalibre** passos por mm
- Verifique **tensão mecânica**
- Ajuste **velocidade/aceleração**

#### Conexão Wi-Fi falha:
- Verifique **credenciais** no código
- Confirme **alcance do sinal**
- Teste **conexão manual**

#### Interface não responde:
- **Reinicie** ESP32-CYD
- Verifique **servidor web**
- Teste **comunicação WebSocket**

## 📞 Suporte

### Documentação Técnica
- **Código comentado** em português
- **Diagramas de conexão** inclusos
- **Exemplos de uso** práticos

### Recursos Adicionais
- **Vídeos de montagem** (quando disponíveis)
- **Fórum de discussão** da comunidade
- **Atualizações** regulares do firmware

---

## 🎉 Conclusão

Este sistema oferece controle completo e profissional para corte de fios, combinando:
- **Simplicidade de uso** via interfaces intuitivas
- **Precisão de corte** através de calibração avançada
- **Flexibilidade** com perfis personalizáveis
- **Monitoramento** em tempo real
- **Segurança** com controles de emergência

Ideal para **oficinas**, **indústrias pequenas** e **makers** que precisam de cortes precisos e repetitivos de fios de 1mm.