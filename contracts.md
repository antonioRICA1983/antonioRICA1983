# Contratos de API - IA Assistant

## Estrutura Atual com Mock Data

### Frontend Mock Implementation
- **mockData.js**: Contém dados simulados para modelos, projetos, chats e análises
- **ChatInterface**: Interface de chat com upload, drag & drop, cola de imagens
- **Sidebar**: Seleção de projetos, chats e modelos de IA

## API Contracts para Backend

### 1. Modelos de IA
```
GET /api/models
Response: [
  {
    id: string,
    name: string,
    provider: string,
    description: string,
    capabilities: string[] // ['text', 'vision', 'search']
  }
]
```

### 2. Projetos
```
GET /api/projects
POST /api/projects { name: string, description?: string }
PUT /api/projects/{id} { name: string, description?: string }
DELETE /api/projects/{id}
```

### 3. Chats/Conversas
```
GET /api/projects/{projectId}/chats
POST /api/projects/{projectId}/chats { title: string }
GET /api/chats/{chatId}/messages
DELETE /api/chats/{chatId}
```

### 4. Mensagens e IA Processing
```
POST /api/chats/{chatId}/messages
Body: {
  content: string,
  attachments?: File[],
  model_id: string
}

Response: {
  user_message: Message,
  ai_response: Message,
  search_results?: SearchResult[],
  image_analysis?: ImageAnalysis
}
```

### 5. Upload de Arquivos
```
POST /api/upload
Body: FormData with files
Response: { 
  file_id: string, 
  url: string, 
  type: string,
  name: string 
}
```

### 6. Integração com Ollama (Futuro)
```
POST /api/ai/generate
Body: {
  model: string,
  prompt: string,
  images?: string[], // base64 or file URLs
  search_web?: boolean,
  search_query?: string
}
```

### 7. Pesquisa Web (Integração Futura)
```
POST /api/search
Body: {
  query: string,
  engine: 'duckduckgo' | 'bing' | 'google',
  max_results: number,
  lang?: string
}
```

## Dados Mock para Substituir

### mockData.js - Substitutions:
1. **mockModels**: Substituir por chamada real ao Ollama API
2. **mockProjects**: Substituir por banco de dados MongoDB
3. **mockChats**: Substituir por mensagens do banco
4. **mockWebSearchResults**: Substituir por APIs reais de pesquisa
5. **mockImageAnalysis**: Substituir por análise via modelo LLaVA

## Integração Frontend-Backend

### Frontend Changes Needed:
1. Remover imports de mockData.js
2. Substituir dados mock por calls para API endpoints
3. Implementar error handling para calls reais
4. Adicionar loading states para operações async

### Backend Implementation:
1. MongoDB models para Projects, Chats, Messages
2. File upload handling com storage persistente
3. Integração com Ollama local
4. Integração com APIs de pesquisa (DuckDuckGo, Bing, Google)
5. Sistema de sessões e autenticação (opcional)

## Fluxo de Integração

1. **Chat Message Flow**:
   - User envia mensagem → Frontend
   - Upload de arquivos se houver → Backend storage
   - Envio para API → Backend processa
   - Determinação se precisa de pesquisa web → APIs externas
   - Processamento via Ollama → Modelo local
   - Análise de imagens se houver → Modelo LLaVA
   - Response formatada → Frontend display

2. **Web Search Integration**:
   - IA detecta necessidade de pesquisa → Backend
   - Escolha do engine (DuckDuckGo/Bing/Google) → Config
   - Pesquisa e parsing dos resultados → Backend
   - Integração da pesquisa na resposta → Ollama prompt
   - Response com fontes citadas → Frontend

3. **Image Analysis Flow**:
   - Upload/cola de imagem → Frontend
   - Storage e preprocessing → Backend
   - Análise via LLaVA/visão computacional → Ollama
   - Results integrados na conversa → Frontend

## Hardware Configuration (Futuro)
- RTX 3070: Configuração para CUDA/GPU acceleration
- 16GB RAM: Otimização para modelos grandes
- Xeon CPU: Configuração para processamento paralelo