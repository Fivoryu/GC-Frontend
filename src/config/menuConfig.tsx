import { UserRole } from '../hooks/useAuth';
import {
  MdDashboard,
  MdAttachMoney,
  MdCalendarToday,
  MdLock,
  MdBuild,
  MdChat,
  MdPeople,
  MdSettings,
  MdAnalytics,
  MdPayment,
  MdNotifications,
  MdCamera,
  MdReport,
  MdAssignment,
  MdSchedule,
  MdAddTask,
  MdSecurity,
  MdPool,
  MdReceipt,
  MdWarning,
  MdEventNote
} from 'react-icons/md';

export interface MenuItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  path?: string;
  children?: MenuItem[];
}

export const getMenuItems = (role: UserRole): MenuItem[] => {
  // ...existing code...

  const baseMenu: MenuItem[] = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: <MdDashboard />,
      path: '/dashboard'
    }
  ];

  const adminMenu: MenuItem[] = [
    ...baseMenu,
    {
      id: 'usuarios',
      name: 'Usuarios',
      icon: <MdPeople />,
      children: [
        { id: 'gestionar-usuarios', name: 'Gestionar Usuarios', icon: <MdPeople />, path: '/admin/users' },
        { id: 'roles-permisos', name: 'Roles y Permisos', icon: <MdSettings />, path: '/admin/roles' }
      ]
    },
    {
      id: 'finanzas',
      name: 'Finanzas',
      icon: <MdAttachMoney />,
      children: [
        { id: 'consultar-cuotas-admin', name: 'Consultar Cuotas', icon: <MdPayment />, path: '/finanzas/cuotas' },
        { id: 'realizar-pago-admin', name: 'Realizar Pago en Línea', icon: <MdPayment />, path: '/finanzas/pagar' },
        { id: 'historial-pagos-admin', name: 'Historial de Pagos', icon: <MdReceipt />, path: '/finanzas/historial' },
        { id: 'generar-facturas-masivas', name: 'Generar Facturas Masivas', icon: <MdReceipt />, path: '/finanzas/generar-masivas' },
        { id: 'generar-factura-individual', name: 'Generar Factura Individual', icon: <MdReceipt />, path: '/finanzas/generar-individual' },
        { id: 'configurar-precios', name: 'Configurar Precios/Multas', icon: <MdSettings />, path: '/finanzas/configurar-precios' },
        { id: 'reportes-financieros', name: 'Reportes Financieros', icon: <MdReport />, path: '/finanzas/reportes' },
        { id: 'morosidad-pagos', name: 'Morosidad / Historial de Pagos', icon: <MdReceipt />, path: '/finanzas/morosidad' }
      ]
    },
    {
      id: 'comunicacion',
      name: 'Comunicación',
      icon: <MdChat />,
      children: [
        { id: 'avisos-comunicados', name: 'Avisos y Comunicados', icon: <MdNotifications />, path: '/comunicacion/avisos' }
      ]
    },
    {
      id: 'areas-comunes',
      name: 'Áreas Comunes',
      icon: <MdPool />,
      children: [
        { id: 'disponibilidad-horarios', name: 'Disponibilidad y Horarios', icon: <MdSchedule />, path: '/areas/disponibilidad' },
        { id: 'reporte-uso', name: 'Reporte de Uso', icon: <MdReport />, path: '/areas/reporte-uso' }
      ]
    },
    {
      id: 'seguridad',
      name: 'Seguridad',
      icon: <MdSecurity />,
      children: [
        { id: 'monitoreo-camaras', name: 'Monitoreo de Cámaras', icon: <MdCamera />, path: '/seguridad/monitoreo' },
        { id: 'alertas-ia', name: 'Alertas IA', icon: <MdWarning />, path: '/seguridad/alertas-ia' },
        { id: 'visitantes-vehiculos', name: 'Visitantes y Vehículos', icon: <MdPeople />, path: '/seguridad/visitantes' }
      ]
    },
    {
      id: 'mantenimiento',
      name: 'Mantenimiento',
      icon: <MdBuild />,
      children: [
        { id: 'asignar-tareas', name: 'Asignar Tareas', icon: <MdAssignment />, path: '/mantenimiento/asignar' },
        { id: 'reportes-costos', name: 'Reportes de Costos', icon: <MdReport />, path: '/mantenimiento/costos' }
      ]
    },
    {
      id: 'reportes-analitica',
      name: 'Reportes y Analítica',
      icon: <MdAnalytics />,
      children: [
        { id: 'indicadores', name: 'Indicadores', icon: <MdAnalytics />, path: '/reportes/indicadores' },
        { id: 'estadisticas-seguridad', name: 'Estadísticas Seguridad', icon: <MdSecurity />, path: '/reportes/seguridad' },
        { id: 'predicciones-ia', name: 'Predicciones IA', icon: <MdAnalytics />, path: '/reportes/predicciones' }
      ]
    }
  ];

  const residenteMenu: MenuItem[] = [
    ...baseMenu,
    {
      id: 'mis-finanzas',
      name: 'Mis Finanzas',
      icon: <MdAttachMoney />,
      children: [
        { id: 'consultar-cuotas', name: 'Consultar Cuotas', icon: <MdPayment />, path: '/finanzas/cuotas' },
        { id: 'realizar-pago', name: 'Realizar Pago en Línea', icon: <MdPayment />, path: '/finanzas/pagar' },
        { id: 'historial-pagos', name: 'Historial de Pagos', icon: <MdReceipt />, path: '/finanzas/historial' }
      ]
    },
    {
      id: 'reservas',
      name: 'Reservas',
      icon: <MdCalendarToday />,
      children: [
        { id: 'reservar-area', name: 'Reservar Área Común', icon: <MdAddTask />, path: '/reservas/reservar' },
        { id: 'mis-reservas', name: 'Mis Reservas', icon: <MdEventNote />, path: '/reservas/mis-reservas' }
      ]
    },
    {
      id: 'comunicados',
      name: 'Comunicados',
      icon: <MdChat />,
      children: [
        { id: 'avisos-generales', name: 'Avisos Generales', icon: <MdNotifications />, path: '/comunicados/avisos' },
        { id: 'notificaciones', name: 'Notificaciones', icon: <MdNotifications />, path: '/comunicados/notificaciones' },
        { id: 'vencimientos', name: 'Vencimientos', icon: <MdWarning />, path: '/comunicados/vencimientos' },
        { id: 'alertas-condominio', name: 'Alertas del Condominio', icon: <MdWarning />, path: '/comunicados/alertas' }
      ]
    }
  ];

  const seguridadMenu: MenuItem[] = [
    ...baseMenu,
    {
      id: 'camaras',
      name: 'Cámaras',
      icon: <MdCamera />,
      children: [
        { id: 'monitoreo-tiempo-real', name: 'Monitoreo en Tiempo Real', icon: <MdCamera />, path: '/camaras/monitoreo' },
        { id: 'reconocimiento-facial', name: 'Reconocimiento Facial', icon: <MdSecurity />, path: '/camaras/facial' }
      ]
    },
    {
      id: 'accesos',
      name: 'Accesos',
      icon: <MdLock />,
      children: [
        { id: 'registro-visitantes', name: 'Registro de Visitantes', icon: <MdPeople />, path: '/accesos/visitantes' },
        { id: 'vehiculos-ocr', name: 'Vehículos (OCR)', icon: <MdLock />, path: '/accesos/vehiculos' }
      ]
    },
    {
      id: 'alertas',
      name: 'Alertas',
      icon: <MdWarning />,
      children: [
        { id: 'incidentes-detectados', name: 'Incidentes Detectados', icon: <MdWarning />, path: '/alertas/incidentes' },
        { id: 'comportamiento-sospechoso', name: 'Comportamiento Sospechoso', icon: <MdSecurity />, path: '/alertas/sospechoso' }
      ]
    },
    {
      id: 'reportes-seguridad',
      name: 'Reportes de Seguridad',
      icon: <MdReport />,
      path: '/reportes/seguridad'
    }
  ];

  const mantenimientoMenu: MenuItem[] = [
    ...baseMenu,
    {
      id: 'mis-tareas',
      name: 'Mis Tareas',
      icon: <MdAssignment />,
      children: [
        { id: 'pendientes', name: 'Pendientes', icon: <MdSchedule />, path: '/tareas/pendientes' },
        { id: 'en-proceso', name: 'En Proceso', icon: <MdBuild />, path: '/tareas/proceso' },
        { id: 'finalizadas', name: 'Finalizadas', icon: <MdAssignment />, path: '/tareas/finalizadas' }
      ]
    },
    {
      id: 'calendario-preventivo',
      name: 'Calendario Preventivo',
      icon: <MdEventNote />,
      path: '/mantenimiento/calendario'
    },
    {
      id: 'reportar-costos',
      name: 'Reportar Costos / Incidencias',
      icon: <MdAddTask />,
      path: '/mantenimiento/reportar'
    },
    {
      id: 'notificaciones',
      name: 'Notificaciones',
      icon: <MdNotifications />,
      children: [
        { id: 'nuevas-asignaciones', name: 'Nuevas Asignaciones', icon: <MdNotifications />, path: '/notificaciones/asignaciones' }
      ]
    }
  ];

  const inquilinoMenu: MenuItem[] = residenteMenu; // Inquilino tiene el mismo menú que residente

  switch (role) {
    case 'ADMINISTRADOR':
      return adminMenu;
    case 'RESIDENTE':
      return residenteMenu;
    case 'SEGURIDAD':
      return seguridadMenu;
    case 'MANTENIMIENTO':
      return mantenimientoMenu;
    case 'INQUILINO':
      return inquilinoMenu;
    default:
      return baseMenu;
  }
};