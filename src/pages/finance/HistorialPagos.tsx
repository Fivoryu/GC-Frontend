import React, { useState, useEffect } from 'react';
import { Button, StatCard } from '../../components/ui';
import { DashboardHeader } from '../../components/common/DashboardHeader';
import api from '../../services/api';
import { 
  MdHistory, 
  MdAccountBalance, 
  MdPayment, 
  MdCheckCircle,
  MdWarning,
  MdError,
  MdDownload,
  MdVisibility,
  MdCalendarToday,
  MdAttachMoney,
  MdReceipt
} from 'react-icons/md';

interface Pago {
  id: number;
  numero_recibo: string;
  fecha_pago: string;
  monto: number;
  metodo_pago: string;
  referencia: string;
  estado: string;
  observaciones: string;
  procesado_por: string;
  factura?: {
    numero_factura?: string;
    tipo?: string;
    residente?: {
      nombre_completo?: string;
      residencia?: {
        numero_unidad?: string;
      };
    };
  };
  comprobante?: string;
}

interface EstadoCuenta {
  id: number;
  periodo: string;
  saldo_anterior: number;
  total_cargos: number;
  total_pagos: number;
  saldo_actual: number;
  fecha_corte: string;
  residente: {
    nombre_completo: string;
    residencia: {
      numero_unidad: string;
    };
  };
}

