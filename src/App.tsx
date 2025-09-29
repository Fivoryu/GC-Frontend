import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import ResidentDashboard from './pages/ResidentDashboard'
import SecurityDashboard from './pages/SecurityDashboard'
import MaintenanceDashboard from './pages/MaintenanceDashboard'
import UsersPage from './pages/UsersPage'
import RolesPage from './pages/RolesPage'
import Layout from './components/Layout'

// Finance Pages
import { ConsultarCuotas } from './pages/finance/ConsultarCuotas'
import { RealizarPago } from './pages/finance/RealizarPago'
import { HistorialPagos } from './pages/finance/HistorialPagos'
import { ConfigurarPrecios } from './pages/finance/ConfigurarPrecios'
import GenerarFacturasMasivas from './pages/finance/GenerarFacturasMasivas'
import GenerarFacturaIndividual from './pages/finance/GenerarFacturaIndividual'

import { UserRole } from './hooks/useAuth'

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();

  console.log('ProtectedRoute check:', {
    isAuthenticated,
    userRole: user?.role,
    allowedRoles,
    path: window.location.pathname
  });

  if (!isAuthenticated) {
    console.log('User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    console.log('User role not allowed, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  console.log('Access granted to protected route');
  return <>{children}</>;
};

function AppContent() {
  const { user, isAuthenticated } = useAuth();

  // Si no está autenticado, mostrar login
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Rutas protegidas con layout
  return (
    <Layout>
      <Routes>
        {/* Dashboard principal según rol */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            {user?.role === 'ADMINISTRADOR' && <AdminDashboard />}
            {(user?.role === 'RESIDENTE' || user?.role === 'INQUILINO') && <ResidentDashboard />}
            {user?.role === 'SEGURIDAD' && <SecurityDashboard />}
            {user?.role === 'MANTENIMIENTO' && <MaintenanceDashboard />}
          </ProtectedRoute>
        } />

        {/* Rutas específicas - por ahora redirigen al dashboard */}
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']}><UsersPage /></ProtectedRoute>} />
        <Route path="/admin/roles" element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']}><RolesPage /></ProtectedRoute>} />
        
        {/* Finance Routes */}
        <Route path="/finanzas/cuotas" element={<ProtectedRoute><ConsultarCuotas /></ProtectedRoute>} />
        <Route path="/finanzas/pagar" element={<ProtectedRoute><RealizarPago /></ProtectedRoute>} />
        <Route path="/finanzas/historial" element={<ProtectedRoute><HistorialPagos /></ProtectedRoute>} />
        <Route path="/finanzas/configurar-precios" element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']}><ConfigurarPrecios /></ProtectedRoute>} />
        <Route path="/finanzas/generar-masivas" element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']}><GenerarFacturasMasivas /></ProtectedRoute>} />
        <Route path="/finanzas/generar-individual" element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']}><GenerarFacturaIndividual /></ProtectedRoute>} />
        
        {/* Generic routes */}
        <Route path="/usuarios/*" element={<ProtectedRoute allowedRoles={['ADMINISTRADOR']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/finanzas/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/comunicacion/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/areas/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/seguridad/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/mantenimiento/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/reportes/*" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/reservas/*" element={<ProtectedRoute allowedRoles={['RESIDENTE', 'INQUILINO']}><ResidentDashboard /></ProtectedRoute>} />
        <Route path="/comunicados/*" element={<ProtectedRoute allowedRoles={['RESIDENTE', 'INQUILINO']}><ResidentDashboard /></ProtectedRoute>} />
        <Route path="/camaras/*" element={<ProtectedRoute allowedRoles={['SEGURIDAD']}><SecurityDashboard /></ProtectedRoute>} />
        <Route path="/accesos/*" element={<ProtectedRoute allowedRoles={['SEGURIDAD']}><SecurityDashboard /></ProtectedRoute>} />
        <Route path="/alertas/*" element={<ProtectedRoute allowedRoles={['SEGURIDAD']}><SecurityDashboard /></ProtectedRoute>} />
        <Route path="/tareas/*" element={<ProtectedRoute allowedRoles={['MANTENIMIENTO']}><MaintenanceDashboard /></ProtectedRoute>} />
        <Route path="/notificaciones/*" element={<ProtectedRoute allowedRoles={['MANTENIMIENTO']}><MaintenanceDashboard /></ProtectedRoute>} />

        {/* Redirigir cualquier ruta desconocida al dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  )
}

export default App