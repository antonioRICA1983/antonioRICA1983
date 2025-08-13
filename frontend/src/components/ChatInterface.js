import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { 
  Send, 
  Paperclip, 
  Camera, 
  Image as ImageIcon,
  Search,
  Bot,
  User,
  Upload,
  X,
  Loader2
} from 'lucide-react';
import { mockChats, mockImageAnalysis } from '../data/mockData';

const ChatInterface = ({ selectedChat, selectedModel, onUpdateChat }) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  const currentChat = mockChats.find(chat => chat.id === selectedChat);
  const messages = currentChat?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileUpload = (files) => {
    const newFiles = Array.from(files).map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file)
    }));
    setAttachedFiles(prev => [...prev, ...newFiles]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handlePaste = (e) => {
    const items = e.clipboardData.items;
    for (let item of items) {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          handleFileUpload([file]);
        }
      }
    }
  };

  const removeAttachment = (id) => {
    setAttachedFiles(prev => prev.filter(file => file.id !== id));
  };

  const simulateAIResponse = async () => {
    setIsLoading(true);
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let response = '';
    const hasImages = attachedFiles.some(file => file.type.startsWith('image/'));
    const messageText = message.toLowerCase();
    
    if (messageText.includes('pesquis') || messageText.includes('busca')) {
      response = `🔍 **Pesquisando sobre "${message}"...**\n\n**Resultados encontrados:**\n\n**1. Fonte Principal**\n- Informação relevante sobre o tópico\n- Dados atualizados de 2025\n- Análise detalhada\n\n**2. Fonte Secundária**\n- Contexto adicional\n- Estatísticas importantes\n- Tendências identificadas\n\n*Pesquisa realizada via DuckDuckGo, Google e Bing*`;
    } else if (hasImages) {
      response = `🖼️ **Analisando imagem enviada...**\n\n**Elementos identificados:**\n- Componentes eletrônicos\n- Estrutura do circuito\n- Conexões principais\n\n**Análise técnica:**\n- Configuração adequada\n- Possíveis melhorias\n- Recomendações de segurança\n\n*Análise realizada com modelo LLaVA*`;
    } else {
      response = `Entendi sua pergunta: "${message}"\n\nCom base no modelo ${selectedModel?.name || 'selecionado'}, posso ajudar com informações detalhadas sobre este tópico. Precisa de uma pesquisa web específica ou análise de alguma imagem?`;
    }
    
    const newMessage = {
      id: Date.now(),
      type: 'assistant',
      content: response,
      timestamp: new Date().toISOString(),
      searchResults: messageText.includes('pesquis') ? [
        { title: 'Resultado 1', url: '#', snippet: 'Informação encontrada...' },
        { title: 'Resultado 2', url: '#', snippet: 'Dados relevantes...' }
      ] : undefined
    };

    // Simulate updating chat
    if (onUpdateChat && currentChat) {
      const userMessage = {
        id: Date.now() - 1,
        type: 'user',
        content: message,
        timestamp: new Date().toISOString(),
        attachments: attachedFiles.length > 0 ? attachedFiles : undefined
      };
      
      onUpdateChat(currentChat.id, [userMessage, newMessage]);
    }

    setMessage('');
    setAttachedFiles([]);
    setIsLoading(false);
  };

  const handleSendMessage = async () => {
    if (!message.trim() && attachedFiles.length === 0) return;
    await simulateAIResponse();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="text-center space-y-4">
          <Bot className="w-16 h-16 text-slate-400 mx-auto" />
          <div>
            <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300">
              Selecione um chat para começar
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              Escolha uma conversa ou crie uma nova
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="border-b bg-white dark:bg-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
              {currentChat?.title}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs">
                <Bot className="w-3 h-3 mr-1" />
                {selectedModel?.name || 'Modelo não selecionado'}
              </Badge>
              {selectedModel?.capabilities && (
                <div className="flex gap-1">
                  {selectedModel.capabilities.map(cap => (
                    <Badge key={cap} variant="secondary" className="text-xs">
                      {cap === 'vision' ? 'Visão' : cap === 'search' ? 'Pesquisa' : 'Texto'}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6 max-w-4xl mx-auto">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-4 ${msg.type === 'user' ? 'justify-end' : ''}`}
            >
              {msg.type === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              
              <div className={`max-w-3xl ${msg.type === 'user' ? 'order-last' : ''}`}>
                <Card className={msg.type === 'user' ? 'bg-blue-600 text-white' : ''}>
                  <CardContent className="p-4">
                    {msg.image && (
                      <img 
                        src={msg.image} 
                        alt="User uploaded" 
                        className="rounded-lg mb-3 max-w-sm"
                      />
                    )}
                    
                    {msg.attachments && (
                      <div className="mb-3 space-y-2">
                        {msg.attachments.map(file => (
                          <div key={file.id} className="flex items-center gap-2 bg-white/10 rounded p-2">
                            <Paperclip className="w-4 h-4" />
                            <span className="text-sm">{file.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      {msg.content.split('\n').map((line, i) => (
                        <p key={i} className="mb-2 last:mb-0">
                          {line}
                        </p>
                      ))}
                    </div>

                    {msg.searchResults && (
                      <div className="mt-4 space-y-2">
                        <div className="text-sm font-medium flex items-center gap-2">
                          <Search className="w-4 h-4" />
                          Fontes da pesquisa:
                        </div>
                        {msg.searchResults.map((result, i) => (
                          <div key={i} className="text-sm bg-white/10 rounded p-2">
                            <div className="font-medium">{result.title}</div>
                            <div className="text-xs opacity-75">{result.snippet}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
                
                <div className={`text-xs text-slate-500 mt-1 ${msg.type === 'user' ? 'text-right' : ''}`}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
              
              {msg.type === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-white" />
                </div>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processando sua solicitação...</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t bg-white dark:bg-slate-800 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Attached Files */}
          {attachedFiles.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {attachedFiles.map(file => (
                <div key={file.id} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-700 rounded-lg p-2">
                  {file.type.startsWith('image/') ? (
                    <img src={file.url} alt={file.name} className="w-8 h-8 rounded object-cover" />
                  ) : (
                    <Paperclip className="w-4 h-4" />
                  )}
                  <span className="text-sm truncate max-w-32">{file.name}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeAttachment(file.id)}
                    className="w-5 h-5 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Input Form */}
          <div 
            className={`relative border-2 border-dashed rounded-lg transition-colors ${
              dragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-transparent'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex gap-2">
              <div className="flex-1">
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  onPaste={handlePaste}
                  placeholder="Digite sua mensagem, cole imagens (Ctrl+V) ou arraste arquivos..."
                  className="min-h-[60px] resize-none border-0 focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                />
              </div>
              
              <div className="flex flex-col gap-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="*/*"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
                
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                >
                  <Paperclip className="w-4 h-4" />
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={isLoading}
                >
                  <Camera className="w-4 h-4" />
                </Button>
                
                <Button
                  onClick={handleSendMessage}
                  disabled={(!message.trim() && attachedFiles.length === 0) || isLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 mt-2 text-center">
            Pressione Enter para enviar, Shift+Enter para nova linha
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;