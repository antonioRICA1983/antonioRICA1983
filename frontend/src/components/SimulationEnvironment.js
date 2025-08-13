import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';
import { 
  Play, 
  Square, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  Cpu,
  Globe,
  Smartphone,
  Zap,
  Settings,
  Monitor,
  Database,
  Code
} from 'lucide-react';

const SimulationEnvironment = ({ isOpen, onClose }) => {
  const [simulators, setSimulators] = useState([]);
  const [runningTasks, setRunningTasks] = useState([]);
  const [taskHistory, setTaskHistory] = useState([]);
  const [selectedSimulator, setSelectedSimulator] = useState(null);

  // Mock simulators data
  const mockSimulators = [
    {
      id: 'wokwi',
      name: 'Wokwi CLI',
      description: 'Simulação de microcontroladores (Arduino, ESP32)',
      icon: <Cpu className="w-5 h-5" />,
      status: 'available',
      capabilities: ['arduino', 'esp32', 'sensors', 'actuators']
    },
    {
      id: 'playwright',
      name: 'Playwright',
      description: 'Testes automatizados para aplicações Web/UI',
      icon: <Globe className="w-5 h-5" />,
      status: 'available',
      capabilities: ['web-testing', 'automation', 'screenshots']
    },
    {
      id: 'docker',
      name: 'Docker',
      description: 'Ambientes isolados para código (Python, Node.js, C++)',
      icon: <Database className="w-5 h-5" />,
      status: 'available',
      capabilities: ['python', 'nodejs', 'cpp', 'isolation']
    },
    {
      id: 'qemu',
      name: 'QEMU',
      description: 'Emulação de sistemas completos e arquiteturas',
      icon: <Monitor className="w-5 h-5" />,
      status: 'available',
      capabilities: ['system-emulation', 'architectures', 'vm']
    },
    {
      id: 'android',
      name: 'Android Emulator',
      description: 'Simulação de dispositivos Android',
      icon: <Smartphone className="w-5 h-5" />,
      status: 'available',
      capabilities: ['android', 'mobile-testing', 'apps']
    },
    {
      id: 'spice',
      name: 'Circuit Simulation',
      description: 'LTspice, KiCad, Ngspice para circuitos eletrônicos',
      icon: <Zap className="w-5 h-5" />,
      status: 'available',
      capabilities: ['circuits', 'pcb', 'analog-simulation']
    }
  ];

  // Mock running tasks
  const mockRunningTasks = [
    {
      id: 'task-1',
      name: 'ESP32 Sensor Test',
      simulator: 'wokwi',
      progress: 75,
      status: 'running',
      startTime: new Date(Date.now() - 30000)
    },
    {
      id: 'task-2',
      name: 'Web Interface Test',
      simulator: 'playwright',
      progress: 100,
      status: 'completed',
      startTime: new Date(Date.now() - 120000)
    }
  ];

  // Mock task history
  const mockTaskHistory = [
    {
      id: 'hist-1',
      name: 'Arduino LED Blink Test',
      simulator: 'wokwi',
      status: 'success',
      duration: '2m 15s',
      completedAt: '2025-01-15 10:30:00',
      results: 'LED blink pattern funcionando corretamente'
    },
    {
      id: 'hist-2',
      name: 'React Component Test',
      simulator: 'playwright',
      status: 'success',
      duration: '1m 45s',
      completedAt: '2025-01-15 10:25:00',
      results: 'Todos os testes de UI passaram'
    },
    {
      id: 'hist-3',
      name: 'Python API Test',
      simulator: 'docker',
      status: 'failed',
      duration: '30s',
      completedAt: '2025-01-15 10:20:00',
      results: 'Erro: Módulo não encontrado - requests'
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setSimulators(mockSimulators);
      setRunningTasks(mockRunningTasks);
      setTaskHistory(mockTaskHistory);
    }
  }, [isOpen]);

  const handleRunSimulation = (simulatorId) => {
    const newTask = {
      id: `task-${Date.now()}`,
      name: `Teste ${simulatorId}`,
      simulator: simulatorId,
      progress: 0,
      status: 'running',
      startTime: new Date()
    };
    
    setRunningTasks(prev => [...prev, newTask]);
    
    // Simulate progress
    const interval = setInterval(() => {
      setRunningTasks(prev => 
        prev.map(task => 
          task.id === newTask.id 
            ? { ...task, progress: Math.min(task.progress + 10, 100) }
            : task
        )
      );
    }, 500);

    setTimeout(() => {
      clearInterval(interval);
      setRunningTasks(prev => 
        prev.map(task => 
          task.id === newTask.id 
            ? { ...task, status: 'completed', progress: 100 }
            : task
        )
      );
    }, 5000);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'running':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'completed':
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'running':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
      case 'success':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <Card className="w-full max-w-6xl mx-4 max-h-[90vh] overflow-hidden">
        <CardHeader className="border-b">
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Ambiente de Simulação e Testes
            </CardTitle>
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <Tabs defaultValue="simulators" className="h-[70vh]">
            <TabsList className="grid w-full grid-cols-4 m-4 mb-0">
              <TabsTrigger value="simulators">Simuladores</TabsTrigger>
              <TabsTrigger value="running">Em Execução</TabsTrigger>
              <TabsTrigger value="history">Histórico</TabsTrigger>
              <TabsTrigger value="config">Configuração</TabsTrigger>
            </TabsList>

            {/* Simulators Tab */}
            <TabsContent value="simulators" className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {simulators.map(simulator => (
                  <Card key={simulator.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {simulator.icon}
                          <div>
                            <CardTitle className="text-lg">{simulator.name}</CardTitle>
                            <p className="text-sm text-slate-600 mt-1">
                              {simulator.description}
                            </p>
                          </div>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={getStatusColor(simulator.status)}
                        >
                          {simulator.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium mb-2">Capacidades:</p>
                          <div className="flex flex-wrap gap-1">
                            {simulator.capabilities.map(cap => (
                              <Badge key={cap} variant="secondary" className="text-xs">
                                {cap}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button 
                          onClick={() => handleRunSimulation(simulator.id)}
                          className="w-full"
                          disabled={simulator.status !== 'available'}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Executar Teste
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Running Tasks Tab */}
            <TabsContent value="running" className="p-4">
              <ScrollArea className="h-[55vh]">
                <div className="space-y-4">
                  {runningTasks.length === 0 ? (
                    <div className="text-center py-12">
                      <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Nenhuma tarefa em execução</p>
                    </div>
                  ) : (
                    runningTasks.map(task => (
                      <Card key={task.id}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              {getStatusIcon(task.status)}
                              <div>
                                <h3 className="font-medium">{task.name}</h3>
                                <p className="text-sm text-gray-600">
                                  Simulador: {task.simulator}
                                </p>
                              </div>
                            </div>
                            <Badge className={getStatusColor(task.status)}>
                              {task.status}
                            </Badge>
                          </div>
                          
                          {task.status === 'running' && (
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Progresso</span>
                                <span>{task.progress}%</span>
                              </div>
                              <Progress value={task.progress} className="w-full" />
                            </div>
                          )}
                          
                          <div className="text-xs text-gray-500 mt-2">
                            Iniciado: {task.startTime.toLocaleTimeString()}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="p-4">
              <ScrollArea className="h-[55vh]">
                <div className="space-y-4">
                  {taskHistory.map(task => (
                    <Card key={task.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(task.status)}
                            <div>
                              <h3 className="font-medium">{task.name}</h3>
                              <p className="text-sm text-gray-600">
                                Simulador: {task.simulator} • Duração: {task.duration}
                              </p>
                            </div>
                          </div>
                          <Badge className={getStatusColor(task.status)}>
                            {task.status}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-gray-700 mb-2">
                          <strong>Resultado:</strong> {task.results}
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          Concluído: {task.completedAt}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Configuration Tab */}
            <TabsContent value="config" className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>APIs Configuradas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>DuckDuckGo Search</span>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        Disponível
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Bing Search API</span>
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Chave Necessária
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Google Custom Search</span>
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        Chave Necessária
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status dos Simuladores</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {mockSimulators.map(sim => (
                      <div key={sim.id} className="flex justify-between items-center">
                        <span>{sim.name}</span>
                        <Badge className={getStatusColor(sim.status)}>
                          {sim.status}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimulationEnvironment;