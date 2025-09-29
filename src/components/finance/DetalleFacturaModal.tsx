import React, { useState, useEffect } from 'react';
import { Button, LoadingSpinner } from '../ui';
import { 
  MdClose, 
  MdReceipt, 
  MdAttachMoney, 
  MdCalendarToday, 
  MdPersonOutline,
  MdHome,
  MdCheckCircle,
  MdWarning,
  MdInfo
} from 'react-icons/md';
import api from '../../services/api';

interface DetalleFactura {
  id: number;
  concepto: {
    id: number;
    nombre: string;
    tipo: string;
    descripcion: string;
  };
  descripcion: string;
  cantidad: number;
  precio_unitario: string;
  descuento: string;
  subtotal: string;
}

interface PagoFactura {
  id: number;
  numero_recibo: string;
  fecha_pago: string;
  monto: string;
  metodo_pago: string;
  referencia: string;
  estado: string;
  banco: string;
  observaciones: string;
}

interface DetalleFacturaData {
  factura: {
    id: number;
    numero_factura: string;
    tipo: string;
    fecha_emision: string;
    fecha_vencimiento: string;
    fecha_pago?: string;
    subtotal: string;
    descuento: string;
    recargo: string;
    monto_total: string;
    estado: string;
    notas: string;
    esta_vencida: boolean;
    dias_vencimiento: number;
  };
  residente: {
    id: number;
    nombre_completo: string;
    telefono: string;
    email: string;
    residencia?: {
      numero_unidad: string;
      nombre: string;
    };
  };
  detalles: DetalleFactura[];
  pagos: PagoFactura[];
  resumen_pagos: {
    total_pagado: string;
    saldo_pendiente: string;
    puede_pagar: boolean;
  };
}

interface DetalleFacturaModalProps {
  isOpen: boolean;
  onClose: () => void;
  facturaId: number | null;
  onPagarClick?: (facturaData: DetalleFacturaData) => void;
}

