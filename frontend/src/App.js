import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { 
  Home, Users, RotateCcw, FileText, Newspaper, ShoppingCart, 
  ThumbsUp, MessageCircle, Wifi, Settings, Play, Copy, 
  QrCode, Activity, Clock, Map, Zap, Shield, Trophy,
  Server, ChevronRight, ExternalLink, User, Calendar,
  Plus, Edit, Trash2, Save, LogIn, LogOut, Terminal,
  Eye, EyeOff
} from 'lucide-react';
import axios from 'axios';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Admin state management
const AdminContext = React.createContext();

const AdminProvider = ({ children }) => {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken') || '');

  const loginAdmin = (token) => {
    setAdminToken(token);
    setIsAdminLoggedIn(true);
    localStorage.setItem('adminToken', token);
  };

  const logoutAdmin = () => {
    setAdminToken('');
    setIsAdminLoggedIn(false);
    localStorage.removeItem('adminToken');
  };

  // Check if token is valid on mount
  useEffect(() => {
    if (adminToken) {
      // Test token validity
      axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      }).then(() => {
        setIsAdminLoggedIn(true);
      }).catch(() => {
        logoutAdmin();
      });
    }
  }, [adminToken]);

  return (
    <AdminContext.Provider value={{ 
      isAdminLoggedIn, 
      adminToken, 
      loginAdmin, 
      logoutAdmin 
    }}>
      {children}
    </AdminContext.Provider>
  );
};

const useAdmin = () => {
  const context = React.useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
};

// Mock data for development
const mockServerStatus = {
  name: "myrustserver",
  ip: "SEU_IP_PUBLICO_AQUI",
  port: "28015",
  players_online: 47,
  max_players: 100,
  map_name: "Procedural Map 4000",
  last_wipe: "2025-01-15",
  next_wipe: "2025-01-29",
  uptime: "3d 12h 45m",
  status: "online"
};

const mockPlayers = [
  { id: "1", steam_id: "76561198123456789", name: "RustWarrior", avatar_url: "https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg", hours_played: 156, kills: 89, deaths: 45, last_seen: new Date() },
  { id: "2", steam_id: "76561198987654321", name: "SurvivalMaster", avatar_url: "https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg", hours_played: 234, kills: 123, deaths: 67, last_seen: new Date() },
  { id: "3", steam_id: "76561198555444333", name: "BuilderPro", avatar_url: "https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg", hours_played: 89, kills: 34, deaths: 28, last_seen: new Date() }
];

const mockNews = [
  { id: "1", title: "Novo Wipe Programado", content: "O próximo wipe será em 29/01/2025. Prepare-se para uma nova aventura!", author: "Admin", created_at: new Date(), published: true },
  { id: "2", title: "Evento PvP Weekend", content: "Durante o fim de semana, haverá eventos especiais de PvP com recompensas únicas!", author: "Admin", created_at: new Date(), published: true },
  { id: "3", title: "Novas Regras do Servidor", content: "Atualizamos algumas regras para melhorar a experiência de todos os jogadores.", author: "Admin", created_at: new Date(), published: true }
];

