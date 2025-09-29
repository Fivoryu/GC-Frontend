import React, { useState, useEffect } from 'react';
import { Button, Card, Modal, LoadingSpinner } from '../../components/ui';
import { 
  MdAdd, 
  MdSend, 
  MdReceipt, 
  MdPerson, 
  MdCalendarToday,
  MdAttachMoney,
  MdCheckCircle,
  MdError,
  MdSearch,
  MdDelete,
  MdEdit,
  MdSave,
  MdCancel
} from 'react-icons/md';

interface Residente {
  id: number;
  nombre: string;
  apellido: string;
  cedula: string;
  residencia_info: {
    nombre: string;
    numero_unidad: string;
  };
  email: string;
}

interface Concepto {
  id: number;
  nombre: string;
  descripcion: string;
  monto_base: number;
  activo: boolean;
}

interface DetalleFactura {
  concepto_id?: number;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  descuento: number;
}

interface FacturaGenerada {
  id: number;
  numero_factura: string;
  residente: string;
  tipo: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  subtotal: string;
  descuento: string;
  recargo: string;
  monto_total: string;
  estado: string;
  detalles: any[];
}

const GenerarFacturaIndividual: React.FC = () => {
  const [residentes, setResidentes] = useState<Residente[]>([]);
  const [conceptos, setConceptos] = useState<Concepto[]>([]);
  const [residenteSeleccionado, setResidenteSeleccionado] = useState<Residente | null>(null);
  const [detalles, setDetalles] = useState<DetalleFactura[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [facturaGenerada, setFacturaGenerada] = useState<FacturaGenerada | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Estado del formulario
  const [formData, setFormData] = useState({
    tipo: 'mensual',
    fecha_vencimiento: '',
    notas: '',
    descuento: 0,
    recargo: 0
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoadingData(true);
      const token = localStorage.getItem('token');
      
      // Cargar residentes y conceptos en paralelo
      const [residentesResponse, conceptosResponse] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/accounts/residentes-completos/', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch('http://127.0.0.1:8000/api/finance/conceptos-pago/', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ]);

      if (residentesResponse.ok) {
        const residentesData = await residentesResponse.json();
        setResidentes(residentesData.results || residentesData);
      }

      if (conceptosResponse.ok) {
        const conceptosData = await conceptosResponse.json();
        setConceptos(conceptosData.results || conceptosData);
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const agregarDetalle = () => {
    setDetalles(prev => [...prev, {
      descripcion: '',
      cantidad: 1,
      precio_unitario: 0,
      descuento: 0
    }]);
  };

  const actualizarDetalle = (index: number, field: keyof DetalleFactura, value: any) => {
    setDetalles(prev => prev.map((detalle, i) => 
      i === index ? { ...detalle, [field]: value } : detalle
    ));
  };

  const eliminarDetalle = (index: number) => {
    setDetalles(prev => prev.filter((_, i) => i !== index));
  };

  const aplicarConcepto = (index: number, conceptoId: number) => {
    const concepto = conceptos.find(c => c.id === conceptoId);
    if (concepto) {
      actualizarDetalle(index, 'concepto_id', conceptoId);
      actualizarDetalle(index, 'descripcion', concepto.nombre);
      actualizarDetalle(index, 'precio_unitario', concepto.monto_base);
    }
  };

  const calcularSubtotal = (): number => {
    return detalles.reduce((total, detalle) => {
      const subtotalDetalle = (detalle.cantidad * detalle.precio_unitario) - detalle.descuento;
      return total + subtotalDetalle;
    }, 0);
  };

  const calcularTotal = (): number => {
    const subtotal = calcularSubtotal();
    return subtotal - formData.descuento + formData.recargo;
  };

  const validarFormulario = (): string | null => {
    if (!residenteSeleccionado) {
      return 'Debe seleccionar un residente';
    }

    if (detalles.length === 0) {
      return 'Debe agregar al menos un detalle de factura';
    }

    for (let i = 0; i < detalles.length; i++) {
      const detalle = detalles[i];
      if (!detalle.descripcion.trim()) {
        return `La descripción del detalle ${i + 1} es requerida`;
      }
      if (detalle.precio_unitario <= 0) {
        return `El precio unitario del detalle ${i + 1} debe ser mayor a 0`;
      }
      if (detalle.cantidad <= 0) {
        return `La cantidad del detalle ${i + 1} debe ser mayor a 0`;
      }
    }

    if (formData.fecha_vencimiento) {
      const fechaVencimiento = new Date(formData.fecha_vencimiento);
      const hoy = new Date();
      if (fechaVencimiento <= hoy) {
        return 'La fecha de vencimiento debe ser posterior a hoy';
      }
    }

    const total = calcularTotal();
    if (total <= 0) {
      return 'El monto total de la factura debe ser mayor a 0';
    }

    return null;
  };

  const generarFactura = async () => {
    const errorValidacion = validarFormulario();
    if (errorValidacion) {
      alert(errorValidacion);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const requestData = {
        residente_id: residenteSeleccionado!.id,
        tipo: formData.tipo,
        fecha_vencimiento: formData.fecha_vencimiento || undefined,
        notas: formData.notas,
        descuento: formData.descuento,
        recargo: formData.recargo,
        detalles: detalles
      };

      const response = await fetch('http://127.0.0.1:8000/api/finance/facturas/generar-individual/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      const data = await response.json();

      if (response.ok) {
        setFacturaGenerada(data.factura);
        setShowModal(true);
        // Limpiar formulario
        limpiarFormulario();
      } else {
        alert(`Error: ${data.error || 'Error generando factura'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión al generar factura');
    } finally {
      setLoading(false);
    }
  };

  const limpiarFormulario = () => {
    setResidenteSeleccionado(null);
    setDetalles([]);
    setFormData({
      tipo: 'mensual',
      fecha_vencimiento: '',
      notas: '',
      descuento: 0,
      recargo: 0
    });
    setSearchTerm('');
  };

  const residentesFiltrados = residentes.filter(residente => 
    residente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    residente.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
    residente.cedula.includes(searchTerm) ||
    residente.residencia_info.numero_unidad.includes(searchTerm)
  );

  const tiposFactura = [
    { value: 'mensual', label: 'Cuota Mensual' },
    { value: 'extraordinaria', label: 'Extraordinaria' },
    { value: 'multa', label: 'Multa' },
    { value: 'servicio', label: 'Servicio' },
    { value: 'otro', label: 'Otro' }
  ];

  if (loadingData) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
        <span className="ml-3 text-secondary-600">Cargando datos...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
        <div className="flex items-center gap-3 mb-2">
          <MdReceipt className="text-2xl text-blue-600" />
          <h1 className="text-2xl font-bold text-secondary-900">Generar Factura Individual</h1>
        </div>
        <p className="text-secondary-600">
          Genere facturas personalizadas para residentes específicos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulario */}
        <div className="lg:col-span-2 space-y-6">
          {/* Selección de Residente */}
          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <MdPerson className="text-blue-500" />
                Seleccionar Residente
              </h2>
              
              <div className="mb-4">
                <div className="relative">
                  <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nombre, cédula o unidad..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              {residenteSeleccionado ? (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-primary-900">
                        {residenteSeleccionado.nombre} {residenteSeleccionado.apellido}
                      </h3>
                      <p className="text-sm text-primary-700">CI: {residenteSeleccionado.cedula}</p>
                      <p className="text-sm text-primary-700">
                        {residenteSeleccionado.residencia_info.nombre} - Unidad {residenteSeleccionado.residencia_info.numero_unidad}
                      </p>
                      {residenteSeleccionado.email && (
                        <p className="text-sm text-primary-700">Email: {residenteSeleccionado.email}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setResidenteSeleccionado(null)}
                    >
                      <MdCancel />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto">
                  {residentesFiltrados.length > 0 ? (
                    <div className="space-y-2">
                      {residentesFiltrados.slice(0, 10).map(residente => (
                        <div
                          key={residente.id}
                          className="p-3 border border-secondary-200 rounded-lg cursor-pointer hover:border-primary-300 hover:bg-primary-50 transition-colors"
                          onClick={() => setResidenteSeleccionado(residente)}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="font-medium text-secondary-900">
                                {residente.nombre} {residente.apellido}
                              </h3>
                              <p className="text-sm text-secondary-600">
                                CI: {residente.cedula} - Unidad {residente.residencia_info.numero_unidad}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {residentesFiltrados.length > 10 && (
                        <p className="text-sm text-secondary-500 text-center py-2">
                          Se muestran solo los primeros 10 resultados. Refine su búsqueda.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-secondary-500 text-center py-4">
                      No se encontraron residentes que coincidan con la búsqueda
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Configuración de Factura */}
          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <MdCalendarToday className="text-green-500" />
                Configuración de Factura
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Tipo de Factura
                  </label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData(prev => ({ ...prev, tipo: e.target.value }))}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {tiposFactura.map(tipo => (
                      <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Fecha de Vencimiento
                  </label>
                  <input
                    type="date"
                    value={formData.fecha_vencimiento}
                    onChange={(e) => setFormData(prev => ({ ...prev, fecha_vencimiento: e.target.value }))}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Descuento General ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.descuento}
                    onChange={(e) => setFormData(prev => ({ ...prev, descuento: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Recargo General ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.recargo}
                    onChange={(e) => setFormData(prev => ({ ...prev, recargo: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Notas Adicionales
                </label>
                <textarea
                  value={formData.notas}
                  onChange={(e) => setFormData(prev => ({ ...prev, notas: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Ingrese notas que aparecerán en la factura..."
                />
              </div>
            </div>
          </Card>

          {/* Detalles de Factura */}
          <Card>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-secondary-900 flex items-center gap-2">
                  <MdAttachMoney className="text-yellow-500" />
                  Detalles de Factura
                </h2>
                <Button variant="outline" onClick={agregarDetalle}>
                  <MdAdd className="mr-2" />
                  Agregar Detalle
                </Button>
              </div>
              
              {detalles.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-secondary-300 rounded-lg">
                  <MdReceipt className="text-4xl text-secondary-400 mx-auto mb-2" />
                  <p className="text-secondary-500">No hay detalles agregados</p>
                  <p className="text-sm text-secondary-400">Haga clic en "Agregar Detalle" para comenzar</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {detalles.map((detalle, index) => (
                    <div key={index} className="border border-secondary-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="font-medium text-secondary-900">Detalle {index + 1}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => eliminarDetalle(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <MdDelete />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Concepto Predefinido (Opcional)
                          </label>
                          <select
                            value={detalle.concepto_id || ''}
                            onChange={(e) => {
                              const conceptoId = e.target.value ? parseInt(e.target.value) : undefined;
                              if (conceptoId) {
                                aplicarConcepto(index, conceptoId);
                              }
                            }}
                            className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          >
                            <option value="">Seleccionar concepto...</option>
                            {conceptos.filter(c => c.activo).map(concepto => (
                              <option key={concepto.id} value={concepto.id}>
                                {concepto.nombre} - ${concepto.monto_base}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Descripción *
                          </label>
                          <input
                            type="text"
                            value={detalle.descripcion}
                            onChange={(e) => actualizarDetalle(index, 'descripcion', e.target.value)}
                            className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            placeholder="Descripción del concepto..."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Cantidad *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={detalle.cantidad}
                            onChange={(e) => actualizarDetalle(index, 'cantidad', parseInt(e.target.value) || 1)}
                            className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Precio Unitario ($) *
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={detalle.precio_unitario}
                            onChange={(e) => actualizarDetalle(index, 'precio_unitario', parseFloat(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Descuento ($)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={detalle.descuento}
                            onChange={(e) => actualizarDetalle(index, 'descuento', parseFloat(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-secondary-700 mb-2">
                            Subtotal
                          </label>
                          <div className="px-3 py-2 bg-secondary-50 border border-secondary-300 rounded-md">
                            ${((detalle.cantidad * detalle.precio_unitario) - detalle.descuento).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Resumen */}
        <div className="space-y-6">
          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <MdAttachMoney className="text-green-500" />
                Resumen de Factura
              </h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-secondary-600">Subtotal:</span>
                  <span className="font-medium">${calcularSubtotal().toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-secondary-600">Descuento:</span>
                  <span className="font-medium text-red-600">-${formData.descuento.toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-secondary-600">Recargo:</span>
                  <span className="font-medium text-green-600">+${formData.recargo.toLocaleString()}</span>
                </div>
                
                <div className="border-t border-secondary-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-secondary-900">Total:</span>
                    <span className="text-lg font-bold text-primary-600">
                      ${calcularTotal().toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={generarFactura}
              disabled={loading || !residenteSeleccionado || detalles.length === 0}
              className="w-full"
            >
              {loading ? (
                <>
                  <LoadingSpinner className="mr-2" />
                  Generando Factura...
                </>
              ) : (
                <>
                  <MdSend className="mr-2" />
                  Generar Factura
                </>
              )}
            </Button>

            <Button variant="outline" onClick={limpiarFormulario} className="w-full">
              <MdCancel className="mr-2" />
              Limpiar Formulario
            </Button>
          </div>
        </div>
      </div>

      {/* Modal de Resultado */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="lg">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <MdCheckCircle className="text-2xl text-green-500" />
            <h2 className="text-xl font-semibold text-secondary-900">
              Factura Generada Exitosamente
            </h2>
          </div>

          {facturaGenerada && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">
                  Factura {facturaGenerada.numero_factura} generada correctamente
                </p>
              </div>

              <div className="bg-secondary-50 border border-secondary-200 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-secondary-600">Residente:</span>
                    <p className="font-medium">{facturaGenerada.residente}</p>
                  </div>
                  <div>
                    <span className="text-secondary-600">Tipo:</span>
                    <p className="font-medium">{facturaGenerada.tipo}</p>
                  </div>
                  <div>
                    <span className="text-secondary-600">Fecha Emisión:</span>
                    <p className="font-medium">{new Date(facturaGenerada.fecha_emision).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-secondary-600">Fecha Vencimiento:</span>
                    <p className="font-medium">{new Date(facturaGenerada.fecha_vencimiento).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-secondary-600">Estado:</span>
                    <p className="font-medium text-yellow-600 capitalize">{facturaGenerada.estado}</p>
                  </div>
                  <div>
                    <span className="text-secondary-600">Monto Total:</span>
                    <p className="font-bold text-primary-600">
                      ${parseFloat(facturaGenerada.monto_total).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {facturaGenerada.detalles.length > 0 && (
                <div>
                  <h3 className="font-medium text-secondary-900 mb-2">Detalles de la Factura:</h3>
                  <div className="space-y-2">
                    {facturaGenerada.detalles.map((detalle, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-secondary-50 rounded">
                        <div>
                          <p className="font-medium text-secondary-900">{detalle.descripcion}</p>
                          <p className="text-sm text-secondary-600">
                            Cantidad: {detalle.cantidad} × ${parseFloat(detalle.precio_unitario).toLocaleString()}
                          </p>
                        </div>
                        <p className="font-semibold text-secondary-900">
                          ${parseFloat(detalle.subtotal).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cerrar
                </Button>
                <Button variant="primary" onClick={() => window.location.reload()}>
                  Generar Nueva Factura
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default GenerarFacturaIndividual;