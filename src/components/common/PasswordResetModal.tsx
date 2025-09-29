import React, { useState } from 'react';
import { Button } from '../ui';
import api from '../../services/api';

interface PasswordResetModalProps {
  onClose: () => void;
}

export const PasswordResetModal: React.FC<PasswordResetModalProps> = ({ onClose }) => {
  const [step, setStep] = useState<'request' | 'confirm'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await api.post('/accounts/password-reset-request/', { email });
      setMessage('Se ha enviado un token de recuperación a tu correo electrónico. Revisa tu bandeja de entrada.');
      setStep('confirm');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.email?.[0] || 'Error al solicitar recuperación');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (newPassword.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/accounts/password-reset-confirm/', {
        token,
        new_password: newPassword
      });
      setMessage('Contraseña cambiada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.');
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.token?.[0] || 'Error al cambiar contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4">
        {/* Header */}
        <div className="bg-primary-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold">
            {step === 'request' ? 'Recuperar Contraseña' : 'Cambiar Contraseña'}
          </h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-primary-700 rounded-full p-2"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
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

          {/* Formulario para solicitar recuperación */}
          {step === 'request' && (
            <form onSubmit={handleRequestReset}>
              <div className="mb-4">
                <p className="text-gray-600 text-sm mb-4">
                  Ingresa tu correo electrónico para recibir un token de recuperación.
                </p>
                
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="usuario@condominio.com"
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Enviando...' : 'Enviar Token'}
                </Button>
                <Button
                  type="button"
                  onClick={onClose}
                  variant="secondary"
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setStep('confirm')}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  ¿Ya tienes un token? Haz clic aquí
                </button>
              </div>
            </form>
          )}

          {/* Formulario para confirmar cambio de contraseña */}
          {step === 'confirm' && (
            <form onSubmit={handleConfirmReset}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Token de Recuperación
                  </label>
                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ingresa el token recibido por email"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Revisa tu correo electrónico y copia el token aquí
                  </p>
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
                    Confirmar Contraseña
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
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Cambiando...' : 'Cambiar Contraseña'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setStep('request')}
                  variant="secondary"
                  className="flex-1"
                >
                  Volver
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};