import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const JobManager = ({ machineStatus }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newJob, setNewJob] = useState({
    length_mm: '',
    quantity: 1
  });

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      const response = await axios.get(`${API}/jobs`);
      setJobs(response.data);
    } catch (error) {
      console.error('Erro ao carregar trabalhos:', error);
    } finally {
      setLoading(false);
    }
  };

  const createJob = async () => {
    try {
      if (!newJob.length_mm || newJob.length_mm <= 0) {
        alert('Por favor, insira um comprimento válido');
        return;
      }

      await axios.post(`${API}/jobs`, {
        length_mm: parseFloat(newJob.length_mm),
        quantity: parseInt(newJob.quantity)
      });

      setNewJob({ length_mm: '', quantity: 1 });
      setShowCreateModal(false);
      loadJobs();
    } catch (error) {
      console.error('Erro ao criar trabalho:', error);
      alert('Erro ao criar trabalho');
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

  const calculateTotalLength = (job) => {
    return job.length_mm * job.quantity;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner border-blue-600"></div>
        <span className="ml-2">Carregando trabalhos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Gerenciamento de Trabalhos</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
          disabled={!machineStatus.is_connected || machineStatus.is_busy}
        >
          <span>➕</span>
          <span>Novo Trabalho</span>
        </button>
      </div>

      {/* Current Job Status */}
      {machineStatus.current_job && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
            <div>
              <h3 className="font-semibold text-yellow-800">Trabalho em Andamento</h3>
              <p className="text-yellow-700">ID: {machineStatus.current_job}</p>
            </div>
          </div>
        </div>
      )}

      {/* Jobs Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Lista de Trabalhos</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comprimento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Criado em
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    Nenhum trabalho encontrado
                  </td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {job.id.slice(0, 8)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {job.length_mm} mm
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {job.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {calculateTotalLength(job)} mm
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                        {getStatusText(job.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(job.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {job.status === 'pending' && (
                        <button className="text-blue-600 hover:text-blue-900 mr-3">
                          Iniciar
                        </button>
                      )}
                      {job.status === 'processing' && (
                        <button className="text-red-600 hover:text-red-900">
                          Parar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Criar Novo Trabalho</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Comprimento (mm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    className="input-field"
                    value={newJob.length_mm}
                    onChange={(e) => setNewJob({ ...newJob, length_mm: e.target.value })}
                    placeholder="Ex: 150.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantidade
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    value={newJob.quantity}
                    onChange={(e) => setNewJob({ ...newJob, quantity: e.target.value })}
                  />
                </div>

                {newJob.length_mm && newJob.quantity && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Total a ser cortado:</strong> {(parseFloat(newJob.length_mm) * parseInt(newJob.quantity)).toFixed(1)} mm
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  onClick={createJob}
                  className="btn-primary"
                  disabled={!newJob.length_mm || !newJob.quantity}
                >
                  Criar Trabalho
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobManager;