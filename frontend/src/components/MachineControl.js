import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MachineControl = ({ machineStatus }) => {
  const [manualLength, setManualLength] = useState('');
  const [moveDistance, setMoveDistance] = useState('10');
  const [isJogging, setIsJogging] = useState(false);
  const [currentConfig, setCurrentConfig] = useState(null);

  useEffect(() => {
    loadCurrentConfig();
  }, []);

  const loadCurrentConfig = async () => {
    try {
      const response = await axios.get(`${API}/config`);
      setCurrentConfig(response.data);
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
    }
  };

  const sendCommand = async (command, parameters = {}) => {
    try {
      await axios.post(`${API}/control`, {
        command,
        parameters
      });
    } catch (error) {
      console.error(`Erro ao enviar comando ${command}:`, error);
      alert(`Erro ao executar comando: ${command}`);
    }
  };

  const handleQuickCut = async () => {
    if (!manualLength || parseFloat(manualLength) <= 0) {
      alert('Por favor, insira um comprimento válido');
      return;
    }

    const length = parseFloat(manualLength);
    const confirmed = window.confirm(`Cortar fio de ${length}mm?`);
    
    if (confirmed) {
      await sendCommand('cut', { length_mm: length });
      setManualLength('');
    }
  };

  const handleMove = async (direction) => {
    const distance = parseFloat(moveDistance);
    if (!distance || distance <= 0) {
      alert('Por favor, insira uma distância válida');
      return;
    }

    const actualDistance = direction === 'forward' ? distance : -distance;
    await sendCommand('move', { distance_mm: actualDistance });
  };

  const handleJog = async (direction, start) => {
    setIsJogging(start);
    if (start) {
      await sendCommand('jog_start', { direction });
    } else {
      await sendCommand('jog_stop');
    }
  };

  const handleHome = async () => {
    const confirmed = window.confirm('Mover para posição inicial (Home)?');
    if (confirmed) {
      await sendCommand('home');
    }
  };

  const handleStop = async () => {
    await sendCommand('stop');
  };

  const handleServoTest = async () => {
    await sendCommand('servo_test');
  };

  const quickMoveDistances = [1, 5, 10, 25, 50, 100];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Controle Manual</h2>
        <div className="flex items-center space-x-4">
          <div className={`px-3 py-1 rounded-full text-sm ${
            machineStatus.is_connected 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {machineStatus.is_connected ? 'Conectado' : 'Desconectado'}
          </div>
          {machineStatus.is_busy && (
            <div className="px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
              Processando...
            </div>
          )}
        </div>
      </div>

      {/* Current Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Posição Atual</h3>
          <div className="text-3xl font-bold text-blue-600">
            {machineStatus.position_mm.toFixed(1)} mm
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Última atualização: {new Date(machineStatus.last_update).toLocaleTimeString()}
          </p>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Configuração</h3>
          {currentConfig ? (
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Passos/mm:</span>
                <span className="font-medium">{currentConfig.steps_per_mm}</span>
              </div>
              <div className="flex justify-between">
                <span>Vel. Máx:</span>
                <span className="font-medium">{currentConfig.max_speed}</span>
              </div>
              <div className="flex justify-between">
                <span>Aceleração:</span>
                <span className="font-medium">{currentConfig.acceleration}</span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Carregando...</p>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Status do Sistema</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Motor:</span>
              <span className={machineStatus.is_busy ? 'text-yellow-600' : 'text-green-600'}>
                {machineStatus.is_busy ? 'Ativo' : 'Parado'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Servo:</span>
              <span className="text-green-600">Pronto</span>
            </div>
            <div className="flex justify-between">
              <span>Comunicação:</span>
              <span className={machineStatus.is_connected ? 'text-green-600' : 'text-red-600'}>
                {machineStatus.is_connected ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Controls */}
      <div className="card bg-red-50 border-red-200">
        <h3 className="text-lg font-semibold text-red-800 mb-4">⚠️ Controles de Emergência</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleStop}
            className="btn-danger text-lg py-3"
            disabled={!machineStatus.is_connected}
          >
            🛑 PARAR TUDO
          </button>
          <button
            onClick={handleHome}
            className="btn-warning text-lg py-3"
            disabled={!machineStatus.is_connected || machineStatus.is_busy}
          >
            🏠 HOME POSITION
          </button>
        </div>
      </div>

      {/* Quick Cut */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Corte Rápido</h3>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Comprimento (mm)
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              className="input-field"
              value={manualLength}
              onChange={(e) => setManualLength(e.target.value)}
              placeholder="Ex: 150.5"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleQuickCut}
              className="btn-success px-6 py-3"
              disabled={!machineStatus.is_connected || machineStatus.is_busy || !manualLength}
            >
              ✂️ Cortar
            </button>
          </div>
        </div>
      </div>

      {/* Movement Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Movement */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Movimento Manual</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Distância de Movimento
            </label>
            <div className="flex items-center space-x-2 mb-3">
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="input-field flex-1"
                value={moveDistance}
                onChange={(e) => setMoveDistance(e.target.value)}
              />
              <span className="text-gray-500">mm</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              {quickMoveDistances.map(distance => (
                <button
                  key={distance}
                  onClick={() => setMoveDistance(distance.toString())}
                  className={`py-1 px-2 text-sm rounded border ${
                    moveDistance === distance.toString()
                      ? 'bg-blue-100 border-blue-500 text-blue-700'
                      : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {distance}mm
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleMove('backward')}
              className="btn-secondary py-3"
              disabled={!machineStatus.is_connected || machineStatus.is_busy}
            >
              ⬅️ Recuar
            </button>
            <button
              onClick={() => handleMove('forward')}
              className="btn-secondary py-3"
              disabled={!machineStatus.is_connected || machineStatus.is_busy}
            >
              Avançar ➡️
            </button>
          </div>
        </div>

        {/* Jog Controls */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Controle Contínuo (Jog)</h3>
          <p className="text-sm text-gray-600 mb-4">
            Mantenha pressionado para movimento contínuo
          </p>
          
          <div className="grid grid-cols-2 gap-4">
            <button
              onMouseDown={() => handleJog('backward', true)}
              onMouseUp={() => handleJog('backward', false)}
              onMouseLeave={() => handleJog('backward', false)}
              onTouchStart={() => handleJog('backward', true)}
              onTouchEnd={() => handleJog('backward', false)}
              className={`py-4 px-4 rounded-lg border-2 transition-colors ${
                isJogging 
                  ? 'bg-yellow-100 border-yellow-500 text-yellow-700'
                  : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
              disabled={!machineStatus.is_connected || machineStatus.is_busy}
            >
              ⬅️⬅️ Recuar Contínuo
            </button>
            <button
              onMouseDown={() => handleJog('forward', true)}
              onMouseUp={() => handleJog('forward', false)}
              onMouseLeave={() => handleJog('forward', false)}
              onTouchStart={() => handleJog('forward', true)}
              onTouchEnd={() => handleJog('forward', false)}
              className={`py-4 px-4 rounded-lg border-2 transition-colors ${
                isJogging 
                  ? 'bg-yellow-100 border-yellow-500 text-yellow-700'
                  : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
              disabled={!machineStatus.is_connected || machineStatus.is_busy}
            >
              Avançar Contínuo ➡️➡️
            </button>
          </div>
        </div>
      </div>

      {/* Servo Test */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Teste do Servo</h3>
        <div className="flex items-center justify-between">
          <p className="text-gray-600">
            Testa o movimento do servo motor (mecanismo de corte)
          </p>
          <button
            onClick={handleServoTest}
            className="btn-secondary"
            disabled={!machineStatus.is_connected || machineStatus.is_busy}
          >
            🔧 Testar Servo
          </button>
        </div>
      </div>

      {/* Safety Warning */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start space-x-3">
          <div className="text-2xl">⚠️</div>
          <div>
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">Aviso de Segurança</h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Certifique-se de que a área ao redor da máquina está livre</li>
              <li>• Mantenha mãos e objetos longe das partes móveis</li>
              <li>• Use o botão PARAR TUDO em caso de emergência</li>
              <li>• Verifique se o fio está corretamente posicionado antes de cortar</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MachineControl;