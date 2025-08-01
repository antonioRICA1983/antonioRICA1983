import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProfileManager = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  const [newProfile, setNewProfile] = useState({
    name: '',
    description: '',
    lengths: [''],
    quantities: ['1']
  });

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const response = await axios.get(`${API}/profiles`);
      setProfiles(response.data);
    } catch (error) {
      console.error('Erro ao carregar perfis:', error);
    } finally {
      setLoading(false);
    }
  };

  const createProfile = async () => {
    try {
      if (!newProfile.name.trim()) {
        alert('Por favor, insira um nome para o perfil');
        return;
      }

      const validLengths = newProfile.lengths.filter(l => l && parseFloat(l) > 0);
      const validQuantities = newProfile.quantities.slice(0, validLengths.length).map(q => parseInt(q) || 1);

      if (validLengths.length === 0) {
        alert('Por favor, adicione pelo menos um comprimento válido');
        return;
      }

      await axios.post(`${API}/profiles`, {
        name: newProfile.name.trim(),
        description: newProfile.description.trim(),
        lengths: validLengths.map(l => parseFloat(l)),
        quantities: validQuantities
      });

      resetForm();
      setShowCreateModal(false);
      loadProfiles();
    } catch (error) {
      console.error('Erro ao criar perfil:', error);
      alert('Erro ao criar perfil');
    }
  };

  const deleteProfile = async (profileId) => {
    if (!window.confirm('Tem certeza que deseja excluir este perfil?')) {
      return;
    }

    try {
      await axios.delete(`${API}/profiles/${profileId}`);
      loadProfiles();
    } catch (error) {
      console.error('Erro ao excluir perfil:', error);
      alert('Erro ao excluir perfil');
    }
  };

  const addLengthField = () => {
    setNewProfile({
      ...newProfile,
      lengths: [...newProfile.lengths, ''],
      quantities: [...newProfile.quantities, '1']
    });
  };

  const removeLengthField = (index) => {
    const newLengths = newProfile.lengths.filter((_, i) => i !== index);
    const newQuantities = newProfile.quantities.filter((_, i) => i !== index);
    setNewProfile({
      ...newProfile,
      lengths: newLengths,
      quantities: newQuantities
    });
  };

  const updateLength = (index, value) => {
    const newLengths = [...newProfile.lengths];
    newLengths[index] = value;
    setNewProfile({ ...newProfile, lengths: newLengths });
  };

  const updateQuantity = (index, value) => {
    const newQuantities = [...newProfile.quantities];
    newQuantities[index] = value;
    setNewProfile({ ...newProfile, quantities: newQuantities });
  };

  const resetForm = () => {
    setNewProfile({
      name: '',
      description: '',
      lengths: [''],
      quantities: ['1']
    });
    setEditingProfile(null);
  };

  const executeProfile = async (profile) => {
    try {
      for (let i = 0; i < profile.lengths.length; i++) {
        await axios.post(`${API}/jobs`, {
          length_mm: profile.lengths[i],
          quantity: profile.quantities[i]
        });
      }
      alert(`Perfil "${profile.name}" executado com sucesso! ${profile.lengths.length} trabalhos criados.`);
    } catch (error) {
      console.error('Erro ao executar perfil:', error);
      alert('Erro ao executar perfil');
    }
  };

  const calculateTotalLength = (profile) => {
    return profile.lengths.reduce((total, length, index) => {
      return total + (length * profile.quantities[index]);
    }, 0);
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner border-blue-600"></div>
        <span className="ml-2">Carregando perfis...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Perfis de Corte</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <span>➕</span>
          <span>Novo Perfil</span>
        </button>
      </div>

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {profiles.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum perfil criado</h3>
            <p className="text-gray-500 mb-4">Crie seu primeiro perfil para agrupar trabalhos similares</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              Criar Primeiro Perfil
            </button>
          </div>
        ) : (
          profiles.map((profile) => (
            <div key={profile.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {profile.name}
                </h3>
                <div className="flex space-x-1">
                  <button
                    onClick={() => executeProfile(profile)}
                    className="text-green-600 hover:text-green-800 p-1"
                    title="Executar perfil"
                  >
                    ▶️
                  </button>
                  <button
                    onClick={() => deleteProfile(profile.id)}
                    className="text-red-600 hover:text-red-800 p-1"
                    title="Excluir perfil"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {profile.description && (
                <p className="text-sm text-gray-600 mb-3">{profile.description}</p>
              )}

              <div className="space-y-2 mb-4">
                <h4 className="text-sm font-medium text-gray-700">Especificações:</h4>
                <div className="max-h-32 overflow-y-auto custom-scrollbar">
                  {profile.lengths.map((length, index) => (
                    <div key={index} className="flex justify-between text-sm bg-gray-50 px-2 py-1 rounded">
                      <span>{length}mm</span>
                      <span className="text-gray-500">x{profile.quantities[index]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-medium">{calculateTotalLength(profile).toFixed(1)}mm</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Itens:</span>
                  <span className="font-medium">{profile.lengths.length}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Criado em:</span>
                  <span>{formatDateTime(profile.created_at)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Profile Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-2xl">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {editingProfile ? 'Editar Perfil' : 'Criar Novo Perfil'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Perfil
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={newProfile.name}
                    onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                    placeholder="Ex: Fios para Projeto A"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descrição (opcional)
                  </label>
                  <textarea
                    className="input-field"
                    rows="2"
                    value={newProfile.description}
                    onChange={(e) => setNewProfile({ ...newProfile, description: e.target.value })}
                    placeholder="Descrição do perfil..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Especificações de Corte
                  </label>
                  <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                    {newProfile.lengths.map((length, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          className="input-field flex-1"
                          placeholder="Comprimento (mm)"
                          value={length}
                          onChange={(e) => updateLength(index, e.target.value)}
                        />
                        <span className="text-gray-500">x</span>
                        <input
                          type="number"
                          min="1"
                          className="input-field w-20"
                          placeholder="Qtd"
                          value={newProfile.quantities[index]}
                          onChange={(e) => updateQuantity(index, e.target.value)}
                        />
                        {newProfile.lengths.length > 1 && (
                          <button
                            onClick={() => removeLengthField(index)}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            ❌
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <button
                    onClick={addLengthField}
                    className="btn-secondary text-sm mt-2"
                  >
                    ➕ Adicionar Especificação
                  </button>
                </div>

                {/* Preview */}
                {newProfile.lengths.some(l => l && parseFloat(l) > 0) && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-800 mb-1">Preview:</h4>
                    <div className="text-sm text-blue-700">
                      <p>Total de especificações: {newProfile.lengths.filter(l => l && parseFloat(l) > 0).length}</p>
                      <p>Comprimento total estimado: {
                        newProfile.lengths.reduce((total, length, index) => {
                          const l = parseFloat(length) || 0;
                          const q = parseInt(newProfile.quantities[index]) || 1;
                          return total + (l * q);
                        }, 0).toFixed(1)
                      }mm</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button
                  onClick={createProfile}
                  className="btn-primary"
                  disabled={!newProfile.name.trim() || !newProfile.lengths.some(l => l && parseFloat(l) > 0)}
                >
                  {editingProfile ? 'Atualizar' : 'Criar'} Perfil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileManager;