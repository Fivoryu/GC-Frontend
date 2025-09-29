import React from 'react';
import { Button, StatCard, ListWidget, NotificationWidget } from '../components/ui';
import { useAuth } from '../hooks/useAuth';

const MaintenanceDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  // Mock data - en producción vendría de la API
  const tasksStats = {
    total: 12,
    pending: 5,
    inProgress: 3,
    completed: 4
  };

  const myTasks = [
    {
      id: '1',
      title: 'Reparar fuga en baño Unidad 15B',
      subtitle: 'Reportado por residente - Prioridad alta',
      status: 'En proceso',
      statusColor: 'blue' as const,
      icon: <span className="text-blue-500">🔧</span>,
      action: <Button variant="outline" size="sm">Actualizar</Button>
    },
    {
      id: '2',
      title: 'Mantenimiento preventivo ascensor',
      subtitle: 'Revisión mensual programada',
      status: 'Pendiente',
      statusColor: 'yellow' as const,
      icon: <span className="text-orange-500">⬆️</span>,
      action: <Button variant="outline" size="sm">Iniciar</Button>
    },
    {
      id: '3',
      title: 'Reemplazar bombillas pasillo piso 3',
      subtitle: '3 bombillas fundidas',
      status: 'Pendiente',
      statusColor: 'yellow' as const,
      icon: <span className="text-yellow-500">💡</span>,
      action: <Button variant="outline" size="sm">Iniciar</Button>
    },
    {
      id: '4',
      title: 'Limpieza de filtros piscina',
      subtitle: 'Mantenimiento semanal',
      status: 'Completada',
      statusColor: 'green' as const,
      icon: <span className="text-green-500">✅</span>,
      action: <Button variant="ghost" size="sm">Ver detalles</Button>
    },
    {
      id: '5',
      title: 'Revisar sistema eléctrico sector A',
      subtitle: 'Chequeo de rutina',
      status: 'Pendiente',
      statusColor: 'yellow' as const,
      icon: <span className="text-red-500">⚡</span>,
      action: <Button variant="outline" size="sm">Iniciar</Button>
    }
  ];

  const preventiveMaintenance = [
    {
      id: '1',
      title: 'Revisión mensual ascensores',
      subtitle: 'Próxima: 25 Ene 2025 - 09:00',
      status: 'Programada',
      statusColor: 'blue' as const,
      icon: <span className="text-blue-500">📅</span>
    },
    {
      id: '2',
      title: 'Mantenimiento generador eléctrico',
      subtitle: 'Próxima: 02 Feb 2025 - 14:00',
      status: 'Programada',
      statusColor: 'blue' as const,
      icon: <span className="text-yellow-500">⚡</span>
    },
    {
      id: '3',
      title: 'Limpieza tanque de agua',
      subtitle: 'Próxima: 10 Feb 2025 - 08:00',
      status: 'Programada',
      statusColor: 'blue' as const,
      icon: <span className="text-blue-500">💧</span>
    },
    {
      id: '4',
      title: 'Inspección sistema contra incendios',
      subtitle: 'Próxima: 15 Feb 2025 - 10:00',
      status: 'Programada',
      statusColor: 'blue' as const,
      icon: <span className="text-red-500">🚒</span>
    }
  ];

  const notifications = [
    {
      id: '1',
      title: 'Nueva tarea asignada',
      message: 'Se te ha asignado la reparación de la fuga en baño Unidad 15B. Prioridad alta.',
      type: 'info' as const,
      timestamp: 'Hace 1 hora',
      isRead: false
    },
    {
      id: '2',
      title: 'Cambio en tarea programada',
      message: 'La revisión del ascensor ha sido reprogramada para el viernes 24 de enero.',
      type: 'warning' as const,
      timestamp: 'Hace 3 horas',
      isRead: false
    },
    {
      id: '3',
      title: 'Tarea completada',
      message: 'La limpieza de filtros de piscina ha sido marcada como completada.',
      type: 'success' as const,
      timestamp: 'Hace 6 horas',
      isRead: true
    },
    {
      id: '4',
      title: 'Recordatorio de mantenimiento',
      message: 'Recuerda completar el reporte de costos para la reparación del mes pasado.',
      type: 'info' as const,
      timestamp: 'Hace 1 día',
      isRead: true
    }
  ];

  const recentCosts = [
    { description: 'Reparación grifería cocina Unidad 8A', amount: 450, date: '20 Ene 2025' },
    { description: 'Reemplazo bombillas pasillo piso 2', amount: 120, date: '18 Ene 2025' },
    { description: 'Mantenimiento mensual ascensor', amount: 850, date: '15 Ene 2025' },
    { description: 'Limpieza tanque agua', amount: 320, date: '12 Ene 2025' }
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-secondary-200 rounded-lg mb-8">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-secondary-900 font-heading">
                Panel de Mantenimiento
              </h1>
              <p className="text-secondary-600 mt-1">
                Gestiona tus tareas asignadas y mantenimientos preventivos
              </p>
            </div>
            <Button variant="primary">
              <span className="mr-2">📝</span>
              Reportar Incidencia
            </Button>
            <Button variant="outline" onClick={logout}>
              <span className="mr-2">🚪</span>
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column - Tasks & Stats */}
          <div className="lg:col-span-2 space-y-8">

            {/* Tasks Overview */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h2 className="text-xl font-semibold text-secondary-900 font-heading mb-6">📋 Resumen de Tareas</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  title="Total Tareas"
                  value={tasksStats.total}
                  subtitle="Asignadas este mes"
                  icon={<span className="text-2xl">📊</span>}
                />
                <StatCard
                  title="Pendientes"
                  value={tasksStats.pending}
                  subtitle="Requieren atención"
                  icon={<span className="text-2xl">⏳</span>}
                />
                <StatCard
                  title="En Proceso"
                  value={tasksStats.inProgress}
                  subtitle="Actualmente trabajando"
                  icon={<span className="text-2xl">🔄</span>}
                />
                <StatCard
                  title="Completadas"
                  value={tasksStats.completed}
                  subtitle="Este mes"
                  icon={<span className="text-2xl">✅</span>}
                  trend={{ value: 25, label: 'vs mes anterior', isPositive: true }}
                />
              </div>
            </div>

            {/* My Tasks */}
            <ListWidget
              title="🔧 Mis Tareas Asignadas"
              items={myTasks}
              emptyMessage="No tienes tareas asignadas"
            />

            {/* Preventive Maintenance */}
            <ListWidget
              title="📅 Mantenimiento Preventivo"
              items={preventiveMaintenance}
              emptyMessage="No hay mantenimientos programados"
            />

          </div>

          {/* Right Column - Notifications & Reports */}
          <div className="space-y-8">

            {/* Notifications */}
            <NotificationWidget
              title="🔔 Notificaciones"
              notifications={notifications}
            />

            {/* Recent Costs */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">💵 Costos Recientes</h3>
              <div className="space-y-3">
                {recentCosts.map((cost, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-secondary-100 last:border-b-0">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-secondary-900">{cost.description}</p>
                      <p className="text-xs text-secondary-500">{cost.date}</p>
                    </div>
                    <span className="font-medium text-secondary-900">${cost.amount}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4">
                Ver Reporte Completo
              </Button>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">⚡ Acciones Rápidas</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">📝</span>
                  Nuevo Reporte de Costos
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">🔧</span>
                  Solicitar Repuestos
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">📋</span>
                  Ver Historial de Tareas
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">📞</span>
                  Contactar Supervisor
                </Button>
              </div>
            </div>

            {/* Work Hours */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">⏰ Horas de Trabajo</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-600">Esta semana</span>
                  <span className="font-medium">32h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-600">Este mes</span>
                  <span className="font-medium">128h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-600">Promedio diario</span>
                  <span className="font-medium">6.4h</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default MaintenanceDashboard;