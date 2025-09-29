import React, { useState, useEffect } from 'react';
import { Button } from '../ui';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

interface ProfileEditModalProps {
  onClose: () => void;
}

interface UserProfile {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  telefono?: string;
  fecha_nacimiento?: string;
  avatar?: string;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ onClose }) => {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [currentPasswordForChange, setCurrentPasswordForChange] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/accounts/profile/');
      setProfile(response.data);
    } catch (err: any) {
      // Si no existe endpoint de perfil, usar datos del usuario actual
      if (user) {
        setProfile({
          id: user.id,
          username: user.username || '',
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          email: user.email,
          telefono: user.telefono || '',
          fecha_nacimiento: user.fecha_nacimiento || '',
          avatar: user.avatar || ''
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const profileData = {
        first_name: profile.first_name,
        last_name: profile.last_name,
        telefono: profile.telefono,
        fecha_nacimiento: profile.fecha_nacimiento,
      };

      await api.put(`/accounts/profile/`, profileData);
      setMessage('Perfil actualizado exitosamente');
      
      // NO llamar a refreshUser para evitar cambios de rol inesperados
      // Solo actualizamos los datos básicos del perfil localmente
      if (user && profile) {
        const updatedUserData = {
          ...user,
          first_name: profile.first_name,
          last_name: profile.last_name,
          telefono: profile.telefono,
          fecha_nacimiento: profile.fecha_nacimiento,
        };
        
        // Actualizar localStorage sin cambiar rol
        localStorage.setItem('user', JSON.stringify(updatedUserData));
      }

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al actualizar perfil');
      console.error('Error updating profile:', err.response?.data);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('Las nuevas contraseñas no coinciden');
      return;
    }

    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await api.post('/accounts/change-my-password/', {
        current_password: currentPasswordForChange,
        new_password: newPassword
      });

      setMessage('Contraseña cambiada exitosamente');
      setShowPasswordChange(false);
      setCurrentPasswordForChange('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.current_password?.[0] || 'Error al cambiar contraseña');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    if (profile) {
      setProfile({ ...profile, [field]: value });
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <p>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-primary-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center flex-shrink-0">
          <h2 className="text-xl font-semibold">Mi Perfil</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-primary-700 rounded-full p-2"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Mensajes */}
          {message && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-green-700">{message}</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {profile && (
            <div className="space-y-6">
              {/* Información del perfil */}
              <form onSubmit={handleSaveProfile}>
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombres
                      </label>
                      <input
                        type="text"
                        value={profile.first_name}
                        onChange={(e) => handleInputChange('first_name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Tus nombres"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Apellidos
                      </label>
                      <input
                        type="text"
                        value={profile.last_name}
                        onChange={(e) => handleInputChange('last_name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Tus apellidos"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        El correo no se puede cambiar desde aquí
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Teléfono
                      </label>
                      <input
                        type="tel"
                        value={profile.telefono || ''}
                        onChange={(e) => handleInputChange('telefono', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Ej: +57 300 123 4567"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre de Usuario
                      </label>
                      <input
                        type="text"
                        value={profile.username}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        El nombre de usuario no se puede cambiar
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de Nacimiento
                      </label>
                      <input
                        type="date"
                        value={profile.fecha_nacimiento || ''}
                        onChange={(e) => handleInputChange('fecha_nacimiento', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={saving}
                    className="flex-1"
                  >
                    {saving ? 'Guardando...' : 'Guardar Cambios'}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setShowPasswordChange(!showPasswordChange)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cambiar Contraseña
                  </Button>
                </div>
              </form>

              {/* Cambio de contraseña */}
              {showPasswordChange && (
                <div className="border-t pt-6">
                  <form onSubmit={handleChangePassword}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Cambiar Contraseña</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Contraseña Actual
                        </label>
                        <input
                          type="password"
                          value={currentPasswordForChange}
                          onChange={(e) => setCurrentPasswordForChange(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Tu contraseña actual"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nueva Contraseña
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Mínimo 8 caracteres"
                          required
                          minLength={8}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Confirmar Nueva Contraseña
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Repite la nueva contraseña"
                          required
                          minLength={8}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={saving}
                        className="flex-1"
                      >
                        {saving ? 'Cambiando...' : 'Cambiar Contraseña'}
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          setShowPasswordChange(false);
                          setCurrentPasswordForChange('');
                          setNewPassword('');
                          setConfirmPassword('');
                          setError('');
                        }}
                        variant="secondary"
                        className="flex-1"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};