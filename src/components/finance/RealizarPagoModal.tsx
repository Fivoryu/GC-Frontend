import React, { useState } from 'react';
import { Button, LoadingSpinner } from '../ui';
import { 
  MdClose, 
  MdPayment, 
  MdAttachMoney, 
  MdCreditCard,
  MdAccountBalance,
  MdQrCode,
  MdReceipt,
  MdCheckCircle,
  MdWarning,
  MdInfo
} from 'react-icons/md';
import api from '../../services/api';

interface RealizarPagoModalProps {
  isOpen: boolean;
  onClose: () => void;
  facturaData: {
    factura: {
      id: number;
      numero_factura: string;
      monto_total: string;
    };
    residente: {
      nombre_completo: string;
      residencia?: {
        numero_unidad: string;
      };
    };
    resumen_pagos: {
      saldo_pendiente: string;
    };
  } | null;
  onSuccess?: () => void;
}

interface PagoFormData {
  monto: string;
  metodo_pago: string;
  referencia: string;
  banco: string;
  numero_cuenta: string;
  observaciones: string;
}

const METODOS_PAGO = [
  { value: 'app_movil', label: 'App Móvil (QR)', icon: MdQrCode },
  { value: 'transferencia', label: 'Transferencia Bancaria', icon: MdAccountBalance },
  { value: 'deposito', label: 'Depósito Bancario', icon: MdAccountBalance },
  { value: 'tarjeta', label: 'Tarjeta de Crédito/Débito', icon: MdCreditCard },
  { value: 'efectivo', label: 'Efectivo', icon: MdAttachMoney },
  { value: 'otro', label: 'Otro', icon: MdPayment },
];

const BANCOS = [
  'Banco Nacional de Bolivia',
  'Banco Mercantil Santa Cruz',
  'Banco de Crédito del Perú - Bolivia',
  'Banco Unión',
  'Banco Sol',
  'Banco Económico',
  'Banco Ganadero',
  'Banco Fassil',
  'Banco Fortaleza',
  'Otro'
];

