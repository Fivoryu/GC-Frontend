import React, { useState, useEffect } from 'react';
import { Button, StatCard } from '../../components/ui';
import { DashboardHeader } from '../../components/common/DashboardHeader';
import api from '../../services/api';
import { 
  MdSettings, 
  MdCategory, 
  MdAccountBalance, 
  MdPayment,
  MdAttachMoney,
  MdTrendingUp,
  MdTrendingDown,
  MdAssignment,
  MdAdd,
  MdEdit,
  MdDelete,
  MdSave,
  MdCancel,
  MdCheckCircle,
  MdWarning
} from 'react-icons/md';

interface ConceptoPago {
  id: number;
  nombre: string;
  tipo: number;
  descripcion: string;
  monto_base: number;
  frecuencia: string;
  activo: boolean;
  es_automatico: boolean;
  dia_vencimiento: number | null;
  es_multa: boolean;
  dias_gracia: number;
  porcentaje_recargo: number;
}

interface Presupuesto {
  id: number;
  año: number;
  descripcion: string;
  monto_total_ingresos: number;
  monto_total_gastos: number;
  aprobado: boolean;
  fecha_aprobacion: string | null;
  detalles: DetallePresupuesto[];
}

interface CategoriaPresupuesto {
  id: number;
  nombre: string;
  tipo: 'ingreso' | 'gasto';
  descripcion: string;
  activa: boolean;
}

interface DetallePresupuesto {
  id: number;
  categoria: CategoriaPresupuesto;
  descripcion: string;
  monto_presupuestado: number;
  monto_ejecutado: number;
}

interface ConceptoFormData {
  nombre: string;
  tipo: number;
  descripcion: string;
  monto_base: string;
  frecuencia: string;
  activo: boolean;
  es_automatico: boolean;
  dia_vencimiento: string;
  es_multa: boolean;
  dias_gracia: string;
  porcentaje_recargo: string;
}