export const HistorialPagos: React.FC = () => {
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [estadosCuenta, setEstadosCuenta] = useState<EstadoCuenta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'pagos' | 'estados'>('pagos');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroMetodo, setFiltroMetodo] = useState('todos');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [confirmingPayment, setConfirmingPayment] = useState<number | null>(null);
  const [pagoAConfirmar, setPagoAConfirmar] = useState<Pago | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pagosResponse, estadosResponse] = await Promise.all([
        api.get('/finance/pagos/'),
        api.get('/finance/estados-cuenta/')
      ]);
      
      setPagos(pagosResponse.data.results || pagosResponse.data || []);
      setEstadosCuenta(estadosResponse.data.results || estadosResponse.data || []);
    } catch (err: any) {
      setError('Error al cargar el historial');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const pagosFiltrados = pagos.filter(pago => {
    const matchEstado = filtroEstado === 'todos' || pago.estado === filtroEstado;
    const matchMetodo = filtroMetodo === 'todos' || pago.metodo_pago === filtroMetodo;
    
    let matchFecha = true;
    if (fechaInicio && fechaFin) {
      const fechaPago = new Date(pago.fecha_pago);
      const inicio = new Date(fechaInicio);
      const fin = new Date(fechaFin);
      matchFecha = fechaPago >= inicio && fechaPago <= fin;
    }
    
    return matchEstado && matchMetodo && matchFecha;
  });

  const estadisticas = {
    totalPagos: pagos.length,
    pagosConfirmados: pagos.filter(p => p.estado === 'confirmado').length,
    pagosPendientes: pagos.filter(p => p.estado === 'pendiente').length,
    montoTotalPagado: pagos
      .filter(p => p.estado === 'confirmado')
      .reduce((sum, p) => sum + p.monto, 0),
    montoTotalPendiente: pagos
      .filter(p => p.estado === 'pendiente')
      .reduce((sum, p) => sum + p.monto, 0)
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'BOB'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-BO');
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'confirmado': return 'bg-green-100 text-green-800';
      case 'pendiente': return 'bg-yellow-100 text-yellow-800';
      case 'rechazado': return 'bg-red-100 text-red-800';
      case 'reembolsado': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMetodoPagoIcon = (metodo: string) => {
    switch (metodo) {
      case 'efectivo': return '💵';
      case 'transferencia': return '🏦';
      case 'app_movil': return '📱';
      case 'tarjeta': return '💳';
      case 'deposito': return '🏧';
      case 'cheque': return '📝';
      default: return '💰';
    }
  };

  const confirmarPago = async (pagoId: number, numeroRecibo: string) => {
    if (!confirm(`¿Está seguro de confirmar el pago ${numeroRecibo}? Esta acción no se puede revertir.`)) {
      return;
    }

    try {
      setConfirmingPayment(pagoId);
      setError('');

      const response = await api.patch(`/finance/pagos/${pagoId}/confirmar/`);

      if (response.data.message) {
        // Actualizar el pago en la lista local
        setPagos(prevPagos => 
          prevPagos.map(pago => 
            pago.id === pagoId 
              ? { ...pago, estado: 'confirmado', procesado_por: response.data.procesado_por }
              : pago
          )
        );

        alert(`✅ ${response.data.message}`);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Error al confirmar el pago';
      setError(errorMessage);
      alert(`❌ ${errorMessage}`);
    } finally {
      setConfirmingPayment(null);
    }
  };

  const downloadComprobante = async (pagoId: number, numeroRecibo: string) => {
    try {
      // Esta funcionalidad sería para descargar comprobantes
      // Por ahora solo mostramos un mensaje
      alert(`Funcionalidad de descarga de comprobante para el recibo ${numeroRecibo} - Por implementar`);
    } catch (err) {
      console.error('Error downloading comprobante:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 p-6">
      <DashboardHeader 
        title="Historial de Pagos y Comprobantes" 
        subtitle="CU-09 - Consulta de historial financiero y documentos"
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700">{error}</p>
          <Button onClick={fetchData} variant="outline" size="sm" className="mt-2">
            Reintentar
          </Button>
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <StatCard
          title="Total Pagos"
          value={estadisticas.totalPagos}
          subtitle="En el historial"
          icon={<MdHistory className="text-2xl text-blue-500" />}
        />
        <StatCard
          title="Confirmados"
          value={estadisticas.pagosConfirmados}
          subtitle={formatCurrency(estadisticas.montoTotalPagado)}
          icon={<MdCheckCircle className="text-2xl text-green-500" />}
        />
        <StatCard
          title="Pendientes"
          value={estadisticas.pagosPendientes}
          subtitle={formatCurrency(estadisticas.montoTotalPendiente)}
          icon={<MdWarning className="text-2xl text-yellow-500" />}
        />
        <StatCard
          title="Promedio Mensual"
          value={formatCurrency(estadisticas.montoTotalPagado / 12)}
          subtitle="Estimado anual"
          icon={<MdAttachMoney className="text-2xl text-purple-500" />}
        />
        <StatCard
          title="Estados de Cuenta"
          value={estadosCuenta.length}
          subtitle="Períodos disponibles"
          icon={<MdAccountBalance className="text-2xl text-indigo-500" />}
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'pagos'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('pagos')}
            >
              💳 Historial de Pagos
            </button>
            <button
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'estados'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('estados')}
            >
              📊 Estados de Cuenta
            </button>
          </nav>
        </div>

        {activeTab === 'pagos' && (
          <div className="p-6">
            {/* Filtros */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="todos">Todos los estados</option>
                <option value="confirmado">Confirmado</option>
                <option value="pendiente">Pendiente</option>
                <option value="rechazado">Rechazado</option>
                <option value="reembolsado">Reembolsado</option>
              </select>

              <select
                value={filtroMetodo}
                onChange={(e) => setFiltroMetodo(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="todos">Todos los métodos</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="app_movil">App Móvil</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="deposito">Depósito</option>
                <option value="cheque">Cheque</option>
              </select>

              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="Fecha inicio"
              />

              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                placeholder="Fecha fin"
              />

              <Button
                onClick={() => {
                  setFiltroEstado('todos');
                  setFiltroMetodo('todos');
                  setFechaInicio('');
                  setFechaFin('');
                }}
                variant="outline"
              >
                Limpiar Filtros
              </Button>

              <Button
                onClick={() => setFiltroEstado('pendiente')}
                variant="primary"
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                🕐 Solo Pendientes
              </Button>
            </div>

            {/* Tabla de Pagos */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Recibo / Factura
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha / Método
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Monto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Referencia
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pagosFiltrados.map((pago) => (
                    <tr key={pago.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          Recibo: {pago.numero_recibo}
                        </div>
                        <div className="text-sm text-gray-500">
                          Factura: {pago.factura?.numero_factura || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-400">
                          {pago.factura?.residente?.nombre_completo || 'Residente no disponible'} 
                          {pago.factura?.residente?.residencia?.numero_unidad && 
                            ` - Unidad ${pago.factura.residente.residencia.numero_unidad}`
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(pago.fecha_pago)}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <span>{getMetodoPagoIcon(pago.metodo_pago)}</span>
                          <span className="capitalize">{pago.metodo_pago.replace('_', ' ')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(pago.monto)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(pago.estado)}`}>
                          {pago.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {pago.referencia || '-'}
                        </div>
                        {pago.procesado_por && (
                          <div className="text-xs text-gray-500">
                            Por: {pago.procesado_por}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadComprobante(pago.id, pago.numero_recibo)}
                        >
                          📄 Ver Recibo
                        </Button>
                        {pago.comprobante && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(pago.comprobante, '_blank')}
                          >
                            📎 Comprobante
                          </Button>
                        )}
                        {pago.estado === 'pendiente' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setPagoAConfirmar(pago)}
                            disabled={confirmingPayment === pago.id}
                          >
                            {confirmingPayment === pago.id ? '⏳ Confirmando...' : '✅ Confirmar'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {pagosFiltrados.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="text-gray-500">No se encontraron pagos con los filtros aplicados</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'estados' && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {estadosCuenta.map((estado) => (
                <div key={estado.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900">Período {estado.periodo}</h4>
                      <p className="text-sm text-gray-500">
                        {estado.residente.nombre_completo} - Unidad {estado.residente.residencia.numero_unidad}
                      </p>
                      <p className="text-xs text-gray-400">
                        Corte: {formatDate(estado.fecha_corte)}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      📄 Descargar
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Saldo Anterior:</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(estado.saldo_anterior)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Cargos del Período:</span>
                      <span className="text-sm font-medium text-red-600">
                        +{formatCurrency(estado.total_cargos)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Pagos Realizados:</span>
                      <span className="text-sm font-medium text-green-600">
                        -{formatCurrency(estado.total_pagos)}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium text-gray-900">Saldo Actual:</span>
                        <span className={`text-sm font-bold ${
                          estado.saldo_actual >= 0 ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {formatCurrency(estado.saldo_actual)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {estadosCuenta.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📊</div>
                <p className="text-gray-500">No hay estados de cuenta disponibles</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Confirmación */}
      {pagoAConfirmar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <MdCheckCircle className="text-2xl text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Confirmar Pago</h3>
                <p className="text-sm text-gray-500">Esta acción no se puede revertir</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Recibo:</span>
                  <span className="font-medium">{pagoAConfirmar.numero_recibo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Factura:</span>
                  <span>{pagoAConfirmar.factura?.numero_factura || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Residente:</span>
                  <span>{pagoAConfirmar.factura?.residente?.nombre_completo || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monto:</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(pagoAConfirmar.monto)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Método:</span>
                  <span className="capitalize">
                    {pagoAConfirmar.metodo_pago.replace('_', ' ')}
                  </span>
                </div>
                {pagoAConfirmar.referencia && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Referencia:</span>
                    <span>{pagoAConfirmar.referencia}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setPagoAConfirmar(null)}
                className="flex-1"
                disabled={confirmingPayment !== null}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  confirmarPago(pagoAConfirmar.id, pagoAConfirmar.numero_recibo);
                  setPagoAConfirmar(null);
                }}
                className="flex-1"
                disabled={confirmingPayment !== null}
              >
                {confirmingPayment === pagoAConfirmar.id ? 'Confirmando...' : 'Confirmar Pago'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};