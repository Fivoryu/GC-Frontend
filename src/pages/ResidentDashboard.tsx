import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, StatCard, ListWidget, NotificationWidget } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import {
  MdCalendarToday,
  MdLogout,
  MdCreditCard,
  MdSearch,
  MdAttachMoney,
  MdSchedule,
  MdCheckCircle,
  MdHistory,
  MdReceipt,
  MdPhone,
  MdReportProblem,
  MdAccountBalance,
  MdCelebration,
  MdExplore,
  MdPayment,
  MdAssignment,
  MdPool,
  MdFitnessCenter
} from 'react-icons/md';

const ResidentDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const accountStatus = {
    balance: -2500,
    nextDue: '2025-01-15',
    lastPayment: '2024-12-15'
  };

  const upcomingReservations = [
    {
      id: '1',
      title: 'Piscina',
      subtitle: 'Mañana 10:00 - 12:00',
      status: 'Confirmada',
      statusColor: 'green' as const,
      icon: <MdPool className="text-blue-500" />,
      action: <Button variant="outline" size="sm">Cancelar</Button>
    },
    {
      id: '2',
      title: 'Gimnasio',
      subtitle: 'Viernes 18:00 - 19:30',
      status: 'Pendiente',
      statusColor: 'yellow' as const,
      icon: <MdFitnessCenter className="text-red-500" />,
      action: <Button variant="outline" size="sm">Confirmar</Button>
    }
  ];

  const paymentHistory = [
    {
      id: '1',
      title: 'Expensas Diciembre 2024',
      subtitle: 'Pagado: $3,500 - 15 Dic 2024',
      status: 'Pagado',
      statusColor: 'green' as const,
      icon: <MdCheckCircle className="text-green-500" />,
      action: <Button variant="ghost" size="sm">Descargar</Button>
    },
    {
      id: '2',
      title: 'Expensas Noviembre 2024',
      subtitle: 'Pagado: $3,500 - 15 Nov 2024',
      status: 'Pagado',
      statusColor: 'green' as const,
      icon: <MdCheckCircle className="text-green-500" />,
      action: <Button variant="ghost" size="sm">Descargar</Button>
    }
  ];

  const announcements = [
    {
      id: '1',
      title: 'Mantenimiento programado',
      message: 'El próximo sábado 20 de enero se realizará mantenimiento del ascensor.',
      type: 'info' as const,
      timestamp: 'Hace 2 horas',
      isRead: false
    },
    {
      id: '2',
      title: 'Nueva política de estacionamiento',
      message: 'A partir del 1 de febrero, los visitantes deberán registrar sus vehículos.',
      type: 'warning' as const,
      timestamp: 'Hace 1 día',
      isRead: false
    }
  ];

  const notifications = [
    {
      id: '1',
      title: 'Vencimiento próximo',
      message: 'Tu cuota de enero vence en 5 días.',
      type: 'warning' as const,
      timestamp: 'Hace 30 min',
      isRead: false
    },
    {
      id: '2',
      title: 'Reserva confirmada',
      message: 'Tu reserva de piscina para mañana ha sido confirmada.',
      type: 'success' as const,
      timestamp: 'Hace 2 horas',
      isRead: false
    }
  ];

  return (
    <div className="p-8">
      <div className="bg-white shadow-sm border-b border-secondary-200 rounded-lg mb-8">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-secondary-900 font-heading">
                Mi Panel de Residente
              </h1>
              <p className="text-secondary-600 mt-1">
                Gestiona tus pagos, reservas y mantente informado
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="primary">
                <MdCalendarToday className="mr-2" />
                Reservar Área Común
              </Button>
              <Button variant="outline" onClick={logout}>
                <MdLogout className="mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <MdCelebration className="text-2xl text-blue-600" />
            <div>
              <h3 className="font-medium text-gray-900">¡Nuevas Funcionalidades Financieras Disponibles!</h3>
              <p className="text-sm text-gray-600">Ahora puedes consultar cuotas, realizar pagos en línea y ver tu historial completo</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/finanzas/cuotas')}>
              <MdExplore className="mr-1" />
              Explorar
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-secondary-900 font-heading flex items-center gap-2">
                <MdAttachMoney />
                Mis Finanzas
              </h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => navigate('/finanzas/cuotas')}>
                  <MdSearch className="mr-2" />
                  Ver Cuotas
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/finanzas/pagar')}>
                  <MdCreditCard className="mr-2" />
                  Pagar en Línea
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div onClick={() => navigate('/finanzas/cuotas')} className="cursor-pointer transform hover:scale-105 transition-all duration-200">
                <StatCard
                  title="Saldo Actual"
                  value={`$${Math.abs(accountStatus.balance).toLocaleString()}`}
                  subtitle={accountStatus.balance < 0 ? 'Deuda pendiente' : 'Saldo a favor'}
                  icon={<MdAttachMoney className={`text-2xl ${accountStatus.balance < 0 ? 'text-red-500' : 'text-green-500'}`} />}
                />
              </div>
              <div onClick={() => navigate('/finanzas/cuotas')} className="cursor-pointer transform hover:scale-105 transition-all duration-200">
                <StatCard
                  title="Próximo Vencimiento"
                  value={new Date(accountStatus.nextDue).toLocaleDateString('es-ES')}
                  subtitle="Expensas enero 2025"
                  icon={<MdSchedule className="text-2xl text-orange-500" />}
                />
              </div>
              <div onClick={() => navigate('/finanzas/historial')} className="cursor-pointer transform hover:scale-105 transition-all duration-200">
                <StatCard
                  title="Último Pago"
                  value={new Date(accountStatus.lastPayment).toLocaleDateString('es-ES')}
                  subtitle="$3,500 - Expensas dic"
                  icon={<MdCheckCircle className="text-2xl text-green-500" />}
                />
              </div>
            </div>

            <div className="border-t border-secondary-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-secondary-900">Historial de Pagos</h3>
                <Button variant="outline" size="sm" onClick={() => navigate('/finanzas/historial')}>
                  <MdHistory className="mr-2" />
                  Ver Todo el Historial
                </Button>
              </div>
              <ListWidget
                title=""
                items={paymentHistory}
                emptyMessage="No hay pagos registrados"
                className="border-0 shadow-none p-0"
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h2 className="text-xl font-semibold text-secondary-900 font-heading mb-6 flex items-center gap-2">
              <MdCalendarToday />
              Mis Reservas
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-secondary-900 mb-4">Próximas Reservas</h3>
                <ListWidget
                  title=""
                  items={upcomingReservations}
                  emptyMessage="No tienes reservas próximas"
                  className="border-0 shadow-none p-0"
                />
              </div>

              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-800 mb-2">Disponibilidad de Hoy</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Piscina</span>
                      <span className="text-green-600 font-medium">Disponible</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Gimnasio</span>
                      <span className="text-yellow-600 font-medium">Ocupado hasta 14:00</span>
                    </div>
                  </div>
                </div>

                <Button variant="outline" className="w-full">
                  <MdAssignment className="mr-2" />
                  Ver Todas mis Reservas
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <NotificationWidget
            title="Avisos y Comunicados"
            notifications={announcements}
          />

          <NotificationWidget
            title="Notificaciones"
            notifications={notifications}
          />

          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h3 className="text-lg font-semibold text-secondary-900 font-heading mb-4 flex items-center gap-2">
              <MdPayment />
              Acciones Rápidas
            </h3>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/finanzas/cuotas')}>
                <MdAssignment className="mr-2" />
                Consultar mis Cuotas
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/finanzas/pagar')}>
                <MdCreditCard className="mr-2" />
                Realizar Pago en Línea
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/finanzas/historial')}>
                <MdAccountBalance className="mr-2" />
                Ver Estado de Cuenta
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <MdReceipt className="mr-2" />
                Descargar Recibo
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <MdPhone className="mr-2" />
                Contactar Administración
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <MdReportProblem className="mr-2" />
                Reportar Incidente
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResidentDashboard;