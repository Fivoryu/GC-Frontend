import React, { useState } from 'react';
import { Button, StatCard, ListWidget, BarChart, NotificationWidget } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { UserManager } from '../components/admin/UserManager';
import { RoleManagerModal } from '../components/admin/RoleManagerModal';
import { DashboardHeader } from '../components/common/DashboardHeader';

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [showUserManager, setShowUserManager] = useState(false);
  const [showRoleManager, setShowRoleManager] = useState(false);
  // Mock data - en producción vendría de la API
  const userStats = {
    total: 245,
    active: 198,
    inactive: 47
  };

  const financeData = [
    { label: 'Ene', ingresos: 45000, egresos: 32000 },
    { label: 'Feb', ingresos: 52000, egresos: 38000 },
    { label: 'Mar', ingresos: 48000, egresos: 35000 },
    { label: 'Abr', ingresos: 55000, egresos: 42000 },
    { label: 'May', ingresos: 49000, egresos: 36000 },
    { label: 'Jun', ingresos: 58000, egresos: 45000 }
  ];

  const pendingTasks = [
    {
      id: '1',
      title: 'Reparar ascensor piso 5',
      subtitle: 'Reportado hace 3 días',
      status: 'Urgente',
      statusColor: 'red' as const,
      icon: <span className="text-red-500">🔧</span>
    },
    {
      id: '2',
      title: 'Mantenimiento piscina',
      subtitle: 'Programado para mañana',
      status: 'Pendiente',
      statusColor: 'yellow' as const,
      icon: <span className="text-blue-500">🏊</span>
    },
    {
      id: '3',
      title: 'Revisar sistema eléctrico',
      subtitle: 'Chequeo mensual',
      status: 'En proceso',
      statusColor: 'blue' as const,
      icon: <span className="text-yellow-500">⚡</span>
    }
  ];

  const recentAlerts = [
    {
      id: '1',
      title: 'Acceso no autorizado detectado',
      message: 'Puerta principal - Usuario desconocido',
      type: 'warning' as const,
      timestamp: 'Hace 5 min',
      isRead: false
    },
    {
      id: '2',
      title: 'Cámara desconectada',
      message: 'Cámara sector A - Piso 3',
      type: 'error' as const,
      timestamp: 'Hace 12 min',
      isRead: false
    },
    {
      id: '3',
      title: 'Movimiento sospechoso',
      message: 'Área común - Nivel 2',
      type: 'info' as const,
      timestamp: 'Hace 1 hora',
      isRead: true
    }
  ];

  const morosidadData = [
    { label: 'Ene', value: 15 },
    { label: 'Feb', value: 12 },
    { label: 'Mar', value: 18 },
    { label: 'Abr', value: 22 },
    { label: 'May', value: 16 },
    { label: 'Jun', value: 14 }
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <DashboardHeader 
        title="Panel de Administración"
        subtitle="Vista integral para gestión y control del condominio"
        userName={user?.email}
      />

      {/* Main Content */}
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column - Users & Finance */}
          <div className="lg:col-span-2 space-y-8">

            {/* Users Section */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 font-heading">👥 Gestión de Usuarios</h2>
                <div className="flex space-x-3">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowUserManager(true)}
                  >
                    Gestionar Usuarios
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowRoleManager(true)}
                  >
                    Roles y Permisos
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  title="Total Usuarios"
                  value={userStats.total}
                  subtitle="Registrados en el sistema"
                  icon={<span className="text-2xl">👥</span>}
                />
                <StatCard
                  title="Usuarios Activos"
                  value={userStats.active}
                  subtitle={`${Math.round((userStats.active / userStats.total) * 100)}% del total`}
                  icon={<span className="text-2xl">✅</span>}
                  trend={{ value: 5.2, label: 'vs mes anterior', isPositive: true }}
                />
                <StatCard
                  title="Usuarios Inactivos"
                  value={userStats.inactive}
                  subtitle="Requieren atención"
                  icon={<span className="text-2xl">⚠️</span>}
                />
              </div>
            </div>

            {/* Finance Section */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 font-heading">💰 Gestión Financiera</h2>
                <Button variant="outline" size="sm">Configurar Expensas</Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-secondary-900 mb-4">Ingresos vs Egresos</h3>
                  <BarChart
                    title=""
                    data={[
                      { label: 'Ingresos', value: 357000, color: '#10B981' },
                      { label: 'Egresos', value: 228000, color: '#EF4444' }
                    ]}
                  />
                </div>
                <div className="space-y-4">
                  <StatCard
                    title="Morosidad Total"
                    value="$12,450"
                    subtitle="3 unidades con deuda"
                    icon={<span className="text-2xl">💸</span>}
                    trend={{ value: -8.3, label: 'vs mes anterior', isPositive: true }}
                  />
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="font-medium text-red-800 mb-2">Top Deudores</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Unidad 15B</span>
                        <span className="font-medium">$3,200</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unidad 8A</span>
                        <span className="font-medium">$2,850</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unidad 22C</span>
                        <span className="font-medium">$2,150</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Areas Comunes */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 font-heading">📅 Áreas Comunes</h2>
                <Button variant="outline" size="sm">Configurar Disponibilidad</Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                  title="Reservas Hoy"
                  value="8"
                  subtitle="4 confirmadas, 4 pendientes"
                  icon={<span className="text-2xl">📅</span>}
                />
                <StatCard
                  title="Reservas Semana"
                  value="42"
                  subtitle="Promedio diario: 6"
                  icon={<span className="text-2xl">📊</span>}
                  trend={{ value: 12.5, label: 'vs semana anterior', isPositive: true }}
                />
                <StatCard
                  title="Ocupación Promedio"
                  value="68%"
                  subtitle="Piscina y gimnasio más usados"
                  icon={<span className="text-2xl">📈</span>}
                />
              </div>
            </div>

          </div>

          {/* Right Column - Security & Maintenance */}
          <div className="space-y-8">

            {/* Security */}
            <div className="space-y-6">
              <NotificationWidget
                title="🔒 Alertas de Seguridad"
                notifications={recentAlerts}
              />
              <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
                <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">📹 Estado de Cámaras</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-secondary-600">Cámaras activas</span>
                    <span className="font-medium text-green-600">12/12</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-secondary-600">Reconocimiento facial</span>
                    <span className="font-medium text-green-600">Activo</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-secondary-600">Detección OCR</span>
                    <span className="font-medium text-green-600">Activo</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Maintenance */}
            <ListWidget
              title="🔧 Tareas de Mantenimiento"
              items={pendingTasks}
              emptyMessage="No hay tareas pendientes"
            />

            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">💵 Costos Recientes</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-secondary-600">Reparación ascensor</span>
                  <span className="font-medium">$2,450</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-secondary-600">Mantenimiento piscina</span>
                  <span className="font-medium">$890</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-secondary-600">Sistema eléctrico</span>
                  <span className="font-medium">$1,200</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Analytics Section */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h2 className="text-xl font-semibold text-secondary-900 font-heading mb-6">
              📊 Reportes y Analítica
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <BarChart
                title="Morosidad Predictiva (%)"
                data={morosidadData}
              />
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-secondary-900">Acciones Rápidas</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="justify-start">
                    <span className="mr-2">📊</span>
                    Reporte Mensual
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <span className="mr-2">💰</span>
                    Análisis Financiero
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <span className="mr-2">🏠</span>
                    Estado Unidades
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <span className="mr-2">📈</span>
                    Tendencias
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal para gestión de usuarios */}
      {showUserManager && (
        <UserManager onClose={() => setShowUserManager(false)} />
      )}

      {/* Modal para gestión de roles */}
      {showRoleManager && (
        <RoleManagerModal onClose={() => setShowRoleManager(false)} />
      )}
    </div>
  );
};

export default AdminDashboard;