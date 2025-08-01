import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Settings = () => {
  const [config, setConfig] = useState({
    steps_per_mm: 80.0,
    servo_cut_angle: 90,
    servo_release_angle: 0,
    max_speed: 1000,
    acceleration: 500
  });
  
  const [originalConfig, setOriginalConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [calibrationLength, setCalibrationLength] = useState('100');
  const [isCalibrating, setIsCalibrating] = useState(false);

  useEffect(() => {
    loadCurrentConfig();
  }, []);

  const loadCurrentConfig = async () => {
    try {
      const response = await axios.get(`${API}/config`);
      setConfig(response.data);
      setOriginalConfig(response.data);
    } catch (error) {
      console.error('Erro ao carregar configuração:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/config/${config.id}`, config);
      setOriginalConfig(config);
      alert('Configuração salva com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar configuração:', error);
      alert('Erro ao salvar configuração');
    } finally {
      setSaving(false);
    }
  };

  const resetConfig = () => {
    if (originalConfig) {
      setConfig(originalConfig);
    }
  };

  const startCalibration = async () => {
    const length = parseFloat(calibrationLength);
    if (!length || length <= 0) {
      alert('Por favor, insira um comprimento válido para calibração');
      return;
    }

    const confirmed = window.confirm(
      `Iniciar calibração com ${length}mm?\n\n` +
      'A máquina irá mover o motor. Meça manualmente o comprimento real do fio puxado e ajuste o valor de passos/mm conforme necessário.'
    );
    
    if (confirmed) {
      setIsCalibrating(true);
      try {
        await axios.post(`${API}/calibrate`, null, {
          params: { steps_per_mm: config.steps_per_mm }
        });
        
        // Simular processo de calibração
        setTimeout(() => {
          setIsCalibrating(false);
          alert(
            `Calibração concluída!\n\n` +
            `Meça manualmente o comprimento do fio puxado.\n` +
            `Se não for exatamente ${length}mm, ajuste o valor de "Passos por mm" nas configurações.`
          );
        }, 3000);
      } catch (error) {
        console.error('Erro na calibração:', error);
        setIsCalibrating(false);
        alert('Erro durante a calibração');
      }
    }
  };

  const hasChanges = () => {
    if (!originalConfig) return false;
    return JSON.stringify(config) !== JSON.stringify(originalConfig);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner border-blue-600"></div>
        <span className="ml-2">Carregando configurações...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Configurações da Máquina</h2>
        <div className="flex space-x-3">
          {hasChanges() && (
            <button
              onClick={resetConfig}
              className="btn-secondary"
            >
              Resetar
            </button>
          )}
          <button
            onClick={saveConfig}
            className="btn-primary"
            disabled={saving || !hasChanges()}
          >
            {saving ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </div>
      </div>

      {/* Motor Configuration */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">⚙️ Configurações do Motor de Passo</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Passos por mm
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              className="input-field"
              value={config.steps_per_mm}
              onChange={(e) => setConfig({ ...config, steps_per_mm: parseFloat(e.target.value) })}
            />
            <p className="text-xs text-gray-500 mt-1">
              Quantidade de passos do motor para mover 1mm de fio
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Velocidade Máxima
            </label>
            <input
              type="number"
              min="100"
              max="5000"
              className="input-field"
              value={config.max_speed}
              onChange={(e) => setConfig({ ...config, max_speed: parseInt(e.target.value) })}
            />
            <p className="text-xs text-gray-500 mt-1">
              Velocidade máxima em passos/segundo (100-5000)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Aceleração
            </label>
            <input
              type="number"
              min="50"
              max="2000"
              className="input-field"
              value={config.acceleration}
              onChange={(e) => setConfig({ ...config, acceleration: parseInt(e.target.value) })}
            />
            <p className="text-xs text-gray-500 mt-1">
              Aceleração em passos/segundo² (50-2000)
            </p>
          </div>
        </div>
      </div>

      {/* Servo Configuration */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🦾 Configurações do Servo Motor</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ângulo de Corte
            </label>
            <input
              type="number"
              min="0"
              max="180"
              className="input-field"
              value={config.servo_cut_angle}
              onChange={(e) => setConfig({ ...config, servo_cut_angle: parseInt(e.target.value) })}
            />
            <p className="text-xs text-gray-500 mt-1">
              Ângulo do servo para executar o corte (0-180°)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ângulo de Liberação
            </label>
            <input
              type="number"
              min="0"
              max="180"
              className="input-field"
              value={config.servo_release_angle}
              onChange={(e) => setConfig({ ...config, servo_release_angle: parseInt(e.target.value) })}
            />
            <p className="text-xs text-gray-500 mt-1">
              Ângulo do servo em posição liberada (0-180°)
            </p>
          </div>
        </div>
      </div>

      {/* Calibration */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📏 Calibração de Precisão</h3>
        <div className="bg-blue-50 p-4 rounded-lg mb-4">
          <h4 className="font-medium text-blue-900 mb-2">Como calibrar:</h4>
          <ol className="text-sm text-blue-800 space-y-1">
            <li>1. Defina um comprimento conhecido (ex: 100mm)</li>
            <li>2. Execute a calibração</li>
            <li>3. Meça manualmente o fio puxado</li>
            <li>4. Ajuste o valor "Passos por mm" se necessário</li>
            <li>5. Repita até obter precisão adequada</li>
          </ol>
        </div>

        <div className="flex items-end space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Comprimento de Teste (mm)
            </label>
            <input
              type="number"
              step="0.1"
              min="10"
              max="1000"
              className="input-field"
              value={calibrationLength}
              onChange={(e) => setCalibrationLength(e.target.value)}
              disabled={isCalibrating}
            />
          </div>
          <button
            onClick={startCalibration}
            className="btn-warning px-6 py-3"
            disabled={isCalibrating}
          >
            {isCalibrating ? (
              <>
                <div className="spinner mr-2"></div>
                Calibrando...
              </>
            ) : (
              '🔧 Iniciar Calibração'
            )}
          </button>
        </div>
      </div>

      {/* System Information */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ℹ️ Informações do Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Hardware</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Controlador:</span>
                <span>ESP32-CYD</span>
              </div>
              <div className="flex justify-between">
                <span>Display:</span>
                <span>2.8" TFT Touch</span>
              </div>
              <div className="flex justify-between">
                <span>Driver Motor:</span>
                <span>TB6600</span>
              </div>
              <div className="flex justify-between">
                <span>Servo Motor:</span>
                <span>13kg Torque</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-700 mb-2">Software</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Firmware:</span>
                <span>v1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Interface Web:</span>
                <span>v1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span>Protocolo:</span>
                <span>WebSocket</span>
              </div>
              <div className="flex justify-between">
                <span>Última Config:</span>
                <span>{originalConfig ? new Date(originalConfig.created_at).toLocaleDateString('pt-BR') : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start space-x-3">
          <div className="text-2xl">⚠️</div>
          <div>
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">Aviso Importante</h3>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• Sempre teste as configurações com pequenos comprimentos primeiro</li>
              <li>• Valores incorretos podem danificar a máquina ou causar cortes imprecisos</li>
              <li>• Faça backup das configurações que funcionam bem</li>
              <li>• Em caso de dúvida, use os valores padrão recomendados</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;