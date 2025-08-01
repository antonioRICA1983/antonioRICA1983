import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import JobManager from './components/JobManager';
import ProfileManager from './components/ProfileManager';
import MachineControl from './components/MachineControl';
import Settings from './components/Settings';
import Navigation from './components/Navigation';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [machineStatus, setMachineStatus] = useState({
    is_connected: false,
    is_busy: false,
    current_job: null,
    position_mm: 0.0,
    last_update: new Date()
  });

  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // WebSocket connection for real-time updates
    const wsUrl = BACKEND_URL.replace('http', 'ws') + '/ws/web';
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setIsConnected(true);
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'machine_status') {
        setMachineStatus(message.status);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      console.log('WebSocket disconnected');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, []);

  return (
    <div className="App min-h-screen bg-gray-100">
      <BrowserRouter>
        <div className="flex">
          <Navigation />
          <div className="flex-1 ml-64">
            <header className="bg-white shadow-sm border-b">
              <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-bold text-gray-900">
                    Máquina de Corte de Fios
                  </h1>
                  <div className="flex items-center space-x-4">
                    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                      machineStatus.is_connected 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${
                        machineStatus.is_connected ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <span>
                        {machineStatus.is_connected ? 'Conectado' : 'Desconectado'}
                      </span>
                    </div>
                    {machineStatus.is_busy && (
                      <div className="flex items-center space-x-2 px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                        <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
                        <span>Processando</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </header>

            <main className="p-6">
              <Routes>
                <Route path="/" element={<Dashboard machineStatus={machineStatus} />} />
                <Route path="/jobs" element={<JobManager machineStatus={machineStatus} />} />
                <Route path="/profiles" element={<ProfileManager />} />
                <Route path="/control" element={<MachineControl machineStatus={machineStatus} />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;