// Navigation Component
const Navigation = () => {
  const location = useLocation();
  const { isAdminLoggedIn, logoutAdmin } = useAdmin();
  
  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/players', label: 'Players', icon: Users },
    { path: '/wipes', label: 'Wipes', icon: RotateCcw },
    { path: '/rules', label: 'Regras', icon: FileText },
    { path: '/news', label: 'Notícias', icon: Newspaper },
    { path: '/store', label: 'Loja', icon: ShoppingCart },
    { path: '/vote', label: 'Votar', icon: ThumbsUp },
    { path: '/discord', label: 'Discord', icon: MessageCircle },
    { path: '/connect', label: 'Conectar', icon: Wifi }
  ];

  return (
    <nav className="bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <Server className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">myrustserver</span>
          </div>
          
          <div className="hidden md:flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25' 
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            
            {/* Admin button */}
            {isAdminLoggedIn ? (
              <div className="flex items-center space-x-2 ml-4 pl-4 border-l border-gray-700">
                <Link
                  to="/admin"
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    location.pathname.startsWith('/admin')
                      ? 'bg-red-500 text-white shadow-lg shadow-red-500/25' 
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Admin</span>
                </Link>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={logoutAdmin}
                  className="text-gray-400 hover:text-white"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Link
                to="/admin/login"
                className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-gray-300 hover:text-white hover:bg-gray-800 ml-4 pl-4 border-l border-gray-700"
              >
                <LogIn className="w-4 h-4" />
                <span>Admin</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    online: { color: 'bg-green-500', text: 'Online', pulse: true },
    offline: { color: 'bg-red-500', text: 'Offline', pulse: false },
    maintenance: { color: 'bg-yellow-500', text: 'Manutenção', pulse: false }
  };
  
  const config = statusConfig[status] || statusConfig.offline;
  
  return (
    <div className="flex items-center space-x-2">
      <div className={`w-3 h-3 rounded-full ${config.color} ${config.pulse ? 'animate-pulse' : ''}`}></div>
      <span className="text-sm font-medium text-gray-300">{config.text}</span>
    </div>
  );
};

// Home Page
const HomePage = () => {
  const [serverStatus, setServerStatus] = useState(mockServerStatus);
  const [recentNews, setRecentNews] = useState(mockNews.slice(0, 3));

  useEffect(() => {
    fetchServerStatus();
    fetchRecentNews();
  }, []);

  const fetchServerStatus = async () => {
    try {
      const response = await axios.get(`${API}/server/status`);
      setServerStatus(response.data);
    } catch (error) {
      console.error('Erro ao buscar status do servidor:', error);
    }
  };

  const fetchRecentNews = async () => {
    try {
      const response = await axios.get(`${API}/news`);
      setRecentNews(response.data.slice(0, 3));
    } catch (error) {
      console.error('Erro ao buscar notícias:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section */}
      <div className="relative h-[70vh] overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1532865720679-e537bbf76b8e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Njl8MHwxfHNlYXJjaHwxfHxwb3N0LWFwb2NhbHlwdGljfGVufDB8fHx8MTc1NDkzMjcwMHww&ixlib=rb-4.1.0&q=85')`
          }}
        >
          <div className="absolute inset-0 bg-black/60"></div>
        </div>
        
        <div className="relative z-10 h-full flex items-center justify-center">
          <div className="text-center max-w-4xl mx-auto px-4">
            <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tight">
              <span className="text-orange-500">MY</span>RUST<span className="text-orange-500">SERVER</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 font-light">
              Sobreviva, Construa, Domine - O melhor servidor Rust do Brasil
            </p>
            
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6 mb-8">
              <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">
                <StatusBadge status={serverStatus.status} />
              </div>
              <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">
                <Users className="w-4 h-4 text-orange-500" />
                <span className="text-white font-medium">{serverStatus.players_online}/{serverStatus.max_players} Jogadores</span>
              </div>
              <div className="flex items-center space-x-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full">
                <Map className="w-4 h-4 text-orange-500" />
                <span className="text-white font-medium">{serverStatus.map_name}</span>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-4">
              <Link to="/connect">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 text-lg font-semibold shadow-lg shadow-orange-500/25 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/40">
                  <Play className="w-5 h-5 mr-2" />
                  Conectar Agora
                </Button>
              </Link>
              <Link to="/store">
                <Button variant="outline" size="lg" className="border-2 border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white px-8 py-3 text-lg font-semibold transition-all duration-300">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Visitar Loja
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gray-800/80 backdrop-blur-sm border-gray-700 hover:bg-gray-800 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Próximo Wipe</p>
                  <p className="text-2xl font-bold text-white">{serverStatus.next_wipe}</p>
                </div>
                <Calendar className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800/80 backdrop-blur-sm border-gray-700 hover:bg-gray-800 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Uptime</p>
                  <p className="text-2xl font-bold text-white">{serverStatus.uptime}</p>
                </div>
                <Clock className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800/80 backdrop-blur-sm border-gray-700 hover:bg-gray-800 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Players Online</p>
                  <p className="text-2xl font-bold text-white">{serverStatus.players_online}/{serverStatus.max_players}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800/80 backdrop-blur-sm border-gray-700 hover:bg-gray-800 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Server IP</p>
                  <p className="text-2xl font-bold text-white">{serverStatus.ip}:{serverStatus.port}</p>
                </div>
                <Server className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent News */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-white">Últimas Notícias</h2>
          <Link to="/news">
            <Button variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white">
              Ver Todas <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentNews.map((news) => (
            <Card key={news.id} className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800 transition-all duration-300 group">
              <CardHeader>
                <CardTitle className="text-white group-hover:text-orange-500 transition-colors duration-200">{news.title}</CardTitle>
                <CardDescription className="text-gray-400">
                  Por {news.author} • {new Date(news.created_at).toLocaleDateString('pt-BR')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 line-clamp-3">{news.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

// Players Page
const PlayersPage = () => {
  const [players, setPlayers] = useState(mockPlayers);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/players`);
      setPlayers(response.data);
    } catch (error) {
      console.error('Erro ao buscar players:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Players</h1>
          <p className="text-gray-400">Ranking e estatísticas dos jogadores do servidor</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
                  Top Players
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {players.map((player, index) => (
                    <div key={player.id} className="flex items-center space-x-4 p-4 bg-gray-700/40 rounded-lg hover:bg-gray-700/60 transition-colors">
                      <div className="text-2xl font-bold text-gray-400">#{index + 1}</div>
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={player.avatar_url} />
                        <AvatarFallback>{player.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="text-white font-semibold">{player.name}</h3>
                        <p className="text-gray-400 text-sm">Steam ID: {player.steam_id}</p>
                      </div>
                      <div className="text-center">
                        <div className="text-white font-bold">{player.hours_played}h</div>
                        <div className="text-gray-400 text-xs">Jogadas</div>
                      </div>
                      <div className="text-center">
                        <div className="text-green-400 font-bold">{player.kills}</div>
                        <div className="text-gray-400 text-xs">Kills</div>
                      </div>
                      <div className="text-center">
                        <div className="text-red-400 font-bold">{player.deaths}</div>
                        <div className="text-gray-400 text-xs">Deaths</div>
                      </div>
                      <div className="text-center">
                        <div className="text-blue-400 font-bold">{(player.kills / Math.max(player.deaths, 1)).toFixed(2)}</div>
                        <div className="text-gray-400 text-xs">K/D</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-blue-500" />
                  Estatísticas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total de Players</span>
                    <span className="text-white font-semibold">{players.length}</span>
                  </div>
                  <Separator className="bg-gray-700" />
                  <div className="flex justify-between">
                    <span className="text-gray-400">Players Online</span>
                    <span className="text-green-400 font-semibold">47</span>
                  </div>
                  <Separator className="bg-gray-700" />
                  <div className="flex justify-between">
                    <span className="text-gray-400">Média K/D</span>
                    <span className="text-white font-semibold">1.85</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Buscar Player</CardTitle>
              </CardHeader>
              <CardContent>
                <Input 
                  placeholder="Digite o nome do player..."
                  className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                />
                <Button className="w-full mt-4 bg-orange-500 hover:bg-orange-600">
                  <User className="w-4 h-4 mr-2" />
                  Buscar
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// Connect Page
const ConnectPage = () => {
  const serverInfo = {
    ip: "SEU_IP_PUBLICO_AQUI",
    port: "28015",
    connectString: "connect SEU_IP_PUBLICO_AQUI:28015"
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Conectar ao Servidor</h1>
          <p className="text-xl text-gray-400">Junte-se à aventura no myrustserver</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Wifi className="w-5 h-5 mr-2 text-green-500" />
                Informações do Servidor
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-gray-400 text-sm">IP do Servidor</label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input 
                    value={serverInfo.ip} 
                    readOnly 
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                  <Button 
                    size="sm" 
                    onClick={() => copyToClipboard(serverInfo.ip)}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div>
                <label className="text-gray-400 text-sm">Porta</label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input 
                    value={serverInfo.port} 
                    readOnly 
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                  <Button 
                    size="sm" 
                    onClick={() => copyToClipboard(serverInfo.port)}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div>
                <label className="text-gray-400 text-sm">Comando de Conexão</label>
                <div className="flex items-center space-x-2 mt-1">
                  <Input 
                    value={serverInfo.connectString} 
                    readOnly 
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                  <Button 
                    size="sm" 
                    onClick={() => copyToClipboard(serverInfo.connectString)}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <QrCode className="w-5 h-5 mr-2 text-blue-500" />
                QR Code para Conexão
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-white p-4 rounded-lg text-center">
                <div className="w-48 h-48 mx-auto bg-gray-200 rounded-lg flex items-center justify-center">
                  <QrCode className="w-32 h-32 text-gray-400" />
                </div>
                <p className="text-gray-600 text-sm mt-2">Escaneie para conectar</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8 bg-gray-800/60 backdrop-blur-sm border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Como Conectar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">1</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Abra o Rust</h3>
                <p className="text-gray-400 text-sm">Inicie o jogo Rust no seu PC</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">2</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Pressione F1</h3>
                <p className="text-gray-400 text-sm">Abra o console do jogo</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">3</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Cole o Comando</h3>
                <p className="text-gray-400 text-sm">Digite o comando de conexão e pressione Enter</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Store Page
const StorePage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Loja do Servidor</h1>
          <p className="text-xl text-gray-400">Apoie o servidor e obtenha itens exclusivos</p>
        </div>

        <div className="text-center">
          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 max-w-2xl mx-auto">
            <CardContent className="p-12">
              <ShoppingCart className="w-24 h-24 text-orange-500 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-white mb-4">Loja em Desenvolvimento</h2>
              <p className="text-gray-400 mb-6">
                Nossa loja integrada com Tebex estará disponível em breve. 
                Você poderá adquirir kits VIP, itens especiais e muito mais!
              </p>
              <p className="text-sm text-gray-500">
                Configure sua chave TEBEX_SECRET no arquivo .env para ativar a integração
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Vote Page
const VotePage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Vote no Servidor</h1>
          <p className="text-xl text-gray-400">Vote e receba recompensas incríveis!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800/80 transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <ThumbsUp className="w-5 h-5 mr-2 text-green-500" />
                rust-servers.net
              </CardTitle>
              <CardDescription className="text-gray-400">
                Vote e ganhe um kit VIP
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full bg-green-500 hover:bg-green-600 text-white">
                <ExternalLink className="w-4 h-4 mr-2" />
                Votar Agora
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800/80 transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <ThumbsUp className="w-5 h-5 mr-2 text-blue-500" />
                rustservers.gg
              </CardTitle>
              <CardDescription className="text-gray-400">
                Vote e ganhe recursos extras
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">
                <ExternalLink className="w-4 h-4 mr-2" />
                Votar Agora
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800/80 transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
                Recompensas
              </CardTitle>
              <CardDescription className="text-gray-400">
                Veja suas recompensas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-300">
                  <span>Kit VIP</span>
                  <Badge variant="outline" className="text-green-400 border-green-400">Disponível</Badge>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>1000 Wood</span>
                  <Badge variant="outline" className="text-green-400 border-green-400">Disponível</Badge>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>500 Stone</span>
                  <Badge variant="outline" className="text-green-400 border-green-400">Disponível</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-12 bg-gray-800/60 backdrop-blur-sm border-gray-700">
          <CardHeader>
            <CardTitle className="text-white text-center">Como Votar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">1</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Clique em Votar</h3>
                <p className="text-gray-400 text-sm">Escolha um dos sites de votação</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">2</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Preencha os Dados</h3>
                <p className="text-gray-400 text-sm">Digite seu Steam ID</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">3</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Confirme o Voto</h3>
                <p className="text-gray-400 text-sm">Complete o processo de votação</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-xl">4</span>
                </div>
                <h3 className="text-white font-semibold mb-2">Receba a Recompensa</h3>
                <p className="text-gray-400 text-sm">Suas recompensas serão enviadas automaticamente</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Discord Page
const DiscordPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Junte-se ao Discord</h1>
          <p className="text-xl text-gray-400">Converse com outros jogadores e fique por dentro das novidades</p>
        </div>

        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 max-w-2xl mx-auto">
          <CardContent className="p-12">
            <MessageCircle className="w-24 h-24 text-purple-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">Discord em Breve</h2>
            <p className="text-gray-400 mb-6">
              Estamos preparando nosso servidor Discord com recursos incríveis como:
            </p>
            <div className="text-left space-y-2 mb-6">
              <div className="flex items-center space-x-2 text-gray-300">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>Notificações de wipe em tempo real</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-300">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>Status do servidor</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-300">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>Chat integrado com o jogo</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-300">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <span>Canais de texto e voz</span>
              </div>
            </div>
            <p className="text-sm text-gray-500">
              Configure seu DISCORD_WEBHOOK no arquivo .env para ativar as notificações
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Rules Page
const RulesPage = () => {
  const rules = [
    {
      title: "1. Comportamento",
      content: "Respeite todos os jogadores. Não toleramos spam, toxicidade, racismo ou qualquer forma de assédio."
    },
    {
      title: "2. Cheating/Exploits",
      content: "Uso de hacks, exploits ou qualquer forma de trapaça resultará em banimento permanente."
    },
    {
      title: "3. Grief/Raid",
      content: "Raid é permitido, mas grief excessivo (bloquear spawn, destruir sem propósito) é proibido."
    },
    {
      title: "4. KOS (Kill on Sight)",
      content: "KOS é permitido em todo o mapa, exceto em áreas seguras claramente marcadas."
    },
    {
      title: "5. Construções",
      content: "Não construa em monuments, estradas principais ou áreas de spawn. Construções que causem lag serão removidas."
    },
    {
      title: "6. Mic Spam",
      content: "Não faça spam pelo microfone. Use o chat de voz de forma respeitosa."
    },
    {
      title: "7. Banimentos",
      content: "Banimentos são revisados apenas via ticket no Discord. Não insista no chat do jogo."
    },
    {
      title: "8. Wipes",
      content: "Wipes são realizados semanalmente às quintas-feiras às 18:00 (horário de Brasília)."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Regras do Servidor</h1>
          <p className="text-xl text-gray-400">Leia e respeite nossas regras para uma experiência melhor</p>
        </div>

        <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Shield className="w-5 h-5 mr-2 text-red-500" />
              Importante
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">
              Ao jogar em nosso servidor, você concorda em seguir todas as regras listadas abaixo. 
              O não cumprimento pode resultar em kick, ban temporário ou permanente, dependendo da gravidade.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {rules.map((rule, index) => (
            <Card key={index} className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800/80 transition-all duration-300">
              <CardHeader>
                <CardTitle className="text-white">{rule.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300">{rule.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-12 bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30">
          <CardHeader>
            <CardTitle className="text-white text-center">Dúvidas sobre as Regras?</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-300 mb-4">
              Se você tem dúvidas sobre alguma regra ou quer reportar um jogador, 
              entre em contato conosco através do Discord.
            </p>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">
              <MessageCircle className="w-4 h-4 mr-2" />
              Entrar no Discord
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// News Page
const NewsPage = () => {
  const [news, setNews] = useState(mockNews);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await axios.get(`${API}/news`);
      setNews(response.data);
    } catch (error) {
      console.error('Erro ao buscar notícias:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Notícias</h1>
          <p className="text-xl text-gray-400">Fique por dentro de todas as novidades do servidor</p>
        </div>

        <div className="space-y-8">
          {news.map((item) => (
            <Card key={item.id} className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800/80 transition-all duration-300">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white text-2xl">{item.title}</CardTitle>
                  <Badge variant="outline" className="text-orange-500 border-orange-500">
                    {new Date(item.created_at).toLocaleDateString('pt-BR')}
                  </Badge>
                </div>
                <CardDescription className="text-gray-400">
                  Por {item.author}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 leading-relaxed">{item.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

// Wipes Page
const WipesPage = () => {
  const [wipes, setWipes] = useState([
    { 
      id: "1", 
      date: new Date("2025-01-15"), 
      map_name: "Procedural Map 4000", 
      reason: "Wipe semanal programado", 
      player_count: 89,
      timestamp: new Date("2025-01-15")
    },
    { 
      id: "2", 
      date: new Date("2025-01-08"), 
      map_name: "Procedural Map 4000", 
      reason: "Wipe semanal programado", 
      player_count: 76,
      timestamp: new Date("2025-01-08")
    },
    { 
      id: "3", 
      date: new Date("2025-01-01"), 
      map_name: "Procedural Map 4000", 
      reason: "Wipe de Ano Novo", 
      player_count: 112,
      timestamp: new Date("2025-01-01")
    }
  ]);

  useEffect(() => {
    fetchWipes();
  }, []);

  const fetchWipes = async () => {
    try {
      const response = await axios.get(`${API}/wipes`);
      setWipes(response.data);
    } catch (error) {
      console.error('Erro ao buscar wipes:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Histórico de Wipes</h1>
          <p className="text-xl text-gray-400">Acompanhe todos os wipes do servidor</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {wipes.map((wipe) => (
                <Card key={wipe.id} className="bg-gray-800/60 backdrop-blur-sm border-gray-700 hover:bg-gray-800/80 transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white flex items-center">
                        <RotateCcw className="w-5 h-5 mr-2 text-orange-500" />
                        Wipe - {new Date(wipe.date).toLocaleDateString('pt-BR')}
                      </CardTitle>
                      <Badge variant="outline" className="text-blue-500 border-blue-500">
                        {wipe.player_count} players
                      </Badge>
                    </div>
                    <CardDescription className="text-gray-400">
                      {wipe.map_name}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-300 mb-4">{wipe.reason}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(wipe.timestamp).toLocaleString('pt-BR')}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{wipe.player_count} jogadores ativos</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-green-500" />
                  Próximo Wipe
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <div className="text-3xl font-bold text-orange-500">29/01/2025</div>
                  <div className="text-gray-400">Quinta-feira às 18:00</div>
                  <div className="text-sm text-gray-500">
                    Wipes são realizados semanalmente
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-blue-500" />
                  Estatísticas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total de Wipes</span>
                    <span className="text-white font-semibold">{wipes.length}</span>
                  </div>
                  <Separator className="bg-gray-700" />
                  <div className="flex justify-between">
                    <span className="text-gray-400">Média de Players</span>
                    <span className="text-white font-semibold">
                      {Math.round(wipes.reduce((acc, w) => acc + w.player_count, 0) / wipes.length)}
                    </span>
                  </div>
                  <Separator className="bg-gray-700" />
                  <div className="flex justify-between">
                    <span className="text-gray-400">Último Wipe</span>
                    <span className="text-white font-semibold">
                      {wipes.length > 0 ? new Date(wipes[0].date).toLocaleDateString('pt-BR') : 'N/A'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-500/20 to-red-500/20 border-orange-500/30">
              <CardHeader>
                <CardTitle className="text-white">Aviso de Wipe</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 text-sm mb-4">
                  Receba notificações sobre wipes no nosso Discord!
                </p>
                <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Entrar no Discord
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// Admin Login Page
const AdminLoginPage = () => {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginAdmin } = useAdmin();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.status === 200) {
        loginAdmin(token);
        navigate('/admin');
      }
    } catch (error) {
      setError('Token inválido. Verifique seu token de administrador.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-8">
      <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700 w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-white text-2xl mb-2">
            <Shield className="w-8 h-8 text-red-500 mx-auto mb-2" />
            Admin Login
          </CardTitle>
          <CardDescription className="text-gray-400">
            Digite seu token de administrador para acessar o painel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="text-gray-300 text-sm font-medium mb-2 block">
                Token de Administrador
              </label>
              <div className="relative">
                <Input
                  type={showToken ? "text" : "password"}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Digite seu token admin..."
                  className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full bg-red-500 hover:bg-red-600 text-white"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Verificando...</span>
                </div>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Entrar
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-700">
            <h3 className="text-white font-medium mb-2">Como obter o token:</h3>
            <div className="text-sm text-gray-400 space-y-1">
              <p>1. Configure ADMIN_TOKEN no arquivo .env do backend</p>
              <p>2. Use um token seguro (64+ caracteres)</p>
              <p>3. Reinicie o servidor backend após alterar</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Admin Dashboard
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { adminToken } = useAdmin();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white">Carregando painel administrativo...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Painel Administrativo</h1>
          <p className="text-gray-400">Gerencie seu servidor myrustserver</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Players</p>
                  <p className="text-2xl font-bold text-white">{stats?.total_players || 0}</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Votes</p>
                  <p className="text-2xl font-bold text-white">{stats?.total_votes || 0}</p>
                </div>
                <ThumbsUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Notícias</p>
                  <p className="text-2xl font-bold text-white">{stats?.total_news || 0}</p>
                </div>
                <Newspaper className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Server Uptime</p>
                  <p className="text-2xl font-bold text-white">{stats?.server_uptime || 'N/A'}</p>
                </div>
                <Activity className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Tabs */}
        <Tabs defaultValue="news" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-800/60 border-gray-700">
            <TabsTrigger value="news" className="data-[state=active]:bg-orange-500">
              <Newspaper className="w-4 h-4 mr-2" />
              Notícias
            </TabsTrigger>
            <TabsTrigger value="wipes" className="data-[state=active]:bg-orange-500">
              <RotateCcw className="w-4 h-4 mr-2" />
              Wipes
            </TabsTrigger>
            <TabsTrigger value="players" className="data-[state=active]:bg-orange-500">
              <Users className="w-4 h-4 mr-2" />
              Players
            </TabsTrigger>
            <TabsTrigger value="rcon" className="data-[state=active]:bg-orange-500">
              <Terminal className="w-4 h-4 mr-2" />
              RCON
            </TabsTrigger>
          </TabsList>

          <TabsContent value="news">
            <AdminNewsManager />
          </TabsContent>

          <TabsContent value="wipes">
            <AdminWipesManager />
          </TabsContent>

          <TabsContent value="players">
            <AdminPlayersManager />
          </TabsContent>

          <TabsContent value="rcon">
            <AdminRconManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Admin News Manager
const AdminNewsManager = () => {
  const [news, setNews] = useState([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [newNews, setNewNews] = useState({ title: '', content: '', published: false });
  const { adminToken } = useAdmin();

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await axios.get(`${API}/news`);
      setNews(response.data);
    } catch (error) {
      console.error('Erro ao buscar notícias:', error);
    }
  };

  const createNews = async () => {
    try {
      await axios.post(`${API}/news`, newNews, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setNewNews({ title: '', content: '', published: false });
      setShowCreateDialog(false);
      fetchNews();
    } catch (error) {
      console.error('Erro ao criar notícia:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Gerenciar Notícias</h2>
        <Button onClick={() => setShowCreateDialog(true)} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4 mr-2" />
          Nova Notícia
        </Button>
      </div>

      <div className="grid gap-4">
        {news.map((item) => (
          <Card key={item.id} className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">{item.title}</CardTitle>
                <div className="flex items-center space-x-2">
                  {item.published ? (
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Publicado</Badge>
                  ) : (
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Rascunho</Badge>
                  )}
                  <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <CardDescription className="text-gray-400">
                Por {item.author} • {new Date(item.created_at).toLocaleDateString('pt-BR')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 line-clamp-2">{item.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create News Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Criar Nova Notícia</DialogTitle>
            <DialogDescription className="text-gray-400">
              Adicione uma nova notícia para o servidor
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-300">Título</label>
              <Input
                value={newNews.title}
                onChange={(e) => setNewNews({...newNews, title: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white mt-1"
                placeholder="Digite o título da notícia..."
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Conteúdo</label>
              <Textarea
                value={newNews.content}
                onChange={(e) => setNewNews({...newNews, content: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white mt-1 min-h-32"
                placeholder="Digite o conteúdo da notícia..."
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="published"
                checked={newNews.published}
                onChange={(e) => setNewNews({...newNews, published: e.target.checked})}
                className="rounded bg-gray-700 border-gray-600"
              />
              <label htmlFor="published" className="text-sm text-gray-300">
                Publicar imediatamente
              </label>
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={createNews} className="bg-orange-500 hover:bg-orange-600">
              <Save className="w-4 h-4 mr-2" />
              Criar Notícia
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Admin Wipes Manager
const AdminWipesManager = () => {
  const [wipes, setWipes] = useState([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newWipe, setNewWipe] = useState({ 
    date: new Date().toISOString().split('T')[0], 
    map_name: 'Procedural Map 4000', 
    reason: 'Wipe programado',
    player_count: 0
  });
  const { adminToken } = useAdmin();

  useEffect(() => {
    fetchWipes();
  }, []);

  const fetchWipes = async () => {
    try {
      const response = await axios.get(`${API}/wipes`);
      setWipes(response.data);
    } catch (error) {
      console.error('Erro ao buscar wipes:', error);
    }
  };

  const createWipe = async () => {
    try {
      await axios.post(`${API}/wipes`, {
        ...newWipe,
        date: new Date(newWipe.date).toISOString()
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setNewWipe({ 
        date: new Date().toISOString().split('T')[0], 
        map_name: 'Procedural Map 4000', 
        reason: 'Wipe programado',
        player_count: 0
      });
      setShowCreateDialog(false);
      fetchWipes();
    } catch (error) {
      console.error('Erro ao criar wipe:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Gerenciar Wipes</h2>
        <Button onClick={() => setShowCreateDialog(true)} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="w-4 h-4 mr-2" />
          Registrar Wipe
        </Button>
      </div>

      <div className="grid gap-4">
        {wipes.map((wipe) => (
          <Card key={wipe.id} className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center">
                  <RotateCcw className="w-5 h-5 mr-2 text-orange-500" />
                  Wipe - {new Date(wipe.date).toLocaleDateString('pt-BR')}
                </CardTitle>
                <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                  {wipe.player_count} players
                </Badge>
              </div>
              <CardDescription className="text-gray-400">
                {wipe.map_name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300">{wipe.reason}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Wipe Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle>Registrar Novo Wipe</DialogTitle>
            <DialogDescription className="text-gray-400">
              Adicione um novo wipe ao histórico
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-300">Data do Wipe</label>
              <Input
                type="date"
                value={newWipe.date}
                onChange={(e) => setNewWipe({...newWipe, date: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Nome do Mapa</label>
              <Input
                value={newWipe.map_name}
                onChange={(e) => setNewWipe({...newWipe, map_name: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white mt-1"
                placeholder="Ex: Procedural Map 4000"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Motivo do Wipe</label>
              <Input
                value={newWipe.reason}
                onChange={(e) => setNewWipe({...newWipe, reason: e.target.value})}
                className="bg-gray-700 border-gray-600 text-white mt-1"
                placeholder="Ex: Wipe programado"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Número de Players Ativos</label>
              <Input
                type="number"
                value={newWipe.player_count}
                onChange={(e) => setNewWipe({...newWipe, player_count: parseInt(e.target.value) || 0})}
                className="bg-gray-700 border-gray-600 text-white mt-1"
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={createWipe} className="bg-orange-500 hover:bg-orange-600">
              <Save className="w-4 h-4 mr-2" />
              Registrar Wipe
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Admin Players Manager
const AdminPlayersManager = () => {
  const [players, setPlayers] = useState([]);
  const [newPlayerSteamId, setNewPlayerSteamId] = useState('');
  const { adminToken } = useAdmin();

  useEffect(() => {
    fetchPlayers();
  }, []);

  const fetchPlayers = async () => {
    try {
      const response = await axios.get(`${API}/players`);
      setPlayers(response.data);
    } catch (error) {
      console.error('Erro ao buscar players:', error);
    }
  };

  const addPlayer = async () => {
    if (!newPlayerSteamId) return;
    
    try {
      await axios.post(`${API}/players?steam_id=${newPlayerSteamId}`);
      setNewPlayerSteamId('');
      fetchPlayers();
    } catch (error) {
      console.error('Erro ao adicionar player:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Gerenciar Players</h2>
      </div>

      <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Adicionar Player</CardTitle>
          <CardDescription className="text-gray-400">
            Adicione um player pelo Steam ID
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <Input
              value={newPlayerSteamId}
              onChange={(e) => setNewPlayerSteamId(e.target.value)}
              placeholder="Ex: 76561198123456789"
              className="bg-gray-700 border-gray-600 text-white"
            />
            <Button onClick={addPlayer} className="bg-orange-500 hover:bg-orange-600">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {players.map((player) => (
          <Card key={player.id} className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={player.avatar_url} />
                  <AvatarFallback>{player.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-white font-semibold">{player.name}</h3>
                  <p className="text-gray-400 text-sm">Steam ID: {player.steam_id}</p>
                </div>
                <div className="text-center">
                  <div className="text-white font-bold">{player.hours_played}h</div>
                  <div className="text-gray-400 text-xs">Jogadas</div>
                </div>
                <div className="text-center">
                  <div className="text-green-400 font-bold">{player.kills}</div>
                  <div className="text-gray-400 text-xs">Kills</div>
                </div>
                <div className="text-center">
                  <div className="text-red-400 font-bold">{player.deaths}</div>
                  <div className="text-gray-400 text-xs">Deaths</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

// Admin RCON Manager
const AdminRconManager = () => {
  const [command, setCommand] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const { adminToken } = useAdmin();

  const executeCommand = async () => {
    if (!command.trim()) return;
    
    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/rcon?command=${encodeURIComponent(command)}`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setOutput(prev => `${prev}\n> ${command}\n${response.data.result}\n`);
      setCommand('');
    } catch (error) {
      setOutput(prev => `${prev}\n> ${command}\nErro: ${error.response?.data?.detail || error.message}\n`);
    } finally {
      setLoading(false);
    }
  };

  const commonCommands = [
    { label: 'Status do Servidor', command: 'status' },
    { label: 'Lista de Players', command: 'playerlist' },
    { label: 'Salvar Servidor', command: 'save' },
    { label: 'Info do Servidor', command: 'serverinfo' },
    { label: 'Lista de Banidos', command: 'banlist' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Console RCON</h2>
      </div>

      <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Terminal className="w-5 h-5 mr-2 text-green-500" />
            Comandos RCON
          </CardTitle>
          <CardDescription className="text-gray-400">
            Execute comandos diretamente no servidor Rust
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex space-x-2">
            <Input
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="Digite um comando RCON..."
              className="bg-gray-700 border-gray-600 text-white font-mono"
              onKeyPress={(e) => e.key === 'Enter' && executeCommand()}
            />
            <Button 
              onClick={executeCommand} 
              disabled={loading}
              className="bg-green-500 hover:bg-green-600"
            >
              {loading ? 'Executando...' : 'Executar'}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {commonCommands.map((cmd) => (
              <Button
                key={cmd.command}
                size="sm"
                variant="outline"
                onClick={() => setCommand(cmd.command)}
                className="text-gray-300 border-gray-600 hover:bg-gray-700"
              >
                {cmd.label}
              </Button>
            ))}
          </div>

          <div className="bg-black/50 rounded-lg p-4 h-64 overflow-y-auto">
            <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
              {output || 'Nenhum comando executado ainda...'}
            </pre>
          </div>

          <Button 
            variant="outline" 
            onClick={() => setOutput('')}
            className="text-gray-400 border-gray-600 hover:bg-gray-700"
          >
            Limpar Console
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <div className="App">
      <AdminProvider>
        <BrowserRouter>
          <Navigation />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/players" element={<PlayersPage />} />
            <Route path="/wipes" element={<WipesPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/store" element={<StorePage />} />
            <Route path="/vote" element={<VotePage />} />
            <Route path="/discord" element={<DiscordPage />} />
            <Route path="/connect" element={<ConnectPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </BrowserRouter>
      </AdminProvider>
    </div>
  );
}

export default App;