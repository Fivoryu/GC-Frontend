import React, { useState, useEffect } from 'react';
import { Button, StatCard } from '../../components/ui';
import { DashboardHeader } from '../../components/common/DashboardHeader';
import { DetalleFacturaModal } from '../../components/finance/DetalleFacturaModal';
import { RealizarPagoModal } from '../../components/finance/RealizarPagoModal';
import api from '../../services/api';
import { 
  MdPayment, 
  MdSchedule, 
  MdWarning, 
  MdSearch, 
  MdFilterList, 
  MdVisibility,
  MdAttachMoney,
  MdCalendarToday,
  MdCheckCircle,
  MdError,
  MdAccountBalance,
  MdReceipt
} from 'react-icons/md';

interface Factura {
  id: number;
  numero_factura: string;
  tipo: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  monto_total: number;
  estado: string;
  total_pagado: number;
  saldo_pendiente: number;
  esta_vencida: boolean;
  dias_vencimiento: number;
  residente: {
    id: number;
    nombre_completo: string;
    residencia?: {
      numero_unidad: string;
    };
  };
}

interface ConceptoPago {
  id: number;
  nombre: string;
  tipo: number;
  descripcion: string;
  monto_base: number;
  frecuencia: string;
  activo: boolean;
}

export const ConsultarCuotas: React.FC = () => {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [conceptos, setConceptos] = useState<ConceptoPago[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  
  // Estados para modales
  const [showDetalleModal, setShowDetalleModal] = useState(false);
  const [selectedFacturaId, setSelectedFacturaId] = useState<number | null>(null);
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [facturaParaPago, setFacturaParaPago] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [facturasResponse, conceptosResponse] = await Promise.all([
        api.get('/finance/facturas/'),
        api.get('/finance/conceptos-pago/')
      ]);
      
      setFacturas(facturasResponse.data.results || facturasResponse.data || []);
      setConceptos(conceptosResponse.data.results || conceptosResponse.data || []);
    } catch (err: any) {
      setError('Error al cargar los datos');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const facturasFiltradas = facturas.filter(factura => {
    // Filtro por estado calculado
    let matchEstado = true;
    if (filtroEstado !== 'todos') {
      const estadoCalculado = getEstadoTexto(factura).toLowerCase();
      matchEstado = estadoCalculado === filtroEstado;
    }
    
    const matchTipo = filtroTipo === 'todos' || factura.tipo === filtroTipo;
    return matchEstado && matchTipo;
  });

  const estadisticas = {
    total: facturas.length,
    pendientes: facturas.filter(f => f.saldo_pendiente > 0).length,
    pagadas: facturas.filter(f => f.saldo_pendiente <= 0 && f.estado === 'pagada').length,
    vencidas: facturas.filter(f => f.esta_vencida && f.saldo_pendiente > 0).length,
    montoTotal: facturas.reduce((sum, f) => sum + f.monto_total, 0),
    montoPendiente: facturas.reduce((sum, f) => sum + f.saldo_pendiente, 0),
    totalPagado: facturas.reduce((sum, f) => sum + f.total_pagado, 0)
  };

  const getEstadoColor = (factura: Factura) => {
    // Si no hay saldo pendiente, está pagada
    if (factura.saldo_pendiente <= 0) {
      return 'bg-green-100 text-green-800';
    }
    
    // Si hay saldo pendiente y está vencida
    if (factura.esta_vencida) {
      return 'bg-red-100 text-red-800';
    }
    
    // Si hay saldo pendiente pero no está vencida
    switch (factura.estado) {
      case 'enviada': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getEstadoTexto = (factura: Factura) => {
    if (factura.saldo_pendiente <= 0) {
      return 'Pagada';
    }
    
    if (factura.esta_vencida) {
      return 'Vencida';
    }
    
    switch (factura.estado) {
      case 'enviada': return 'Enviada';
      default: return 'Pendiente';
    }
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

  // Funciones para manejar modales
  const handleVerDetalles = (facturaId: number) => {
    setSelectedFacturaId(facturaId);
    setShowDetalleModal(true);
  };

  const handlePagarClick = (facturaData: any) => {
    setFacturaParaPago(facturaData);
    setShowDetalleModal(false);
    setShowPagoModal(true);
  };

  const handlePagoSuccess = () => {
    // Recargar datos después de un pago exitoso
    fetchData();
    setShowPagoModal(false);
    setFacturaParaPago(null);
    
    // Mostrar mensaje de éxito temporal
    setError('');
    setTimeout(() => {
      // Mensaje de éxito se puede mostrar a través de un toast o notificación
      console.log('Pago procesado exitosamente. Los datos se han actualizado.');
    }, 100);
  };

  const handleProcesarPago = (factura: Factura) => {
    // Calcular saldo pendiente de forma defensiva
    const saldoPendiente = factura.saldo_pendiente ?? factura.monto_total ?? '0';
    
    console.log('Datos de factura para pago:', {
      id: factura.id,
      saldo_pendiente: factura.saldo_pendiente,
      monto_total: factura.monto_total,
      calculated_saldo: saldoPendiente
    });
    
    // Crear estructura de datos compatible con el modal de pago
    const facturaData = {
      factura: {
        id: factura.id,
        numero_factura: factura.numero_factura,
        monto_total: factura.monto_total.toString(),
      },
      residente: {
        nombre_completo: factura.residente.nombre_completo,
        residencia: factura.residente.residencia,
      },
      resumen_pagos: {
        saldo_pendiente: saldoPendiente.toString(),
      },
    };
    
    setFacturaParaPago(facturaData);
    setShowPagoModal(true);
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
        title="Consultar Cuotas y Servicios" 
        subtitle="CU-07 - Gestión y consulta de facturas del condominio"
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Facturas"
          value={estadisticas.total}
          subtitle="En el sistema"
          icon={<MdReceipt className="text-2xl text-blue-500" />}
        />
        <StatCard
          title="Pendientes"
          value={estadisticas.pendientes}
          subtitle={`${formatCurrency(estadisticas.montoPendiente)} por cobrar`}
          icon={<MdSchedule className="text-2xl text-yellow-500" />}
        />
        <StatCard
          title="Pagadas"
          value={estadisticas.pagadas}
          subtitle={`${formatCurrency(estadisticas.totalPagado)} recaudado`}
          icon={<MdCheckCircle className="text-2xl text-green-500" />}
        />
        <StatCard
          title="Vencidas"
          value={estadisticas.vencidas}
          subtitle="Requieren atención"
          icon={<MdWarning className="text-2xl text-red-500" />}
        />
      </div>

      {/* Filtros y Acciones */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex gap-4">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="pagada">Pagada</option>
              <option value="vencida">Vencida</option>
              <option value="enviada">Enviada</option>
            </select>
            
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="todos">Todos los tipos</option>
              <option value="mensual">Cuota Mensual</option>
              <option value="extraordinaria">Extraordinaria</option>
              <option value="multa">Multa</option>
              <option value="servicio">Servicio</option>
            </select>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={fetchData} variant="outline" size="sm" disabled={loading}>
              {loading ? 'Actualizando...' : 'Actualizar'}
            </Button>
            <Button onClick={fetchData} variant="primary">
              Refrescar Datos
            </Button>
          </div>
        </div>
      </div>

      {/* Tabla de Facturas */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Facturas ({facturasFiltradas.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Factura
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Residente/Unidad
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fechas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pagos/Saldo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {facturasFiltradas.map((factura) => (
                <tr key={factura.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {factura.numero_factura}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{factura.residente.nombre_completo}</div>
                    {factura.residente.residencia && (
                      <div className="text-sm text-gray-500">Unidad {factura.residente.residencia.numero_unidad}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900 capitalize">{factura.tipo}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>Emitida: {formatDate(factura.fecha_emision)}</div>
                    <div>Vence: {formatDate(factura.fecha_vencimiento)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(factura.monto_total)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="text-green-600 font-medium">
                        Pagado: {formatCurrency(factura.total_pagado)}
                        {factura.total_pagado > 0 && factura.saldo_pendiente > 0 && (
                          <span className="ml-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            Pago Parcial
                          </span>
                        )}
                      </div>
                      <div className={`font-medium ${factura.saldo_pendiente > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        Saldo: {formatCurrency(factura.saldo_pendiente)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(factura)}`}>
                      {getEstadoTexto(factura)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleVerDetalles(factura.id)}
                      >
                        Ver Detalles
                      </Button>
                      {factura.saldo_pendiente > 0 && (
                        <Button 
                          variant="primary" 
                          size="sm"
                          onClick={() => handleProcesarPago(factura)}
                        >
                          Procesar Pago
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {facturasFiltradas.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No se encontraron facturas con los filtros aplicados</p>
          </div>
        )}
      </div>

      {/* Conceptos de Pago */}
      <div className="mt-8 bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Conceptos de Pago Disponibles</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {conceptos.map((concepto) => (
            <div key={concepto.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{concepto.nombre}</h4>
                <span className={`px-2 py-1 text-xs rounded-full ${concepto.activo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {concepto.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{concepto.descripcion}</p>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-primary-600">
                  {formatCurrency(concepto.monto_base)}
                </span>
                <span className="text-xs text-gray-500 capitalize">
                  {concepto.frecuencia}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modales */}
      <DetalleFacturaModal
        isOpen={showDetalleModal}
        onClose={() => {
          setShowDetalleModal(false);
          setSelectedFacturaId(null);
        }}
        facturaId={selectedFacturaId}
        onPagarClick={handlePagarClick}
      />

      <RealizarPagoModal
        isOpen={showPagoModal}
        onClose={() => {
          setShowPagoModal(false);
          setFacturaParaPago(null);
        }}
        facturaData={facturaParaPago}
        onSuccess={handlePagoSuccess}
      />
    </div>
  );
};