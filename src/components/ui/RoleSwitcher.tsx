import React, { useState } from 'react';
// Update the import path if necessary, or create the file if missing
import { useAuth, UserRole } from '../../hooks/useAuth';

const RoleSwitcher: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const roles: { value: UserRole; label: string; description: string }[] = [
    { value: 'ADMINISTRADOR', label: 'Administrador', description: 'Acceso completo al sistema' },
    { value: 'RESIDENTE', label: 'Residente', description: 'Acceso a funciones personales' },
    { value: 'SEGURIDAD', label: 'Personal de Seguridad', description: 'Control de seguridad y accesos' },
    { value: 'MANTENIMIENTO', label: 'Personal de Mantenimiento', description: 'Gestión de mantenimientos' },
    { value: 'INQUILINO', label: 'Inquilino', description: 'Acceso limitado similar a residente' },
  ];

  const handleRoleChange = (newRole: UserRole) => {
    // En una aplicación real, esto haría una llamada a la API
    // Para esta demo, simulamos cambiando el usuario
    const mockUsers = {
      ADMIN: { id: '1', name: 'Admin User', email: 'admin@gc.com', role: 'ADMIN' as UserRole },
      RESIDENTE: { id: '2', name: 'Juan Pérez', email: 'residente@gc.com', role: 'RESIDENTE' as UserRole },
      SEGURIDAD: { id: '3', name: 'Carlos López', email: 'seguridad@gc.com', role: 'SEGURIDAD' as UserRole },
      MANTENIMIENTO: { id: '4', name: 'María García', email: 'mantenimiento@gc.com', role: 'MANTENIMIENTO' as UserRole },
      INQUILINO: { id: '5', name: 'Ana Rodríguez', email: 'inquilino@gc.com', role: 'INQUILINO' as UserRole },
    };

    // Simular cambio de usuario (en producción esto vendría del backend)
    localStorage.setItem('demoRole', newRole);
    window.location.reload(); // Recargar para aplicar el cambio
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-50 bg-primary-600 text-white p-3 rounded-full shadow-lg hover:bg-primary-700 transition-colors"
        title="Cambiar Rol (Demo)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-white rounded-lg shadow-lg border border-secondary-200 p-4 min-w-64">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-secondary-900 font-heading">
            Cambiar Rol (Demo)
          </h3>
          <button
            onClick={() => setIsOpen(false)}
            className="text-secondary-400 hover:text-secondary-600 p-1"
            title="Cerrar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="space-y-2">
          {roles.map((role) => (
            <button
              key={role.value}
              onClick={() => handleRoleChange(role.value)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                user?.role === role.value
                  ? 'bg-primary-50 border-primary-300 text-primary-800'
                  : 'border-secondary-200 text-secondary-700 hover:bg-secondary-50'
              }`}
            >
              <div className="font-medium text-sm">{role.label}</div>
              <div className="text-xs text-secondary-500 mt-1">{role.description}</div>
            </button>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-secondary-200">
          <p className="text-xs text-secondary-500">
            Rol actual: <span className="font-medium text-primary-600">{user?.role}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSwitcher;