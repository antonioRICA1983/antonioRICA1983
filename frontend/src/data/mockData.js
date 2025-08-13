// Mock data for AI Chat Interface

export const mockModels = [
  {
    id: 'llama-3.1-8b',
    name: 'Llama 3.1 8B',
    provider: 'Ollama',
    description: 'Modelo rápido e eficiente para conversas gerais',
    capabilities: ['text', 'search']
  },
  {
    id: 'llama-3.1-70b',
    name: 'Llama 3.1 70B', 
    provider: 'Ollama',
    description: 'Modelo mais avançado com melhor raciocínio',
    capabilities: ['text', 'search']
  },
  {
    id: 'llava-1.6-vicuna',
    name: 'LLaVA 1.6 Vicuna',
    provider: 'Ollama',
    description: 'Modelo especializado em análise de imagens',
    capabilities: ['text', 'vision', 'search']
  },
  {
    id: 'mistral-7b',
    name: 'Mistral 7B',
    provider: 'Ollama', 
    description: 'Modelo multilíngue otimizado para português',
    capabilities: ['text', 'search']
  }
];

export const mockProjects = [
  {
    id: 'project-1',
    name: 'Pesquisa IoT',
    description: 'Projeto sobre tendências de IoT em 2025',
    createdAt: '2025-01-15',
    chatCount: 8
  },
  {
    id: 'project-2', 
    name: 'Análise de Imagens',
    description: 'Projeto para análise de documentos e fotos',
    createdAt: '2025-01-14',
    chatCount: 12
  },
  {
    id: 'project-3',
    name: 'Pesquisa Acadêmica',
    description: 'Pesquisas sobre tecnologias emergentes',
    createdAt: '2025-01-13',
    chatCount: 15
  }
];

export const mockChats = [
  {
    id: 'chat-1',
    projectId: 'project-1',
    title: 'Tendências IoT 2025',
    createdAt: '2025-01-15T10:30:00',
    messages: [
      {
        id: 'msg-1',
        type: 'user',
        content: 'Pesquise sobre as principais tendências de IoT para 2025',
        timestamp: '2025-01-15T10:30:00'
      },
      {
        id: 'msg-2', 
        type: 'assistant',
        content: '🔍 **Pesquisando sobre tendências IoT 2025...**\n\n**Principais tendências encontradas:**\n\n**1. Edge Computing & AI Integration**\n- Processamento local de dados para reduzir latência\n- IA embarcada em dispositivos IoT\n- Decisões autônomas em tempo real\n\n**2. Sustentabilidade e Eficiência Energética**\n- Sensores de ultra baixo consumo\n- Redes mesh autossustentáveis\n- Monitoramento ambiental inteligente\n\n**3. Segurança Zero Trust**\n- Autenticação contínua de dispositivos\n- Criptografia quântica resistente\n- Blockchain para identidade de dispositivos\n\n**Fontes:** DuckDuckGo, IEEE, Gartner Research',
        timestamp: '2025-01-15T10:30:15',
        searchResults: [
          {
            title: 'IoT Trends 2025 - IEEE',
            url: 'https://ieee.org/iot-2025',
            snippet: 'Edge computing será fundamental...'
          },
          {
            title: 'Gartner IoT Predictions',
            url: 'https://gartner.com/iot-predictions',
            snippet: 'Sustentabilidade como prioridade...'
          }
        ]
      }
    ]
  },
  {
    id: 'chat-2',
    projectId: 'project-2',
    title: 'Análise de Documento',
    createdAt: '2025-01-14T14:20:00',
    messages: [
      {
        id: 'msg-3',
        type: 'user',
        content: 'Analise esta imagem do circuito',
        timestamp: '2025-01-14T14:20:00',
        image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2Y4ZjlmYSIvPjx0ZXh0IHg9IjEwMCIgeT0iNzUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiM2MzY5NzEiPkNpcmN1aXRvIEVsZXRyw7RuaWNvPC90ZXh0Pjwvc3ZnPg=='
      },
      {
        id: 'msg-4',
        type: 'assistant', 
        content: '🖼️ **Analisando imagem do circuito...**\n\n**Identificação dos Componentes:**\n\n**1. Microcontrolador ESP32-S3**\n- Processador dual-core\n- WiFi e Bluetooth integrados\n- Ideal para projetos IoT\n\n**2. Driver Motor TB6600**\n- Controle de motores de passo\n- Suporte a correntes até 4A\n- Microstepping configurável\n\n**3. Sensores de Proximidade**\n- 2 sensores indutivos identificados\n- Detecção sem contato\n- Faixa de operação: 2-10mm\n\n**Recomendações:**\n- Adicionar capacitores de filtragem\n- Verificar isolamento galvânico\n- Considerar proteção ESD\n\n*Análise baseada em padrões visuais e componentes identificados*',
        timestamp: '2025-01-14T14:20:20'
      }
    ]
  }
];

export const mockWebSearchResults = [
  {
    query: 'tendências IoT 2025',
    results: [
      {
        title: 'Top 10 IoT Trends for 2025 - TechCrunch',
        url: 'https://techcrunch.com/iot-trends-2025',
        snippet: 'Edge computing and AI integration leading the way...',
        source: 'duckduckgo'
      },
      {
        title: 'Internet das Coisas: Previsões para 2025',
        url: 'https://cio.com.br/iot-2025',
        snippet: 'Sustentabilidade e eficiência energética como prioridade...',
        source: 'google'
      }
    ]
  }
];

export const mockImageAnalysis = {
  'circuit-image': {
    components: ['ESP32-S3', 'TB6600 Motor Driver', 'Proximity Sensors'],
    description: 'Circuito de controle de motor com sensores de proximidade',
    recommendations: ['Adicionar capacitores de filtragem', 'Verificar isolamento galvânico']
  }
};