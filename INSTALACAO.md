# 📋 Instruções de Instalação - Plugin LUZ Fraterna

## Pré-requisitos
- Servidor Rust com UMod/Oxide instalado
- Acesso administrativo ao servidor
- Plugin gerenciador de permissões (geralmente incluído no UMod)

## Instalação Passo a Passo

### 1. 📁 Preparar Arquivos
```bash
# Localize a pasta do seu servidor Rust
cd /caminho/para/seu/servidor/rust

# Navegue para a pasta de plugins
cd oxide/plugins
```

### 2. 📄 Instalar o Plugin
1. **Copie o arquivo `LuzFraterna.cs`** para a pasta `oxide/plugins/`
2. **Verifique se o arquivo está no local correto:**
   ```
   oxide/plugins/LuzFraterna.cs
   ```

### 3. 🔄 Carregar o Plugin
Execute no console do servidor:
```
oxide.reload LuzFraterna
```

Ou reinicie o servidor para carregar automaticamente.

### 4. 🔑 Configurar Permissões
```bash
# Dar permissão aos administradores
oxide.grant group admin luzfraterna.admin

# Ou dar permissão a um jogador específico
oxide.grant user "76561198XXXXXXXXX" luzfraterna.admin
```

### 5. ⚙️ Configuração Inicial
O arquivo de configuração será criado automaticamente em:
```
oxide/config/LuzFraterna.json
```

**Exemplo de configuração personalizada:**
```json
{
  "EventEnabled": true,
  "EventDurationMinutes": 120,
  "OscillationIntervalMinutes": 5,
  "OscillationOffSeconds": 5,
  "OscillationOnSeconds": 3,
  "OscillationCycles": 5,
  "FloatingMessageText": "⚠️ INSTALAÇÃO IRREGULAR! Use divisor especial!",
  "FloatingMessageDuration": 8.0,
  "AutoStartEvent": true,
  "AllowedContainerTypes": [
    "crate_normal",
    "crate_elite", 
    "loot_barrel_1",
    "loot_barrel_2",
    "oil_barrel",
    "crate_underwater_basic"
  ],
  "SpecialItemsPerContainer": 5
}
```

## Verificação da Instalação

### 1. ✅ Testar Comandos
No chat do jogo (como admin):
```
/lf status
```
Deve retornar: `Status do evento: INATIVO`

### 2. ✅ Iniciar Evento de Teste
```
/lf start
```
Deve aparecer a mensagem: `🔌 EVENTO LUZ FRATERNA INICIADO! 🔌`

### 3. ✅ Verificar Configuração
```
/lf config
```
Deve mostrar as configurações atuais.

## Comandos de Gerenciamento

### Para Administradores
| Comando | Descrição |
|---------|-----------|
| `/lf start` | Inicia o evento LUZ Fraterna |
| `/lf stop` | Para o evento em andamento |
| `/lf status` | Mostra status atual do evento |
| `/lf config` | Exibe configurações atuais |
| `/lf reload` | Recarrega configurações do arquivo |

### Comandos do Console
| Comando Console | Descrição |
|-----------------|-----------|
| `oxide.reload LuzFraterna` | Recarrega o plugin |
| `oxide.unload LuzFraterna` | Descarrega o plugin |
| `oxide.grant group admin luzfraterna.admin` | Concede permissão |

## Solução de Problemas

### ❌ Plugin não carrega
**Sintomas:** Comando `/lf` não funciona
**Soluções:**
1. Verificar se o arquivo está em `oxide/plugins/LuzFraterna.cs`
2. Verificar logs do servidor para erros de compilação
3. Recarregar: `oxide.reload LuzFraterna`

### ❌ Comandos não funcionam
**Sintomas:** "Você não tem permissão"
**Soluções:**
1. Verificar permissões: `oxide.show group admin`
2. Conceder permissão: `oxide.grant group admin luzfraterna.admin`
3. Ou conceder a usuário específico

### ❌ Configuração não carrega
**Sintomas:** Valores padrão sempre ativados
**Soluções:**
1. Verificar se arquivo existe em `oxide/config/LuzFraterna.json`
2. Validar JSON (use validador online)
3. Recarregar config: `/lf reload`

### ❌ Oscilação não funciona
**Sintomas:** Energia não oscila com divisores comuns
**Soluções:**
1. Verificar se evento está ativo: `/lf status`
2. Aguardar tempo configurado em `OscillationIntervalMinutes`
3. Verificar se divisor não é especial

## Logs e Debug

### Localização dos Logs
```
oxide/logs/
```

### Verificar Carregamento
Procure por mensagens como:
```
[INFO] LuzFraterna plugin loaded successfully
[INFO] Evento LUZ Fraterna iniciado!
```

### Debug de Oscilação
Para testar rapidamente, configure temporariamente:
```json
{
  "OscillationIntervalMinutes": 1,
  "OscillationCycles": 1
}
```

## Atualização do Plugin

1. **Backup da configuração:**
   ```bash
   cp oxide/config/LuzFraterna.json oxide/config/LuzFraterna.json.backup
   ```

2. **Descarregar plugin atual:**
   ```
   oxide.unload LuzFraterna
   ```

3. **Substituir arquivo:**
   ```bash
   cp LuzFraterna.cs oxide/plugins/LuzFraterna.cs
   ```

4. **Recarregar:**
   ```
   oxide.reload LuzFraterna
   ```

## Desinstalação

1. **Parar evento ativo:**
   ```
   /lf stop
   ```

2. **Descarregar plugin:**
   ```
   oxide.unload LuzFraterna
   ```

3. **Remover arquivos:**
   ```bash
   rm oxide/plugins/LuzFraterna.cs
   rm oxide/config/LuzFraterna.json
   ```

## Suporte Técnico

Se encontrar problemas não listados aqui:

1. **Verificar logs** em `oxide/logs/`
2. **Testar com configuração mínima**
3. **Verificar compatibilidade** com outros plugins
4. **Reportar bug** com logs detalhados

---

**🎮 Divirta-se com o Plugin LUZ Fraterna!**