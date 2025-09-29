import React, { useState, useEffect } from 'react';
import { Button, StatCard } from '../../components/ui';
import { DashboardHeader } from '../../components/common/DashboardHeader';
import api from '../../services/api';
import { 
  MdCreditCard, 
  MdAccountBalance, 
  MdQrCode, 
  MdPayment,
  MdReceipt,
  MdCheckCircle,
  MdWarning,
  MdError,
  MdSecurity,
  MdSchedule,
  MdAttachMoney
} from 'react-icons/md';

interface Factura {
  id: number;
  numero_factura: string;
  tipo: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  monto_total: number;
  estado: string;
  residente: {
    nombre_completo: string;
    residencia?: {
      numero_unidad: string;
    };
  };
}

interface PagoFormData {
  factura_id: string;
  metodo_pago: string;
  referencia: string;
  monto: string;
}

export const RealizarPago: React.FC = () => {
  const [facturasPendientes, setFacturasPendientes] = useState<Factura[]>([]);
  const [selectedFactura, setSelectedFactura] = useState<Factura | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [pagoForm, setPagoForm] = useState<PagoFormData>({
    factura_id: '',
    metodo_pago: 'app_movil',
    referencia: '',
    monto: ''
  });

  useEffect(() => {
    fetchFacturasPendientes();
  }, []);

  const fetchFacturasPendientes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/finance/facturas/?estado=pendiente');
      setFacturasPendientes(response.data.results || response.data || []);
    } catch (err: any) {
      setError('Error al cargar las facturas pendientes');
      console.error('Error fetching facturas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFactura = (factura: Factura) => {
    setSelectedFactura(factura);
    setPagoForm({
      ...pagoForm,
      factura_id: factura.id.toString(),
      monto: factura.monto_total.toString()
    });
  };

  const handlePagoEnLinea = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFactura) {
      setError('Debe seleccionar una factura');
      return;
    }

    try {
      setProcessingPayment(true);
      setError('');
      setSuccess('');

      console.log('Datos del formulario de pago:', {
        pagoForm,
        selectedFactura: selectedFactura?.id,
        monto_parsed: parseFloat(pagoForm.monto)
      });

      const requestData = {
        factura_id: parseInt(pagoForm.factura_id),
        monto: parseFloat(pagoForm.monto),
        metodo_pago: pagoForm.metodo_pago,
        referencia: pagoForm.referencia || undefined
      };

      console.log('Datos a enviar al backend:', requestData);

      const response = await api.post('/finance/pagos/pago_en_linea/', requestData);

      console.log('Respuesta del pago:', response.data);
      
      setSuccess(`Pago procesado exitosamente. ${response.data.message || 'Pago registrado correctamente'}`);
      
      // Limpiar formulario
      setSelectedFactura(null);
      setPagoForm({
        factura_id: '',
        metodo_pago: 'app_movil',
        referencia: '',
        monto: ''
      });
      
      // Recargar facturas
      await fetchFacturasPendientes();

    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al procesar el pago');
    } finally {
      setProcessingPayment(false);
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

  const facturasFiltradas = facturasPendientes.filter(factura =>
    factura.numero_factura.toLowerCase().includes(searchTerm.toLowerCase()) ||
    factura.residente.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (factura.residente.residencia?.numero_unidad.toLowerCase().includes(searchTerm.toLowerCase()) || false)
  );

  const estadisticas = {
    totalPendientes: facturasPendientes.length,
    montoTotalPendiente: facturasPendientes.reduce((sum, f) => sum + f.monto_total, 0),
    vencenHoy: facturasPendientes.filter(f => 
      new Date(f.fecha_vencimiento).toDateString() === new Date().toDateString()
    ).length,
    proximoVencimiento: facturasPendientes.filter(f => {
      const vencimiento = new Date(f.fecha_vencimiento);
      const hoy = new Date();
      const diffTime = vencimiento.getTime() - hoy.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7 && diffDays > 0;
    }).length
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
        title="Realizar Pago en Línea" 
        subtitle="CU-08 - Procesar pagos de facturas pendientes"
      />

      {/* Mensajes de Estado */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-700">{success}</p>
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Facturas Pendientes"
          value={estadisticas.totalPendientes}
          subtitle="Por pagar"
          icon={<MdReceipt className="text-2xl text-blue-500" />}
        />
        <StatCard
          title="Monto Total"
          value={formatCurrency(estadisticas.montoTotalPendiente)}
          subtitle="Pendiente de pago"
          icon={<MdAttachMoney className="text-2xl text-green-500" />}
        />
        <StatCard
          title="Vencen Hoy"
          value={estadisticas.vencenHoy}
          subtitle="Requieren pago urgente"
          icon={<MdWarning className="text-2xl text-red-500" />}
        />
        <StatCard
          title="Próximo Vencimiento"
          value={estadisticas.proximoVencimiento}
          subtitle="Vencen en 7 días"
          icon={<MdSchedule className="text-2xl text-orange-500" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Lista de Facturas Pendientes */}
        <div className="bg-white rounded-lg shadow-sm border border-secondary-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Facturas Pendientes</h3>
            
            <input
              type="text"
              placeholder="Buscar por número de factura, residente o unidad..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {facturasFiltradas.map((factura) => (
              <div
                key={factura.id}
                className={`p-4 border-b border-gray-200 cursor-pointer transition-colors ${
                  selectedFactura?.id === factura.id ? 'bg-primary-50 border-primary-200' : 'hover:bg-gray-50'
                }`}
                onClick={() => handleSelectFactura(factura)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">{factura.numero_factura}</span>
                      <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                        {factura.tipo}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{factura.residente.nombre_completo}</p>
                    {factura.residente.residencia && (
                      <p className="text-xs text-gray-500">Unidad {factura.residente.residencia.numero_unidad}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Vence: {formatDate(factura.fecha_vencimiento)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-primary-600">
                      {formatCurrency(factura.monto_total)}
                    </p>
                    {selectedFactura?.id === factura.id && (
                      <div className="mt-1">
                        <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                          Seleccionada
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {facturasFiltradas.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No se encontraron facturas pendientes</p>
            </div>
          )}
        </div>

        {/* Formulario de Pago */}
        <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Procesar Pago en Línea</h3>
          
          {!selectedFactura ? (
            <div className="text-center py-8">
              <MdCreditCard className="text-6xl text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">Selecciona una factura para proceder con el pago</p>
              <p className="text-sm text-gray-400">Haz clic en una factura de la lista para comenzar</p>
            </div>
          ) : (
            <form onSubmit={handlePagoEnLinea} className="space-y-6">
              {/* Resumen de la Factura */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Resumen del Pago</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Factura:</span>
                    <span className="font-medium">{selectedFactura.numero_factura}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Residente:</span>
                    <span>{selectedFactura.residente.nombre_completo}</span>
                  </div>
                  {selectedFactura.residente.residencia && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Unidad:</span>
                      <span>{selectedFactura.residente.residencia.numero_unidad}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Vencimiento:</span>
                    <span>{formatDate(selectedFactura.fecha_vencimiento)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200">
                    <span className="text-gray-600 font-medium">Total a Pagar:</span>
                    <span className="font-bold text-primary-600">
                      {formatCurrency(selectedFactura.monto_total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Datos de Pago */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Método de Pago
                  </label>
                  <select
                    value={pagoForm.metodo_pago}
                    onChange={(e) => setPagoForm({ ...pagoForm, metodo_pago: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    required
                  >
                    <option value="app_movil">App Móvil (QR/Transferencia)</option>
                    <option value="transferencia">Transferencia Bancaria</option>
                    <option value="tarjeta">Tarjeta de Crédito/Débito</option>
                    <option value="deposito">Depósito Bancario</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Referencia de Pago (Opcional)
                  </label>
                  <input
                    type="text"
                    value={pagoForm.referencia}
                    onChange={(e) => setPagoForm({ ...pagoForm, referencia: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="Número de referencia, código de transacción, etc."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ingresa el número de referencia proporcionado por tu banco o app de pago
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monto
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={pagoForm.monto}
                    onChange={(e) => setPagoForm({ ...pagoForm, monto: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 bg-gray-50"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    El monto está determinado por la factura seleccionada
                  </p>
                </div>
              </div>

              {/* Botones de Acción */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedFactura(null);
                    setPagoForm({
                      factura_id: '',
                      metodo_pago: 'app_movil',
                      referencia: '',
                      monto: ''
                    });
                  }}
                  className="flex-1"
                  disabled={processingPayment}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                  disabled={processingPayment}
                >
                  {processingPayment ? 'Procesando...' : 'Procesar Pago'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Información Adicional */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-3">📋 Información Importante</h4>
        <div className="text-sm text-blue-800 space-y-2">
          <p>• Los pagos procesados en línea quedan en estado "Pendiente" hasta ser confirmados por tesorería o administración.</p>
          <p>• Guarda el número de recibo generado para futuras consultas.</p>
          <p>• Si proporcionas una referencia de pago, facilitarás la confirmación del pago.</p>
          <p>• Los pagos confirmados se reflejarán automáticamente en tu estado de cuenta.</p>
        </div>
      </div>
    </div>
  );
};