export const ConfigurarPrecios: React.FC = () => {
  const [conceptos, setConceptos] = useState<ConceptoPago[]>([]);
  const [categorias, setCategorias] = useState<CategoriaPresupuesto[]>([]);
  const [presupuestoActual, setPresupuestoActual] = useState<Presupuesto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'conceptos' | 'categorias' | 'presupuesto'>('conceptos');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ConceptoPago | CategoriaPresupuesto | null>(null);

  const [conceptoForm, setConceptoForm] = useState<ConceptoFormData>({
    nombre: '',
    tipo: 1,
    descripcion: '',
    monto_base: '',
    frecuencia: 'mensual',
    activo: true,
    es_automatico: false,
    dia_vencimiento: '',
    es_multa: false,
    dias_gracia: '0',
    porcentaje_recargo: '0'
  });

  const [categoriaForm, setCategoriaForm] = useState({
    nombre: '',
    tipo: 'ingreso' as 'ingreso' | 'gasto',
    descripcion: '',
    activa: true
  });

  const tiposConcepto = [
    { value: 1, label: 'Cuota de mantenimiento' },
    { value: 2, label: 'Multa' },
    { value: 3, label: 'Reserva de área común' },
    { value: 4, label: 'Servicio adicional' },
    { value: 5, label: 'Reparación' },
    { value: 6, label: 'Fondo de reserva' },
    { value: 7, label: 'Otro' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [conceptosRes, categoriasRes, presupuestoRes] = await Promise.all([
        api.get('/finance/conceptos-pago/'),
        api.get('/finance/categorias-presupuesto/'),
        api.get('/finance/presupuestos/actual/').catch(() => ({ data: null }))
      ]);
      
      setConceptos(conceptosRes.data.results || conceptosRes.data || []);
      setCategorias(categoriasRes.data.results || categoriasRes.data || []);
      setPresupuestoActual(presupuestoRes.data);
    } catch (err: any) {
      setError('Error al cargar los datos');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateConcepto = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...conceptoForm,
        monto_base: parseFloat(conceptoForm.monto_base),
        dia_vencimiento: conceptoForm.dia_vencimiento ? parseInt(conceptoForm.dia_vencimiento) : null,
        dias_gracia: parseInt(conceptoForm.dias_gracia),
        porcentaje_recargo: parseFloat(conceptoForm.porcentaje_recargo)
      };

      if (editingItem) {
        await api.put(`/finance/conceptos-pago/${editingItem.id}/`, data);
        setSuccess('Concepto actualizado exitosamente');
      } else {
        await api.post('/finance/conceptos-pago/', data);
        setSuccess('Concepto creado exitosamente');
      }

      await fetchData();
      resetConceptoForm();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al guardar concepto');
    }
  };

  const handleCreateCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/finance/categorias-presupuesto/${editingItem.id}/`, categoriaForm);
        setSuccess('Categoría actualizada exitosamente');
      } else {
        await api.post('/finance/categorias-presupuesto/', categoriaForm);
        setSuccess('Categoría creada exitosamente');
      }

      await fetchData();
      resetCategoriaForm();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al guardar categoría');
    }
  };

  const handleDeleteItem = async (endpoint: string, id: number, tipo: string) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar este ${tipo}?`)) return;

    try {
      await api.delete(`${endpoint}${id}/`);
      setSuccess(`${tipo} eliminado exitosamente`);
      await fetchData();
    } catch (err: any) {
      setError(`Error al eliminar ${tipo}`);
    }
  };

  const resetConceptoForm = () => {
    setConceptoForm({
      nombre: '',
      tipo: 1,
      descripcion: '',
      monto_base: '',
      frecuencia: 'mensual',
      activo: true,
      es_automatico: false,
      dia_vencimiento: '',
      es_multa: false,
      dias_gracia: '0',
      porcentaje_recargo: '0'
    });
    setEditingItem(null);
    setShowCreateForm(false);
  };

  const resetCategoriaForm = () => {
    setCategoriaForm({
      nombre: '',
      tipo: 'ingreso',
      descripcion: '',
      activa: true
    });
    setEditingItem(null);
    setShowCreateForm(false);
  };

  const editConcepto = (concepto: ConceptoPago) => {
    setConceptoForm({
      nombre: concepto.nombre,
      tipo: concepto.tipo,
      descripcion: concepto.descripcion,
      monto_base: concepto.monto_base.toString(),
      frecuencia: concepto.frecuencia,
      activo: concepto.activo,
      es_automatico: concepto.es_automatico,
      dia_vencimiento: concepto.dia_vencimiento?.toString() || '',
      es_multa: concepto.es_multa,
      dias_gracia: concepto.dias_gracia.toString(),
      porcentaje_recargo: concepto.porcentaje_recargo.toString()
    });
    setEditingItem(concepto);
    setActiveTab('conceptos');
    setShowCreateForm(true);
  };

  const editCategoria = (categoria: CategoriaPresupuesto) => {
    setCategoriaForm({
      nombre: categoria.nombre,
      tipo: categoria.tipo,
      descripcion: categoria.descripcion,
      activa: categoria.activa
    });
    setEditingItem(categoria);
    setActiveTab('categorias');
    setShowCreateForm(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'BOB'
    }).format(amount);
  };

  const estadisticas = {
    totalConceptos: conceptos.length,
    conceptosActivos: conceptos.filter(c => c.activo).length,
    totalCategorias: categorias.length,
    categoriasActivas: categorias.filter(c => c.activa).length,
    ingresosTotales: presupuestoActual?.monto_total_ingresos || 0,
    gastosTotales: presupuestoActual?.monto_total_gastos || 0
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
        title="Configurar Precios de Expensas/Multas" 
        subtitle="CU-10 - Gestión de conceptos de pago, categorías y presupuestos"
      />

      {/* Mensajes */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700">{error}</p>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 mt-2 text-sm">
            Cerrar
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-700">{success}</p>
          <button onClick={() => setSuccess('')} className="text-green-500 hover:text-green-700 mt-2 text-sm">
            Cerrar
          </button>
        </div>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
        <StatCard
          title="Conceptos Activos"
          value={estadisticas.conceptosActivos}
          subtitle={`de ${estadisticas.totalConceptos} total`}
          icon={<MdAssignment className="text-2xl text-blue-500" />}
        />
        <StatCard
          title="Categorías Activas"
          value={estadisticas.categoriasActivas}
          subtitle={`de ${estadisticas.totalCategorias} total`}
          icon={<MdCategory className="text-2xl text-purple-500" />}
        />
        <StatCard
          title="Presupuesto"
          value={presupuestoActual?.año || 'N/A'}
          subtitle={presupuestoActual?.aprobado ? 'Aprobado' : 'Pendiente'}
          icon={<MdAccountBalance className="text-2xl text-indigo-500" />}
        />
        <StatCard
          title="Ingresos"
          value={formatCurrency(estadisticas.ingresosTotales)}
          subtitle="Presupuestados"
          icon={<MdTrendingUp className="text-2xl text-green-500" />}
        />
        <StatCard
          title="Gastos"
          value={formatCurrency(estadisticas.gastosTotales)}
          subtitle="Presupuestados"
          icon={<MdTrendingDown className="text-2xl text-red-500" />}
        />
        <StatCard
          title="Balance"
          value={formatCurrency(estadisticas.ingresosTotales - estadisticas.gastosTotales)}
          subtitle="Proyectado"
          icon={<MdAttachMoney className="text-2xl text-orange-500" />}
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-secondary-200 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex">
            <button
              className={`px-6 py-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
                activeTab === 'conceptos'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('conceptos')}
            >
              <MdAssignment /> Conceptos de Pago
            </button>
            <button
              className={`px-6 py-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
                activeTab === 'categorias'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('categorias')}
            >
              <MdCategory /> Categorías Presupuesto
            </button>
            <button
              className={`px-6 py-4 text-sm font-medium border-b-2 flex items-center gap-2 ${
                activeTab === 'presupuesto'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('presupuesto')}
            >
              <MdAccountBalance /> Presupuesto Anual
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Tab: Conceptos de Pago */}
          {activeTab === 'conceptos' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Conceptos de Pago</h3>
                <Button
                  onClick={() => {
                    resetConceptoForm();
                    setShowCreateForm(!showCreateForm);
                  }}
                  variant="primary"
                >
                  {showCreateForm ? 'Cancelar' : '+ Nuevo Concepto'}
                </Button>
              </div>

              {/* Formulario de Concepto */}
              {showCreateForm && (
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <h4 className="font-medium text-gray-900 mb-4">
                    {editingItem ? 'Editar' : 'Nuevo'} Concepto de Pago
                  </h4>
                  <form onSubmit={handleCreateConcepto} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                      <input
                        type="text"
                        value={conceptoForm.nombre}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, nombre: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tipo *</label>
                      <select
                        value={conceptoForm.tipo}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, tipo: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        required
                      >
                        {tiposConcepto.map(tipo => (
                          <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                      <textarea
                        value={conceptoForm.descripcion}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, descripcion: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        rows={3}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Monto Base *</label>
                      <input
                        type="number"
                        step="0.01"
                        value={conceptoForm.monto_base}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, monto_base: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Frecuencia</label>
                      <select
                        value={conceptoForm.frecuencia}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, frecuencia: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="mensual">Mensual</option>
                        <option value="trimestral">Trimestral</option>
                        <option value="semestral">Semestral</option>
                        <option value="anual">Anual</option>
                        <option value="unico">Único</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Día de Vencimiento</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={conceptoForm.dia_vencimiento}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, dia_vencimiento: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        placeholder="Día del mes (1-31)"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Días de Gracia</label>
                      <input
                        type="number"
                        min="0"
                        value={conceptoForm.dias_gracia}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, dias_gracia: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Recargo (%)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={conceptoForm.porcentaje_recargo}
                        onChange={(e) => setConceptoForm({ ...conceptoForm, porcentaje_recargo: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div className="md:col-span-2 flex gap-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={conceptoForm.activo}
                          onChange={(e) => setConceptoForm({ ...conceptoForm, activo: e.target.checked })}
                          className="mr-2"
                        />
                        Activo
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={conceptoForm.es_automatico}
                          onChange={(e) => setConceptoForm({ ...conceptoForm, es_automatico: e.target.checked })}
                          className="mr-2"
                        />
                        Generación Automática
                      </label>

                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={conceptoForm.es_multa}
                          onChange={(e) => setConceptoForm({ ...conceptoForm, es_multa: e.target.checked })}
                          className="mr-2"
                        />
                        Es Multa
                      </label>
                    </div>

                    <div className="md:col-span-2 flex gap-3">
                      <Button type="submit" variant="primary" className="flex-1">
                        {editingItem ? 'Actualizar' : 'Crear'} Concepto
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetConceptoForm}
                        className="flex-1"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Lista de Conceptos */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concepto</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monto</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Frecuencia</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {conceptos.map((concepto) => (
                      <tr key={concepto.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{concepto.nombre}</div>
                          <div className="text-sm text-gray-500">{tiposConcepto.find(t => t.value === concepto.tipo)?.label}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {formatCurrency(concepto.monto_base)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900 capitalize">{concepto.frecuencia}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              concepto.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {concepto.activo ? 'Activo' : 'Inactivo'}
                            </span>
                            {concepto.es_automatico && (
                              <span className="block text-xs text-blue-600">🔄 Automático</span>
                            )}
                            {concepto.es_multa && (
                              <span className="block text-xs text-red-600">⚠️ Multa</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => editConcepto(concepto)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteItem('/finance/conceptos-pago/', concepto.id, 'concepto')}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            Eliminar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {conceptos.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📋</div>
                    <p className="text-gray-500">No hay conceptos de pago configurados</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Categorías Presupuesto */}
          {activeTab === 'categorias' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Categorías de Presupuesto</h3>
                <Button
                  onClick={() => {
                    resetCategoriaForm();
                    setShowCreateForm(!showCreateForm);
                  }}
                  variant="primary"
                >
                  {showCreateForm ? 'Cancelar' : '+ Nueva Categoría'}
                </Button>
              </div>

              {/* Formulario de Categoría */}
              {showCreateForm && (
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <h4 className="font-medium text-gray-900 mb-4">
                    {editingItem ? 'Editar' : 'Nueva'} Categoría de Presupuesto
                  </h4>
                  <form onSubmit={handleCreateCategoria} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                      <input
                        type="text"
                        value={categoriaForm.nombre}
                        onChange={(e) => setCategoriaForm({ ...categoriaForm, nombre: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tipo *</label>
                      <select
                        value={categoriaForm.tipo}
                        onChange={(e) => setCategoriaForm({ ...categoriaForm, tipo: e.target.value as 'ingreso' | 'gasto' })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        required
                      >
                        <option value="ingreso">Ingreso</option>
                        <option value="gasto">Gasto</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                      <textarea
                        value={categoriaForm.descripcion}
                        onChange={(e) => setCategoriaForm({ ...categoriaForm, descripcion: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        rows={3}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={categoriaForm.activa}
                          onChange={(e) => setCategoriaForm({ ...categoriaForm, activa: e.target.checked })}
                          className="mr-2"
                        />
                        Activa
                      </label>
                    </div>

                    <div className="md:col-span-2 flex gap-3">
                      <Button type="submit" variant="primary" className="flex-1">
                        {editingItem ? 'Actualizar' : 'Crear'} Categoría
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetCategoriaForm}
                        className="flex-1"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Lista de Categorías */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-green-700 mb-4">💰 Categorías de Ingreso</h4>
                  <div className="space-y-3">
                    {categorias.filter(c => c.tipo === 'ingreso').map((categoria) => (
                      <div key={categoria.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-medium text-gray-900">{categoria.nombre}</h5>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            categoria.activa ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {categoria.activa ? 'Activa' : 'Inactiva'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{categoria.descripcion}</p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => editCategoria(categoria)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteItem('/finance/categorias-presupuesto/', categoria.id, 'categoría')}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            Eliminar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-red-700 mb-4">💸 Categorías de Gasto</h4>
                  <div className="space-y-3">
                    {categorias.filter(c => c.tipo === 'gasto').map((categoria) => (
                      <div key={categoria.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-medium text-gray-900">{categoria.nombre}</h5>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            categoria.activa ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {categoria.activa ? 'Activa' : 'Inactiva'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{categoria.descripcion}</p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => editCategoria(categoria)}
                          >
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteItem('/finance/categorias-presupuesto/', categoria.id, 'categoría')}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            Eliminar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {categorias.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🏷️</div>
                  <p className="text-gray-500">No hay categorías de presupuesto configuradas</p>
                </div>
              )}
            </div>
          )}

          {/* Tab: Presupuesto Anual */}
          {activeTab === 'presupuesto' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Presupuesto Anual</h3>
                <div className="flex gap-3">
                  {presupuestoActual && !presupuestoActual.aprobado && (
                    <Button
                      variant="primary"
                      onClick={() => alert('Funcionalidad por implementar')}
                    >
                      Aprobar Presupuesto
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => alert('Funcionalidad por implementar')}
                  >
                    + Nuevo Presupuesto
                  </Button>
                </div>
              </div>

              {presupuestoActual ? (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">
                      Presupuesto {presupuestoActual.año}
                      {presupuestoActual.aprobado && (
                        <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                          Aprobado
                        </span>
                      )}
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {formatCurrency(presupuestoActual.monto_total_ingresos)}
                        </div>
                        <div className="text-sm text-gray-600">Ingresos Presupuestados</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {formatCurrency(presupuestoActual.monto_total_gastos)}
                        </div>
                        <div className="text-sm text-gray-600">Gastos Presupuestados</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${
                          (presupuestoActual.monto_total_ingresos - presupuestoActual.monto_total_gastos) >= 0 
                            ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatCurrency(presupuestoActual.monto_total_ingresos - presupuestoActual.monto_total_gastos)}
                        </div>
                        <div className="text-sm text-gray-600">Balance Proyectado</div>
                      </div>
                    </div>
                  </div>

                  {/* Detalles del Presupuesto */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h4 className="font-medium text-gray-900">Detalles por Categoría</h4>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Presupuestado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ejecutado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">% Ejecución</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {presupuestoActual.detalles.map((detalle) => {
                            const porcentajeEjecucion = detalle.monto_presupuestado > 0 
                              ? (detalle.monto_ejecutado / detalle.monto_presupuestado) * 100 
                              : 0;
                            
                            return (
                              <tr key={detalle.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">
                                    {detalle.categoria.nombre}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {detalle.descripcion}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    detalle.categoria.tipo === 'ingreso' 
                                      ? 'bg-green-100 text-green-800' 
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {detalle.categoria.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                  {formatCurrency(detalle.monto_presupuestado)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatCurrency(detalle.monto_ejecutado)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="w-full bg-gray-200 rounded-full h-2 mr-3">
                                      <div 
                                        className={`h-2 rounded-full ${
                                          porcentajeEjecucion > 100 ? 'bg-red-500' : 'bg-green-500'
                                        }`}
                                        style={{ width: `${Math.min(porcentajeEjecucion, 100)}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-sm text-gray-900">
                                      {porcentajeEjecucion.toFixed(1)}%
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="text-gray-500 mb-4">No hay presupuesto configurado para el año actual</p>
                  <Button
                    variant="primary"
                    onClick={() => alert('Funcionalidad por implementar')}
                  >
                    Crear Presupuesto
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};