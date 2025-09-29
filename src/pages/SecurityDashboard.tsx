import React from 'react';
import { Button, StatCard, ListWidget, BarChart, NotificationWidget } from '../components/ui';
import { useAuth } from '../hooks/useAuth';

const SecurityDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  // Mock data - en producción vendría de la API
  const cameraStatus = {
    total: 12,
    active: 11,
    inactive: 1,
    facialRecognition: true,
    ocrDetection: true
  };

  const recentAlerts = [
    {
      id: '1',
      title: 'Acceso no autorizado',
      message: 'Puerta principal - Persona no identificada intentó acceder al edificio',
      type: 'error' as const,
      timestamp: 'Hace 3 min',
      isRead: false
    },
    {
      id: '2',
      title: 'Visitante sin registro',
      message: 'Vehículo con patente ABC-123 estacionó sin autorización previa',
      type: 'warning' as const,
      timestamp: 'Hace 12 min',
      isRead: false
    },
    {
      id: '3',
      title: 'Movimiento sospechoso',
      message: 'Área de estacionamiento - Actividad inusual detectada por IA',
      type: 'warning' as const,
      timestamp: 'Hace 28 min',
      isRead: false
    },
    {
      id: '4',
      title: 'Acceso denegado',
      message: 'Tarjeta de residente vencida - Unidad 15B',
      type: 'info' as const,
      timestamp: 'Hace 45 min',
      isRead: true
    }
  ];

  const accessLog = [
    {
      id: '1',
      title: 'Entrada - María González',
      subtitle: 'Unidad 8A - Puerta principal',
      status: 'Permitido',
      statusColor: 'green' as const,
      icon: <span className="text-green-500">➡️</span>
    },
    {
      id: '2',
      title: 'Salida - Carlos López',
      subtitle: 'Unidad 12C - Puerta trasera',
      status: 'Permitido',
      statusColor: 'green' as const,
      icon: <span className="text-blue-500">⬅️</span>
    },
    {
      id: '3',
      title: 'Entrada - Visitante Juan Pérez',
      subtitle: 'Autorizado por Unidad 5B',
      status: 'Permitido',
      statusColor: 'green' as const,
      icon: <span className="text-green-500">➡️</span>
    },
    {
      id: '4',
      title: 'Intento de acceso',
      subtitle: 'Persona no identificada - Puerta principal',
      status: 'Denegado',
      statusColor: 'red' as const,
      icon: <span className="text-red-500">🚫</span>
    },
    {
      id: '5',
      title: 'Entrada - Técnico Mantenimiento',
      subtitle: 'Servicio autorizado - Ascensor',
      status: 'Permitido',
      statusColor: 'green' as const,
      icon: <span className="text-green-500">➡️</span>
    }
  ];

  const incidentStats = [
    { label: 'Lun', value: 2 },
    { label: 'Mar', value: 1 },
    { label: 'Mié', value: 4 },
    { label: 'Jue', value: 3 },
    { label: 'Vie', value: 2 },
    { label: 'Sáb', value: 1 },
    { label: 'Dom', value: 0 }
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-secondary-200 rounded-lg mb-8">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-secondary-900 font-heading">
                Panel de Seguridad
              </h1>
              <p className="text-secondary-600 mt-1">
                Monitoreo en tiempo real y control de accesos
              </p>
            </div>
            <div className="flex space-x-3">
              <Button variant="outline" size="sm">
                <span className="mr-2">📹</span>
                Ver Cámaras
              </Button>
              <Button variant="outline" size="sm">
                <span className="mr-2">📊</span>
                Reporte Diario
              </Button>
              <Button variant="outline" size="sm" onClick={logout}>
                <span className="mr-2">🚪</span>
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column - Cameras & Stats */}
          <div className="lg:col-span-2 space-y-8">

            {/* Camera Panel */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 font-heading">📹 Panel de Cámaras</h2>
                <Button variant="primary" size="sm">
                  Ver Todas las Cámaras
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard
                  title="Cámaras Totales"
                  value={cameraStatus.total}
                  subtitle="Instaladas en el edificio"
                  icon={<span className="text-2xl">📹</span>}
                />
                <StatCard
                  title="Cámaras Activas"
                  value={`${cameraStatus.active}/${cameraStatus.total}`}
                  subtitle="Funcionando correctamente"
                  icon={<span className="text-2xl">✅</span>}
                  trend={{ value: 91.7, label: 'operativas', isPositive: true }}
                />
                <StatCard
                  title="Reconocimiento Facial"
                  value={cameraStatus.facialRecognition ? 'Activo' : 'Inactivo'}
                  subtitle="IA funcionando"
                  icon={<span className="text-2xl">{cameraStatus.facialRecognition ? '🤖' : '⚠️'}</span>}
                />
                <StatCard
                  title="Detección OCR"
                  value={cameraStatus.ocrDetection ? 'Activo' : 'Inactivo'}
                  subtitle="Lectura de patentes"
                  icon={<span className="text-2xl">{cameraStatus.ocrDetection ? '🔤' : '⚠️'}</span>}
                />
              </div>

              {/* Camera Grid Preview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="aspect-video bg-secondary-100 rounded-lg border border-secondary-200 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl mb-2">📹</div>
                      <div className="text-xs text-secondary-600">Cámara {i + 1}</div>
                      <div className="text-xs text-green-600 font-medium">En línea</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h2 className="text-xl font-semibold text-secondary-900 font-heading mb-6">📊 Estadísticas de Incidentes</h2>
              <BarChart
                title="Incidentes por día (esta semana)"
                data={incidentStats}
              />
            </div>

          </div>

          {/* Right Column - Alerts & Access Log */}
          <div className="space-y-8">

            {/* Recent Alerts */}
            <NotificationWidget
              title="🚨 Alertas Recientes"
              notifications={recentAlerts}
            />

            {/* Access Log */}
            <ListWidget
              title="📝 Registro de Accesos"
              items={accessLog}
              emptyMessage="No hay registros de acceso recientes"
            />

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">⚡ Acciones Rápidas</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">🚪</span>
                  Control de Accesos
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">👥</span>
                  Gestionar Visitantes
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">📋</span>
                  Ver Reportes
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <span className="mr-2">⚙️</span>
                  Configurar Alertas
                </Button>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
              <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4">🔧 Estado del Sistema</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Servidor IA</span>
                  <span className="font-medium text-green-600">🟢 Operativo</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Base de datos</span>
                  <span className="font-medium text-green-600">🟢 Conectado</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Sistema de backup</span>
                  <span className="font-medium text-yellow-600">🟡 Sincronizando</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Última actualización</span>
                  <span className="font-medium text-secondary-900">Hace 2 min</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;