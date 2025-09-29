import React, { useState, useEffect } from 'react';
import { Button } from '../ui';
import api from '../../services/api';

interface Role {
  id: number;
  nombre: string;
  descripcion: string;
  fecha_creacion: string;
  fecha_modificacion: string;
}

interface Permission {
  id: number;
  name: string;
  content_type: string;
  codename: string;
}

interface RoleManagerModalProps {
  onClose: () => void;
  isModal?: boolean;
}

export const RoleManagerModal: React.FC<RoleManagerModalProps> = ({ onClose, isModal = true }) => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Estados para el formulario de rol
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await api.get('/accounts/roles/');
      setRoles(response.data.results || response.data);
    } catch (err: any) {
      setError('Error al cargar roles');
      console.error('Error fetching roles:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      // Intentamos obtener permisos del sistema
      const response = await api.get('/accounts/permissions/');
      setPermissions(response.data.results || response.data);
    } catch (err: any) {
      console.error('Error fetching permissions:', err);
      // Si no existe el endpoint, creamos algunos permisos básicos para demostración
      setPermissions([
        { id: 1, name: 'Gestionar usuarios', content_type: 'accounts', codename: 'manage_users' },
        { id: 2, name: 'Ver reportes', content_type: 'analytics', codename: 'view_reports' },
        { id: 3, name: 'Gestionar finanzas', content_type: 'finance', codename: 'manage_finances' },
        { id: 4, name: 'Gestionar mantenimiento', content_type: 'maintenance', codename: 'manage_maintenance' },
        { id: 5, name: 'Gestionar seguridad', content_type: 'security', codename: 'manage_security' },
        { id: 6, name: 'Gestionar áreas comunes', content_type: 'common_areas', codename: 'manage_common_areas' },
        { id: 7, name: 'Comunicaciones', content_type: 'communication', codename: 'manage_communications' },
        { id: 8, name: 'Ver bitácora', content_type: 'accounts', codename: 'view_logs' },
      ]);
    }
  };

  const handleCreateRole = () => {
    setSelectedRole(null);
    setIsEditing(true);
    setRoleName('');
    setRoleDescription('');
    setSelectedPermissions([]);
    setError('');
    setMessage('');
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setIsEditing(true);
    setRoleName(role.nombre);
    setRoleDescription(role.descripcion);
    setSelectedPermissions([]); // En un sistema real obtendríamos los permisos del rol
    setError('');
    setMessage('');
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      setError('El nombre del rol es requerido');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const roleData = {
        nombre: roleName.trim(),
        descripcion: roleDescription.trim(),
        permisos: selectedPermissions, // En un sistema real esto se manejaría diferente
      };

      if (selectedRole) {
        // Editar rol existente
        await api.put(`/accounts/roles/${selectedRole.id}/`, roleData);
        setMessage('Rol actualizado exitosamente');
      } else {
        // Crear nuevo rol
        await api.post('/accounts/roles/', roleData);
        setMessage('Rol creado exitosamente');
      }

      await fetchRoles();
      setIsEditing(false);
      setSelectedRole(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.response?.data?.nombre?.[0] || 'Error al guardar rol');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (role: Role) => {
    if (!window.confirm(`¿Estás seguro de eliminar el rol "${role.nombre}"?`)) {
      return;
    }

    try {
      setLoading(true);
      await api.delete(`/accounts/roles/${role.id}/`);
      setMessage('Rol eliminado exitosamente');
      await fetchRoles();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al eliminar rol');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionToggle = (permissionId: number) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const filteredRoles = roles.filter(role =>
    role.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const content = (
    <div className="flex-1 p-6 overflow-hidden">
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

      {/* Resto del contenido... */}
      <div className="flex gap-6 h-full">
        {/* Lista de roles */}
        <div className="w-1/2 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Roles del Sistema</h3>
            <Button onClick={handleCreateRole} variant="primary" size="sm">
              Crear Rol
            </Button>
          </div>

          {/* Búsqueda */}
          <input
            type="text"
            placeholder="Buscar roles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 mb-4"
          />

          {/* Lista de roles */}
          <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg">
            {loading && filteredRoles.length === 0 ? (
              <div className="p-4 text-center">Cargando roles...</div>
            ) : filteredRoles.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No se encontraron roles
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredRoles.map((role) => (
                  <div key={role.id} className="p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{role.nombre}</h4>
                        <p className="text-sm text-gray-600 mt-1">{role.descripcion}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          Creado: {new Date(role.fecha_creacion).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          onClick={() => handleEditRole(role)}
                          variant="secondary"
                          size="sm"
                        >
                          Editar
                        </Button>
                        <Button
                          onClick={() => handleDeleteRole(role)}
                          variant="secondary"
                          size="sm"
                        >
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Formulario de creación/edición */}
        <div className="w-1/2 flex flex-col">
          {isEditing ? (
            <form onSubmit={handleSaveRole} className="flex flex-col h-full">
              <h3 className="text-lg font-semibold mb-4">
                {selectedRole ? 'Editar Rol' : 'Crear Nuevo Rol'}
              </h3>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Rol
                  </label>
                  <input
                    type="text"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Ej: Administrador de Finanzas"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={roleDescription}
                    onChange={(e) => setRoleDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    rows={3}
                    placeholder="Describe las responsabilidades de este rol..."
                  />
                </div>
              </div>

              {/* Permisos */}
              <div className="flex-1 flex flex-col">
                <h4 className="font-medium text-gray-900 mb-3">Permisos del Rol</h4>
                <div className="flex-1 overflow-y-auto border border-gray-200 rounded-lg p-4">
                  <div className="space-y-2">
                    {permissions.map((permission) => (
                      <label key={permission.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedPermissions.includes(permission.id)}
                          onChange={() => handlePermissionToggle(permission.id)}
                          className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-3 text-sm text-gray-700">
                          <span className="font-medium">{permission.name}</span>
                          <span className="text-gray-500 ml-2">({permission.content_type})</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? 'Guardando...' : (selectedRole ? 'Actualizar' : 'Crear')} Rol
                </Button>
                <Button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  variant="secondary"
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <div className="text-4xl mb-4">🔐</div>
                <p>Selecciona "Crear Rol" o "Editar" un rol existente</p>
                <p className="text-sm mt-2">para gestionar roles y permisos</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Si no es modal, renderizar como contenido de página
  if (!isModal) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
        <div className="bg-primary-600 text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-xl font-semibold">Gestión de Roles y Permisos</h2>
        </div>
        {content}
      </div>
    );
  }

  // Renderizar como modal
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-6xl mx-4 h-5/6 flex flex-col">
        {/* Header */}
        <div className="bg-primary-600 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold">Gestión de Roles y Permisos</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-primary-700 rounded-full p-2"
          >
            ✕
          </button>
        </div>
        {content}
      </div>
    </div>
  );
};