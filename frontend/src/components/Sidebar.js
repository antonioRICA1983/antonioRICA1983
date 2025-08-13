import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Plus, 
  MessageSquare, 
  FolderOpen, 
  Search,
  Settings,
  Bot,
  Zap,
  Image as ImageIcon,
  Globe,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { mockProjects, mockChats, mockModels } from '../data/mockData';

const Sidebar = ({ 
  selectedProject, 
  setSelectedProject,
  selectedChat,
  setSelectedChat,
  selectedModel,
  setSelectedModel,
  isCollapsed,
  setIsCollapsed
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);

  const filteredChats = mockChats.filter(chat => 
    chat.projectId === selectedProject && 
    chat.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentProject = mockProjects.find(p => p.id === selectedProject);

  const handleNewProject = () => {
    if (newProjectName.trim()) {
      console.log('Creating project:', newProjectName);
      setNewProjectName('');
      setShowNewProject(false);
    }
  };

  const handleNewChat = () => {
    console.log('Creating new chat in project:', selectedProject);
  };

  if (isCollapsed) {
    return (
      <div className="w-16 border-r bg-slate-50 dark:bg-slate-900 flex flex-col h-full">
        {/* Collapsed Header */}
        <div className="p-3 border-b flex flex-col items-center gap-3">
          <Button 
            size="sm" 
            variant="ghost"
            onClick={() => setIsCollapsed(false)}
            className="w-10 h-10 p-0"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
          <Button size="sm" variant="outline" className="w-10 h-10 p-0">
            <Settings className="w-4 h-4" />
          </Button>
        </div>

        {/* Collapsed Projects */}
        <div className="p-2 space-y-2">
          {mockProjects.map(project => (
            <Button
              key={project.id}
              variant={selectedProject === project.id ? "default" : "ghost"}
              size="sm"
              className="w-10 h-10 p-0"
              onClick={() => setSelectedProject(project.id)}
              title={project.name}
            >
              <FolderOpen className="w-4 h-4" />
            </Button>
          ))}
        </div>

        {/* New Project Button */}
        <div className="p-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="w-10 h-10 p-0"
            onClick={() => setShowNewProject(true)}
            title="Novo Projeto"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Collapsed Chats */}
        {selectedProject && (
          <ScrollArea className="flex-1 px-2">
            <div className="space-y-1">
              {filteredChats.map(chat => (
                <Button
                  key={chat.id}
                  variant={selectedChat === chat.id ? "default" : "ghost"}
                  size="sm"
                  className="w-10 h-10 p-0"
                  onClick={() => setSelectedChat(chat.id)}
                  title={chat.title}
                >
                  <MessageSquare className="w-4 h-4" />
                </Button>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>
    );
  }

  return (
    <div className="w-80 border-r bg-slate-50 dark:bg-slate-900 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-200">
            IA Assistant
          </h1>
          <div className="flex gap-1">
            <Button 
              size="sm" 
              variant="ghost"
              onClick={() => setIsCollapsed(true)}
              className="w-8 h-8 p-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" className="w-8 h-8 p-0">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Model Selection */}
        <Select value={selectedModel?.id} onValueChange={(value) => {
          const model = mockModels.find(m => m.id === value);
          setSelectedModel(model);
        }}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecionar modelo IA" />
          </SelectTrigger>
          <SelectContent>
            {mockModels.map(model => (
              <SelectItem key={model.id} value={model.id}>
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  <div>
                    <div className="font-medium">{model.name}</div>
                    <div className="text-xs text-slate-500">{model.provider}</div>
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedModel && (
          <div className="mt-2 p-2 bg-white dark:bg-slate-800 rounded-lg">
            <div className="text-sm text-slate-600 dark:text-slate-400 mb-1">
              {selectedModel.description}
            </div>
            <div className="flex gap-1 flex-wrap">
              {selectedModel.capabilities.map(cap => (
                <Badge key={cap} variant="secondary" className="text-xs">
                  {cap === 'vision' && <ImageIcon className="w-3 h-3 mr-1" />}
                  {cap === 'search' && <Globe className="w-3 h-3 mr-1" />}
                  {cap === 'text' && <Zap className="w-3 h-3 mr-1" />}
                  {cap === 'vision' ? 'Visão' : cap === 'search' ? 'Pesquisa' : 'Texto'}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Projects Section */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-700 dark:text-slate-300">Projetos</h2>
          <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
            <DialogTrigger asChild>
              <Button size="sm" variant="ghost">
                <Plus className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Projeto</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Nome do projeto"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleNewProject()}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowNewProject(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleNewProject}>
                    Criar Projeto
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-2">
          {mockProjects.map(project => (
            <Button
              key={project.id}
              variant={selectedProject === project.id ? "default" : "ghost"}
              className="w-full justify-start h-auto p-3"
              onClick={() => setSelectedProject(project.id)}
            >
              <div className="flex items-center gap-3 w-full">
                <FolderOpen className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 text-left">
                  <div className="font-medium text-sm">{project.name}</div>
                  <div className="text-xs opacity-75">{project.chatCount} conversas</div>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Chat Search */}
      {selectedProject && (
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300">
              {currentProject?.name}
            </h3>
            <Button size="sm" variant="ghost" onClick={handleNewChat}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar conversas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      )}

      {/* Chat List */}
      {selectedProject && (
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {filteredChats.map(chat => (
              <Button
                key={chat.id}
                variant={selectedChat === chat.id ? "default" : "ghost"}
                className="w-full justify-start h-auto p-3 group"
                onClick={() => setSelectedChat(chat.id)}
              >
                <div className="flex items-center gap-3 w-full">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <div className="flex-1 text-left">
                    <div className="font-medium text-sm truncate">{chat.title}</div>
                    <div className="text-xs opacity-75">
                      {new Date(chat.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                    <Button size="sm" variant="ghost" className="w-6 h-6 p-0">
                      <Edit2 className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="ghost" className="w-6 h-6 p-0 text-red-500">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </Button>
            ))}
            
            {filteredChats.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma conversa encontrada</p>
                <Button size="sm" className="mt-2" onClick={handleNewChat}>
                  Iniciar nova conversa
                </Button>
              </div>
            )}
          </div>
        </ScrollArea>
      )}

      {/* No Project Selected */}
      {!selectedProject && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center text-slate-500">
            <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="mb-3">Selecione um projeto para ver as conversas</p>
            <Button size="sm" onClick={() => setShowNewProject(true)}>
              Criar primeiro projeto
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;