export const RealizarPagoModal: React.FC<RealizarPagoModalProps> = ({
  isOpen,
  onClose,
  facturaData,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pagoForm, setPagoForm] = useState<PagoFormData>({
    monto: '',
    metodo_pago: 'app_movil',
    referencia: '',
    banco: '',
    numero_cuenta: '',
    observaciones: ''
  });

  // Resetear form cuando se abre/cierra el modal
  React.useEffect(() => {
    if (isOpen && facturaData) {
      // Validación defensiva para el saldo pendiente
      const saldoPendiente = facturaData.resumen_pagos?.saldo_pendiente || 
                           facturaData.factura?.monto_total || 
                           '0';
      
      console.log('Datos recibidos en modal de pago:', {
        facturaData,
        saldo_pendiente_calculated: saldoPendiente
      });
      
      setPagoForm({
        monto: saldoPendiente,
        metodo_pago: 'app_movil',
        referencia: '',
        banco: '',
        numero_cuenta: '',
        observaciones: ''
      });
      setError('');
      setSuccess('');
    }
  }, [isOpen, facturaData]);

  const handleInputChange = (field: keyof PagoFormData, value: string) => {
    setPagoForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const realizarPago = async () => {
    if (!facturaData) return;

    // Validaciones
    if (!pagoForm.monto || parseFloat(pagoForm.monto) <= 0) {
      setError('El monto debe ser mayor a 0');
      return;
    }

    if (!pagoForm.metodo_pago) {
      setError('Seleccione un método de pago');
      return;
    }

    if (pagoForm.metodo_pago === 'transferencia' && !pagoForm.referencia) {
      setError('La referencia es requerida para transferencias');
      return;
    }

    try {
      setLoading(true);
      setError('');

      console.log('Datos del formulario antes de enviar:', {
        pagoForm,
        monto_raw: pagoForm.monto,
        monto_parsed: parseFloat(pagoForm.monto),
        is_valid: !isNaN(parseFloat(pagoForm.monto))
      });

      const requestData = {
        factura_id: facturaData.factura.id,
        monto: parseFloat(pagoForm.monto),
        metodo_pago: pagoForm.metodo_pago,
        referencia: pagoForm.referencia,
        banco: pagoForm.banco,
        numero_cuenta: pagoForm.numero_cuenta,
        observaciones: pagoForm.observaciones
      };

      console.log('Request data final:', requestData);

      const response = await api.post('/finance/pagos/pago_en_linea/', requestData);

      if (response.data.success) {
        setSuccess(response.data.message);
        
        // Esperar un momento antes de cerrar para que el usuario vea el mensaje
        setTimeout(() => {
          onSuccess?.();
          onClose();
        }, 2000);
      } else {
        setError(response.data.error || 'Error procesando el pago');
      }

    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Error de conexión al procesar el pago';
      setError(errorMessage);
      console.error('Error processing payment:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: string | number) => {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'BOB'
    }).format(value);
  };

  const selectedMetodo = METODOS_PAGO.find(m => m.value === pagoForm.metodo_pago);
  const IconComponent = selectedMetodo?.icon || MdPayment;

  const requiereReferencia = ['transferencia', 'deposito', 'tarjeta'].includes(pagoForm.metodo_pago);
  const requiereBanco = ['transferencia', 'deposito'].includes(pagoForm.metodo_pago);

  if (!isOpen || !facturaData) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <MdPayment className="text-2xl text-primary-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Realizar Pago</h2>
              <p className="text-sm text-gray-500">
                {facturaData.factura.numero_factura}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={loading}
          >
            <MdClose className="text-xl text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Información de la Factura */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <MdReceipt className="text-lg text-gray-600" />
              <h3 className="font-semibold text-gray-900">Información de la Factura</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Residente:</span>
                <span className="font-medium">{facturaData.residente.nombre_completo}</span>
              </div>
              {facturaData.residente.residencia && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Unidad:</span>
                  <span className="font-medium">{facturaData.residente.residencia.numero_unidad}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Total Factura:</span>
                <span className="font-medium">{formatCurrency(facturaData.factura.monto_total)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-300 pt-2">
                <span className="text-gray-600">Saldo Pendiente:</span>
                <span className="font-semibold text-red-600">
                  {formatCurrency(facturaData.resumen_pagos.saldo_pendiente)}
                </span>
              </div>
            </div>
          </div>

          {/* Mensajes */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-start gap-2">
              <MdWarning className="text-red-500 text-lg mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-red-700 font-medium">Error</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4 flex items-start gap-2">
              <MdCheckCircle className="text-green-500 text-lg mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-green-700 font-medium">¡Éxito!</p>
                <p className="text-green-600 text-sm">{success}</p>
              </div>
            </div>
          )}

          {/* Formulario de Pago */}
          <div className="space-y-4">
            {/* Monto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto a Pagar <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={parseFloat(facturaData.resumen_pagos.saldo_pendiente)}
                  value={pagoForm.monto}
                  onChange={(e) => handleInputChange('monto', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="0.00"
                  disabled={loading}
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <span className="text-gray-500 text-sm">BOB</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Máximo: {formatCurrency(facturaData.resumen_pagos.saldo_pendiente)}
              </p>
            </div>

            {/* Método de Pago */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Método de Pago <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {METODOS_PAGO.map((metodo) => {
                  const Icon = metodo.icon;
                  return (
                    <label
                      key={metodo.value}
                      className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        pagoForm.metodo_pago === metodo.value
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="metodo_pago"
                        value={metodo.value}
                        checked={pagoForm.metodo_pago === metodo.value}
                        onChange={(e) => handleInputChange('metodo_pago', e.target.value)}
                        className="sr-only"
                        disabled={loading}
                      />
                      <Icon className={`text-lg ${
                        pagoForm.metodo_pago === metodo.value ? 'text-primary-600' : 'text-gray-400'
                      }`} />
                      <span className={`text-sm font-medium ${
                        pagoForm.metodo_pago === metodo.value ? 'text-primary-900' : 'text-gray-700'
                      }`}>
                        {metodo.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Campos condicionales según el método de pago */}
            {requiereBanco && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banco <span className="text-red-500">*</span>
                </label>
                <select
                  value={pagoForm.banco}
                  onChange={(e) => handleInputChange('banco', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  disabled={loading}
                >
                  <option value="">Seleccionar banco</option>
                  {BANCOS.map((banco) => (
                    <option key={banco} value={banco}>{banco}</option>
                  ))}
                </select>
              </div>
            )}

            {requiereReferencia && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Referencia de Pago <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={pagoForm.referencia}
                  onChange={(e) => handleInputChange('referencia', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Número de referencia, código de transacción, etc."
                  disabled={loading}
                />
              </div>
            )}

            {requiereBanco && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Cuenta (Opcional)
                </label>
                <input
                  type="text"
                  value={pagoForm.numero_cuenta}
                  onChange={(e) => handleInputChange('numero_cuenta', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Número de cuenta origen"
                  disabled={loading}
                />
              </div>
            )}

            {/* Observaciones */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones (Opcional)
              </label>
              <textarea
                rows={3}
                value={pagoForm.observaciones}
                onChange={(e) => handleInputChange('observaciones', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Información adicional sobre el pago..."
                disabled={loading}
              />
            </div>
          </div>

          {/* Nota informativa */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 flex items-start gap-2">
            <MdInfo className="text-blue-500 text-lg mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-blue-700 font-medium mb-1">Importante</p>
              <p className="text-blue-600">
                Su pago será registrado y enviado para confirmación por parte del equipo de tesorería. 
                Recibirá una notificación una vez que sea procesado.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <Button 
            variant="outline" 
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={realizarPago}
            disabled={loading || !!success}
            className="flex items-center gap-2"
          >
            {loading ? (
              <LoadingSpinner className="w-4 h-4" />
            ) : (
              <IconComponent className="text-lg" />
            )}
            {loading ? 'Procesando...' : 'Realizar Pago'}
          </Button>
        </div>
      </div>
    </div>
  );
};