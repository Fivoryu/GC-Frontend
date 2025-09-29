import React, { useState, useEffect } from 'react';
import { Button, Card, Modal, LoadingSpinner } from '../../components/ui';
import { 
  MdAdd, 
  MdSend, 
  MdReceipt, 
  MdPeople, 
  MdCalendarToday,
  MdAttachMoney,
  MdCheckCircle,
  MdError,
  MdWarning,
  MdVisibility,
  MdDelete
} from 'react-icons/md';

interface Concepto {
  id: number;
  nombre: string;
  descripcion: string;
  monto_base: number;
  activo: boolean;
}

interface FacturaGenerada {
  factura_id: number;
  numero_factura: string;
  residente: string;
  monto_total: string;
}

interface GeneracionResult {
  message: string;
  facturas_creadas: number;
  errores: number;
  facturas: FacturaGenerada[];
  errores_detalle: string[];
}

const GenerarFacturasMasivas: React.FC = () => {
  const [conceptos, setConceptos] = useState<Concepto[]>([]);
  const [conceptosSeleccionados, setConceptosSeleccionados] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingConceptos, setLoadingConceptos] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [resultado, setResultado] = useState<GeneracionResult | null>(null);

  // Estado del formulario
  const [formData, setFormData] = useState({
    mes: new Date().getMonth() + 1,
    año: new Date().getFullYear(),
    tipo: 'mensual',
    fecha_vencimiento: '',
    notas: ''
  });

  useEffect(() => {
    cargarConceptos();
  }, []);

  const cargarConceptos = async () => {
    try {
      setLoadingConceptos(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://127.0.0.1:8000/api/finance/conceptos-pago/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConceptos(data.results || data);
      } else {
        const errorData = await response.text();
        console.error('Error cargando conceptos:', response.status, errorData);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoadingConceptos(false);
    }
  };

  const handleConceptoChange = (conceptoId: number) => {
    setConceptosSeleccionados(prev => {
      if (prev.includes(conceptoId)) {
        return prev.filter(id => id !== conceptoId);
      } else {
        return [...prev, conceptoId];
      }
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validarFormulario = (): string | null => {
    if (conceptosSeleccionados.length === 0) {
      return 'Debe seleccionar al menos un concepto de pago';
    }

    if (formData.fecha_vencimiento) {
      const fechaVencimiento = new Date(formData.fecha_vencimiento);
      const hoy = new Date();
      if (fechaVencimiento <= hoy) {
        return 'La fecha de vencimiento debe ser posterior a hoy';
      }
    }

    return null;
  };

  const generarFacturas = async () => {
    const errorValidacion = validarFormulario();
    if (errorValidacion) {
      alert(errorValidacion);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const requestData = {
        ...formData,
        conceptos: conceptosSeleccionados
      };

      console.log('Sending request to:', 'http://127.0.0.1:8000/api/finance/facturas/generar-masiva/');
      console.log('Request data:', requestData);
      console.log('Token:', token ? 'Present' : 'Missing');

      const response = await fetch('http://127.0.0.1:8000/api/finance/facturas/generar-masiva/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      const data = await response.json();
      console.log('Response data:', data);

      if (response.ok) {
        setResultado(data);
        setShowModal(true);
        // Limpiar selección de conceptos para próxima generación
        setConceptosSeleccionados([]);
      } else {
        alert(`Error: ${data.error || 'Error generando facturas'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión al generar facturas');
    } finally {
      setLoading(false);
    }
  };

  const montoTotalEstimado = conceptos
    .filter(concepto => conceptosSeleccionados.includes(concepto.id))
    .reduce((total, concepto) => total + concepto.monto_base, 0);

  const meses = [
    { value: 1, label: 'Enero' },
    { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' },
    { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' },
    { value: 12, label: 'Diciembre' }
  ];

  const tiposFactura = [
    { value: 'mensual', label: 'Cuota Mensual' },
    { value: 'extraordinaria', label: 'Extraordinaria' },
    { value: 'multa', label: 'Multa' },
    { value: 'servicio', label: 'Servicio' },
    { value: 'otro', label: 'Otro' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
        <div className="flex items-center gap-3 mb-2">
          <MdReceipt className="text-2xl text-blue-600" />
          <h1 className="text-2xl font-bold text-secondary-900">Generar Facturas Masivas</h1>
        </div>
        <p className="text-secondary-600">
          Genere facturas automáticamente para todos los residentes activos del condominio
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuración */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parámetros de Generación */}
          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <MdCalendarToday className="text-blue-500" />
                Parámetros de Generación
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Periodo
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={formData.mes}
                      onChange={(e) => handleInputChange('mes', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {meses.map(mes => (
                        <option key={mes.value} value={mes.value}>{mes.label}</option>
                      ))}
                    </select>
                    <select
                      value={formData.año}
                      onChange={(e) => handleInputChange('año', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {[2024, 2025, 2026, 2027].map(año => (
                        <option key={año} value={año}>{año}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-2">
                    Tipo de Factura
                  </label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => handleInputChange('tipo', e.target.value)}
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
                    onChange={(e) => handleInputChange('fecha_vencimiento', e.target.value)}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {!formData.fecha_vencimiento && (
                    <p className="text-xs text-secondary-500 mt-1">
                      Si no se especifica, se usarán 15 días desde hoy
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Notas Adicionales
                </label>
                <textarea
                  value={formData.notas}
                  onChange={(e) => handleInputChange('notas', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Ingrese notas que aparecerán en las facturas..."
                />
              </div>
            </div>
          </Card>

          {/* Conceptos de Pago */}
          <Card>
            <div className="p-6">
              <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center gap-2">
                <MdAttachMoney className="text-green-500" />
                Conceptos de Pago
              </h2>
              
              {loadingConceptos ? (
                <div className="text-center py-8">
                  <LoadingSpinner />
                  <p className="text-secondary-600 mt-2">Cargando conceptos...</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {conceptos.filter(c => c.activo).map(concepto => (
                    <div
                      key={concepto.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        conceptosSeleccionados.includes(concepto.id)
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-secondary-200 hover:border-secondary-300'
                      }`}
                      onClick={() => handleConceptoChange(concepto.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={conceptosSeleccionados.includes(concepto.id)}
                            onChange={() => {}} // Manejado por el onClick del div
                            className="rounded border-secondary-300"
                          />
                          <div>
                            <h3 className="font-medium text-secondary-900">{concepto.nombre}</h3>
                            <p className="text-sm text-secondary-600">{concepto.descripcion}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-secondary-900">
                            ${concepto.monto_base.toLocaleString()}
                          </p>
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
                <MdPeople className="text-purple-500" />
                Resumen de Generación
              </h2>
              
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-blue-700">Período:</span>
                    <span className="font-medium text-blue-800">
                      {meses.find(m => m.value === formData.mes)?.label} {formData.año}
                    </span>
                  </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-700">Conceptos:</span>
                    <span className="font-medium text-green-800">
                      {conceptosSeleccionados.length}
                    </span>
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Monto por factura:</span>
                    <span className="font-medium text-purple-800">
                      ${montoTotalEstimado.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="text-center">
                    <MdWarning className="text-yellow-600 text-lg mx-auto mb-1" />
                    <p className="text-sm text-yellow-700">
                      Se generarán facturas para todos los residentes activos
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <Button
              variant="primary"
              onClick={generarFacturas}
              disabled={loading || conceptosSeleccionados.length === 0}
              className="w-full"
            >
              {loading ? (
                <>
                  <LoadingSpinner className="mr-2" />
                  Generando Facturas...
                </>
              ) : (
                <>
                  <MdSend className="mr-2" />
                  Generar Facturas
                </>
              )}
            </Button>

            <p className="text-xs text-secondary-500 text-center">
              Esta acción generará facturas para todos los residentes que no tengan una factura del mismo tipo para el período seleccionado.
            </p>
          </div>
        </div>
      </div>

      {/* Modal de Resultados */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="lg">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <MdCheckCircle className="text-2xl text-green-500" />
            <h2 className="text-xl font-semibold text-secondary-900">
              Resultado de la Generación
            </h2>
          </div>

          {resultado && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium">{resultado.message}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{resultado.facturas_creadas}</p>
                  <p className="text-sm text-blue-700">Facturas Creadas</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{resultado.errores}</p>
                  <p className="text-sm text-red-700">Errores</p>
                </div>
              </div>

              {resultado.facturas.length > 0 && (
                <div>
                  <h3 className="font-medium text-secondary-900 mb-2">Facturas Generadas:</h3>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {resultado.facturas.map((factura, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-secondary-50 rounded">
                        <div>
                          <p className="font-medium text-secondary-900">{factura.numero_factura}</p>
                          <p className="text-sm text-secondary-600">{factura.residente}</p>
                        </div>
                        <p className="font-semibold text-secondary-900">
                          ${parseFloat(factura.monto_total).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {resultado.errores_detalle && resultado.errores_detalle.length > 0 && (
                <div>
                  <h3 className="font-medium text-secondary-900 mb-2 flex items-center gap-2">
                    <MdError className="text-red-500" />
                    Errores Encontrados:
                  </h3>
                  <div className="max-h-40 overflow-y-auto">
                    {resultado.errores_detalle.map((error, index) => (
                      <div key={index} className="text-sm text-red-600 mb-1">
                        • {error}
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
                  <MdVisibility className="mr-2" />
                  Ver Facturas Generadas
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default GenerarFacturasMasivas;