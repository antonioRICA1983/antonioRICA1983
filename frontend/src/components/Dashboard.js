import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ machineStatus }) => {
  const [statistics, setStatistics] = useState({
    total_jobs: 0,
    completed_jobs: 0,
    failed_jobs: 0,
    success_rate: 0,
    total_length_cut_mm: 0,
    total_length_cut_m: 0
  });

  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsResponse, jobsResponse] = await Promise.all([
        axios.get(`${API}/statistics`),
        axios.get(`${API}/jobs?limit=5`)
      ]);

      setStatistics(statsResponse.data);
      setRecentJobs(jobsResponse.data);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'failed': return 'text-red-600 bg-red-100';
      case 'processing': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Concluído';
      case 'failed': return 'Falhou';
      case 'processing': return 'Processando';
      case 'pending': return 'Pendente';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner border-blue-600"></div>
        <span className="ml-2">Carregando dados...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Status da Máquina</p>
              <p className={`text-lg font-semibold ${
                machineStatus.is_connected 
                  ? (machineStatus.is_busy ? 'text-yellow-600' : 'text-green-600')
                  : 'text-red-600'
              }`}>
                {machineStatus.is_connected 
                  ? (machineStatus.is_busy ? 'Trabalhando' : 'Pronta')
                  : 'Desconectada'
                }
              </p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              machineStatus.is_connected 
                ? (machineStatus.is_busy ? 'bg-yellow-100' : 'bg-green-100')
                : 'bg-red-100'
            }`}>
              <span className="text-2xl">
                {machineStatus.is_connected 
                  ? (machineStatus.is_busy ? '⚡' : '✅')
                  : '❌'
                }
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Posição Atual</p>
              <p className="text-lg font-semibold text-gray-900">
                {machineStatus.position_mm.toFixed(1)} mm
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">📐</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxa de Sucesso</p>
              <p className="text-lg font-semibold text-green-600">
                {statistics.success_rate.toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">📈</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Cortado</p>
              <p className="text-lg font-semibold text-purple-600">
                {statistics.total_length_cut_m.toFixed(2)} m
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">📏</span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas Gerais</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total de Trabalhos</span>
              <span className="font-semibold">{statistics.total_jobs}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Concluídos</span>
              <span className="font-semibold text-green-600">{statistics.completed_jobs}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Falhas</span>
              <span className="font-semibold text-red-600">{statistics.failed_jobs}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Comprimento Total (mm)</span>
              <span className="font-semibold">{statistics.total_length_cut_mm.toLocaleString('pt-BR')}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Trabalhos Recentes</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
            {recentJobs.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Nenhum trabalho encontrado</p>
            ) : (
              recentJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">{job.length_mm}mm</span>
                      <span className="text-sm text-gray-500">x{job.quantity}</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(job.created_at)}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                    {getStatusText(job.status)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="btn-primary flex items-center justify-center space-x-2 py-3">
            <span>📋</span>
            <span>Novo Trabalho</span>
          </button>
          <button className="btn-secondary flex items-center justify-center space-x-2 py-3">
            <span>🎮</span>
            <span>Controle Manual</span>
          </button>
          <button className="btn-warning flex items-center justify-center space-x-2 py-3">
            <span>🏠</span>
            <span>Home Position</span>
          </button>
          <button className="btn-danger flex items-center justify-center space-x-2 py-3">
            <span>⏹️</span>
            <span>Parar Tudo</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;