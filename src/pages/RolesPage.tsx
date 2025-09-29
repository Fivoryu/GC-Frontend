import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../components/common/DashboardHeader';
import { Button } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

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

const RolesPage: React.FC = () => {
  const { user } = useAuth();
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
      const response = await api.get('/accounts/permisos/');
      setPermissions(response.data.results || response.data);
    } catch (err: any) {
      console.error('Error fetching permissions:', err);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      setError('El nombre del rol es obligatorio');
      return;
    }

    try {
      setLoading(true);
      const roleData = {
        nombre: roleName.trim(),
        descripcion: roleDescription.trim(),
        permisos: selectedPermissions
      };
      
      await api.post('/accounts/roles/', roleData);
      await fetchRoles();
      resetForm();
      setMessage('Rol creado exitosamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al crear rol');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    try {
      setLoading(true);
      const roleData = {
        nombre: roleName.trim(),
        descripcion: roleDescription.trim(),
        permisos: selectedPermissions
      };
      
      await api.put(`/accounts/roles/${selectedRole.id}/`, roleData);
      await fetchRoles();
      resetForm();
      setIsEditing(false);
      setSelectedRole(null);
      setMessage('Rol actualizado exitosamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al actualizar rol');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (roleId: number) => {
    if (!confirm('¿Estás seguro de eliminar este rol?')) return;
    
    try {
      setLoading(true);
      await api.delete(`/accounts/roles/${roleId}/`);
      await fetchRoles();
      setMessage('Rol eliminado exitosamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al eliminar rol');
    } finally {
      setLoading(false);
    }
  };

  const handleEditRole = async (role: Role) => {
    try {
      setSelectedRole(role);
      setRoleName(role.nombre);
      setRoleDescription(role.descripcion);
      setIsEditing(true);

      // Obtener los permisos del rol
      const response = await api.get(`/accounts/roles/${role.id}/permisos/`);
      const rolePermissions = response.data.map((p: Permission) => p.id);
      setSelectedPermissions(rolePermissions);
    } catch (err: any) {
      console.error('Error loading role permissions:', err);
      setSelectedPermissions([]);
    }
  };

  const resetForm = () => {
    setRoleName('');
    setRoleDescription('');
    setSelectedPermissions([]);
    setError('');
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

  const filteredPermissions = permissions.filter(permission =>
    permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    permission.codename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && roles.length === 0) {
    return (
      <div className="p-8">
        <DashboardHeader 
          title="Roles y Permisos"
          subtitle="Administrar roles del sistema y asignar permisos"
          userName={user?.email}
        />
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4">Cargando roles...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <DashboardHeader 
        title="Roles y Permisos"
        subtitle="Administrar roles del sistema y asignar permisos"
        userName={user?.email}
      />

      <div className="mt-8">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => setError('')}
              className="text-red-500 hover:text-red-700 mt-2"
            >
              Cerrar
            </button>
          </div>
        )}

        {message && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-green-700">{message}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Panel de roles */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Roles del Sistema</h3>
              <Button
                onClick={() => {
                  setIsEditing(false);
                  setSelectedRole(null);
                  resetForm();
                }}
                variant="primary"
              >
                Crear Nuevo Rol
              </Button>
            </div>

            {/* Búsqueda */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Buscar roles..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Lista de roles */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow">
              {filteredRoles.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No se encontraron roles</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredRoles.map((role) => (
                    <div key={role.id} className="p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{role.nombre}</h4>
                          <p className="text-sm text-gray-600 mt-1">{role.descripcion}</p>
                          <p className="text-xs text-gray-400 mt-2">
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
                            onClick={() => handleDeleteRole(role.id)}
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

          {/* Panel de formulario */}
          <div>
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">
                {isEditing ? `Editar Rol: ${selectedRole?.nombre}` : 'Crear Nuevo Rol'}
              </h3>

              <form onSubmit={isEditing ? handleUpdateRole : handleCreateRole}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre del Rol *
                    </label>
                    <input
                      type="text"
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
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
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Permisos
                    </label>
                    <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg">
                      {filteredPermissions.map((permission) => (
                        <label
                          key={permission.id}
                          className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedPermissions.includes(permission.id)}
                            onChange={() => handlePermissionToggle(permission.id)}
                            className="rounded border-gray-300 text-primary-600 shadow-sm focus:border-primary-300 focus:ring focus:ring-primary-200 focus:ring-opacity-50"
                          />
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-700">
                              {permission.name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {permission.content_type} - {permission.codename}
                            </div>
                          </div>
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
                    {loading ? 'Guardando...' : (isEditing ? 'Actualizar Rol' : 'Crear Rol')}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setSelectedRole(null);
                      resetForm();
                    }}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RolesPage;