export const DetalleFacturaModal: React.FC<DetalleFacturaModalProps> = ({
  isOpen,
  onClose,
  facturaId,
  onPagarClick
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [detalleFactura, setDetalleFactura] = useState<DetalleFacturaData | null>(null);

  useEffect(() => {
    if (isOpen && facturaId) {
      fetchDetalleFactura();
    }
  }, [isOpen, facturaId]);

  const fetchDetalleFactura = async () => {
    if (!facturaId) return;

    try {
      setLoading(true);
      setError('');
      
      const response = await api.get(`/finance/facturas/${facturaId}/detalles/`);
      setDetalleFactura(response.data);
    } catch (err: any) {
      setError('Error al cargar los detalles de la factura');
      console.error('Error fetching factura details:', err);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-BO');
  };

  const getEstadoColor = (estado: string) => {
    const estadoLower = estado.toLowerCase();
    switch (estadoLower) {
      case 'pendiente': return 'bg-yellow-100 text-yellow-800';
      case 'pagada': return 'bg-green-100 text-green-800';
      case 'vencida': return 'bg-red-100 text-red-800';
      case 'enviada': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <MdReceipt className="text-2xl text-primary-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {detalleFactura?.factura.numero_factura || 'Detalle de Factura'}
              </h2>
              {detalleFactura && (
                <p className="text-sm text-gray-500">
                  Emitida el {formatDate(detalleFactura.factura.fecha_emision)}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <MdClose className="text-xl text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner />
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700">{error}</p>
              <Button onClick={fetchDetalleFactura} variant="outline" size="sm" className="mt-2">
                Reintentar
              </Button>
            </div>
          )}

          {detalleFactura && (
            <div className="space-y-6">
              {/* Información General */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Datos de la Factura */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MdInfo className="text-lg" />
                    Información de la Factura
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tipo:</span>
                      <span className="font-medium">{detalleFactura.factura.tipo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Estado:</span>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(detalleFactura.factura.estado)}`}>
                        {detalleFactura.factura.estado}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Vencimiento:</span>
                      <span className={`font-medium ${detalleFactura.factura.esta_vencida ? 'text-red-600' : ''}`}>
                        {formatDate(detalleFactura.factura.fecha_vencimiento)}
                        {detalleFactura.factura.esta_vencida && (
                          <span className="text-xs ml-1">
                            (Vencida {detalleFactura.factura.dias_vencimiento} días)
                          </span>
                        )}
                      </span>
                    </div>
                    {detalleFactura.factura.fecha_pago && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Fecha de Pago:</span>
                        <span className="font-medium text-green-600">
                          {formatDate(detalleFactura.factura.fecha_pago)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Datos del Residente */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MdPersonOutline className="text-lg" />
                    Residente
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nombre:</span>
                      <span className="font-medium">{detalleFactura.residente.nombre_completo}</span>
                    </div>
                    {detalleFactura.residente.residencia && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Unidad:</span>
                        <span className="font-medium flex items-center gap-1">
                          <MdHome className="text-sm" />
                          {detalleFactura.residente.residencia.numero_unidad}
                        </span>
                      </div>
                    )}
                    {detalleFactura.residente.telefono && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Teléfono:</span>
                        <span className="font-medium">{detalleFactura.residente.telefono}</span>
                      </div>
                    )}
                    {detalleFactura.residente.email && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-medium text-sm">{detalleFactura.residente.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Detalles de Conceptos */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Conceptos Facturados</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          Concepto
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                          Cantidad
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          Precio Unit.
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          Descuento
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {detalleFactura.detalles.map((detalle) => (
                        <tr key={detalle.id}>
                          <td className="px-4 py-3">
                            <div>
                              <div className="font-medium text-gray-900">
                                {detalle.concepto.nombre}
                              </div>
                              <div className="text-sm text-gray-500">
                                {detalle.descripcion || detalle.concepto.descripcion}
                              </div>
                              <div className="text-xs text-gray-400">
                                {detalle.concepto.tipo}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-sm">
                            {detalle.cantidad}
                          </td>
                          <td className="px-4 py-3 text-right text-sm">
                            {formatCurrency(detalle.precio_unitario)}
                          </td>
                          <td className="px-4 py-3 text-right text-sm">
                            {formatCurrency(detalle.descuento)}
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-medium">
                            {formatCurrency(detalle.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Resumen de Montos */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Resumen de Montos</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span>{formatCurrency(detalleFactura.factura.subtotal)}</span>
                  </div>
                  {parseFloat(detalleFactura.factura.descuento) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Descuento:</span>
                      <span>-{formatCurrency(detalleFactura.factura.descuento)}</span>
                    </div>
                  )}
                  {parseFloat(detalleFactura.factura.recargo) > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Recargo:</span>
                      <span>+{formatCurrency(detalleFactura.factura.recargo)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-300 pt-2">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total:</span>
                      <span className="text-primary-600">
                        {formatCurrency(detalleFactura.factura.monto_total)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between text-green-600">
                    <span>Total Pagado:</span>
                    <span>{formatCurrency(detalleFactura.resumen_pagos.total_pagado)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span>Saldo Pendiente:</span>
                    <span className={parseFloat(detalleFactura.resumen_pagos.saldo_pendiente) > 0 ? 'text-red-600' : 'text-green-600'}>
                      {formatCurrency(detalleFactura.resumen_pagos.saldo_pendiente)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Historial de Pagos */}
              {detalleFactura.pagos.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <h3 className="font-semibold text-gray-900">Historial de Pagos</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Recibo
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Fecha
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Monto
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Método
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Estado
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {detalleFactura.pagos.map((pago) => (
                          <tr key={pago.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium text-sm">{pago.numero_recibo}</div>
                              {pago.referencia && (
                                <div className="text-xs text-gray-500">Ref: {pago.referencia}</div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {formatDate(pago.fecha_pago)}
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-sm">
                              {formatCurrency(pago.monto)}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <div>{pago.metodo_pago}</div>
                              {pago.banco && (
                                <div className="text-xs text-gray-500">{pago.banco}</div>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getEstadoColor(pago.estado)}`}>
                                {pago.estado}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Notas */}
              {detalleFactura.factura.notas && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">Notas</h3>
                  <p className="text-blue-800 text-sm">{detalleFactura.factura.notas}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          {detalleFactura?.resumen_pagos.puede_pagar && onPagarClick && (
            <Button 
              variant="primary" 
              onClick={() => onPagarClick(detalleFactura)}
              className="flex items-center gap-2"
            >
              <MdAttachMoney className="text-lg" />
              Realizar Pago
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};