# Plugin LUZ Fraterna para UMod

## Descrição
Plugin para servidores Rust que cria um evento temporário onde equipamentos elétricos passam a permitir conexões especiais. Durante o evento, apenas divisores especiais garantem energia estável, caso contrário ocorre oscilação elétrica automática.

## Funcionalidades

### 🔌 Sistema Elétrico Especial
- **Divisores Especiais**: Únicos que permitem energia estável durante o evento
- **Oscilação Automática**: Divisores comuns causam oscilação elétrica a cada 10 minutos
- **Mensagem Flutuante**: Aviso permanente quando olhar para instalação incorreta
- **Conexões Protegidas**: Nas caixas de energia da estrada, apenas divisores especiais funcionam

### ⚡ Sistema de Oscilação
- **Intervalo Configurável**: Padrão de 10 minutos entre oscilações
- **Ciclos de Punição**: 3 ciclos de desligar 3s e ligar 2s
- **Tempo Personalizável**: Todos os tempos são configuráveis no arquivo de config

### 🎒 Geração de Itens
- **Substituição de Containers**: Destrói e recria caixas/barris com itens especiais
- **Itens Únicos**: Divisores e escadas especiais gerados automaticamente
- **Tipos Configuráveis**: Lista de containers que recebem itens especiais

### 🪜 Escadas Especiais
- **Acesso Temporário**: Permite subir em postes apenas durante o evento
- **Remoção Automática**: Todas as escadas somem ao final do evento
- **Proteção Anti-Queda**: Escadas especiais não caem por falta de suporte

## Comandos

### Para Administradores
```
/luzfraterna start  - Inicia o evento
/luzfraterna stop   - Para o evento
/luzfraterna status - Mostra status atual
/luzfraterna config - Exibe configurações
/luzfraterna reload - Recarrega configurações
/lf                 - Atalho para todos os comandos acima
```

**Permissão necessária:** `luzfraterna.admin`

## Configuração

O arquivo `config/LuzFraterna.json` é criado automaticamente com as seguintes opções:

```json
{
  "EventEnabled": false,
  "EventDurationMinutes": 60,
  "OscillationIntervalMinutes": 10,
  "OscillationOffSeconds": 3,
  "OscillationOnSeconds": 2,
  "OscillationCycles": 3,
  "FloatingMessageText": "Sua energia é GATO ⚠️ Corrija para não ter oscilação!",
  "FloatingMessageDuration": 5.0,
  "AutoStartEvent": false,
  "AllowedContainerTypes": [
    "crate_normal",
    "crate_elite", 
    "loot_barrel_1",
    "loot_barrel_2",
    "oil_barrel"
  ],
  "SpecialItemsPerContainer": 3
}
```

### Opções de Configuração

| Opção | Descrição | Padrão |
|-------|-----------|---------|
| `EventEnabled` | Habilita/desabilita o plugin | `false` |
| `EventDurationMinutes` | Duração do evento em minutos | `60` |
| `OscillationIntervalMinutes` | Intervalo entre oscilações em minutos | `10` |
| `OscillationOffSeconds` | Tempo desligado durante oscilação | `3` |
| `OscillationOnSeconds` | Tempo ligado durante oscilação | `2` |
| `OscillationCycles` | Número de ciclos de oscilação | `3` |
| `FloatingMessageText` | Texto da mensagem flutuante | `"Sua energia é GATO ⚠️ Corrija para não ter oscilação!"` |
| `FloatingMessageDuration` | Duração da mensagem flutuante | `5.0` |
| `AutoStartEvent` | Inicia evento automaticamente ao carregar | `false` |
| `AllowedContainerTypes` | Tipos de containers que recebem itens especiais | Lista padrão |
| `SpecialItemsPerContainer` | Quantidade de itens especiais por container | `3` |

## Instalação

1. **Baixe o arquivo**: `LuzFraterna.cs`
2. **Coloque na pasta**: `oxide/plugins/LuzFraterna.cs`
3. **Recarregue o plugin**: `oxide.reload LuzFraterna`
4. **Configure as permissões**: `oxide.grant group admin luzfraterna.admin`

## Correções Implementadas

### ✅ Problemas Corrigidos
- **Oscilação Elétrica**: Sistema completamente reescrito com timers adequados
- **Mensagem Flutuante**: Aparece sempre que olhar para divisor comum em poste
- **Geração de Itens**: Containers são destruídos e recriados corretamente
- **Escadas Especiais**: Removidas automaticamente após o evento
- **Performance**: Código otimizado com limpeza adequada de timers

### 🔧 Melhorias Técnicas
- **Modular**: Código organizado em regiões lógicas
- **Configurável**: Todas opções disponíveis em config
- **Performático**: Gerenciamento eficiente de timers e recursos
- **Robusto**: Verificações de segurança e limpeza automática

## Suporte

Para suporte, dúvidas ou reportar bugs, entre em contato com o desenvolvedor.

## Versão
**1.0.0** - Versão inicial completa com todas as funcionalidades