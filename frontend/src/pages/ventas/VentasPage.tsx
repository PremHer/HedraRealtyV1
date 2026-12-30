import { useState, useEffect } from 'react';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { ventaService } from '../../services/ventaService';
import { proyectoService } from '../../services/proyectoService';
import type { Venta, Proyecto } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { VentaFormModal } from '../../components/modals/VentaFormModal';

export function VentasPage() {
  const { hasPermission } = useAuth();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<Venta | undefined>();

  // Filters
  const [selectedProyecto, setSelectedProyecto] = useState<string>('');
  const [soloActivos, setSoloActivos] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedProyecto, soloActivos]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ventasData, proyectosData] = await Promise.all([
        ventaService.getAll(selectedProyecto || undefined, soloActivos),
        proyectoService.getAll(),
      ]);
      setVentas(ventasData);
      setProyectos(proyectosData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Error al cargar las ventas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVenta = () => {
    setSelectedVenta(undefined);
    setIsModalOpen(true);
  };

  const handleRevertir = async (venta: Venta) => {
    if (!confirm(`Estas seguro de revertir la venta del lote ${venta.lote?.manzana?.codigo}-${venta.lote?.numero}?`)) {
      return;
    }

    try {
      await ventaService.revertir(venta.id);
      toast.success('Venta revertida exitosamente');
      loadData();
    } catch (error: any) {
      console.error('Error reverting sale:', error);
      toast.error(error.response?.data?.message || 'Error al revertir la venta');
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currency === 'PEN' ? 'S/' : '$';
    return `${symbol} ${amount.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ventas</h1>
          <p className="text-gray-600 mt-1">Gestion de ventas de lotes</p>
        </div>
        {hasPermission('ventas', 'create') && (
          <button
            onClick={handleCreateVenta}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus className="w-5 h-5" />
            Nueva Venta
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Proyecto
            </label>
            <select
              value={selectedProyecto}
              onChange={(e) => setSelectedProyecto(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todos los proyectos</option>
              {proyectos.map((proyecto) => (
                <option key={proyecto.id} value={proyecto.id}>
                  {proyecto.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado
            </label>
            <select
              value={soloActivos ? 'activos' : 'todos'}
              onChange={(e) => setSoloActivos(e.target.value === 'activos')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="activos">Solo activas</option>
              <option value="todos">Todas (incluye revertidas)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={loadData}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              <RefreshCw className="w-4 h-4" />
              Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando ventas...</div>
        ) : ventas.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No se encontraron ventas
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-cards w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Proyecto
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lote
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Precio Lote
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descuento
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Precio Venta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {ventas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-gray-50">
                    <td data-label="Proyecto" className="px-4 py-3 text-sm text-gray-900">
                      {venta.proyecto?.nombre || '-'}
                    </td>
                    <td data-label="Lote" className="px-4 py-3 text-sm text-gray-900">
                      {venta.lote?.manzana?.codigo || '-'}-{venta.lote?.numero || '-'}
                    </td>
                    <td data-label="Cliente" data-cell="title" className="px-4 py-3 text-sm text-gray-900">
                      {venta.cliente?.nombres} {venta.cliente?.apellidos}
                    </td>
                    <td data-label="Tipo" className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          venta.tipo === 'CONTADO'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {venta.tipo}
                      </span>
                    </td>
                    <td data-label="Precio Lote" className="px-4 py-3 text-sm text-gray-900">
                      {formatCurrency(venta.precioLote, venta.moneda)}
                    </td>
                    <td data-label="Descuento" className="px-4 py-3 text-sm text-gray-900">
                      {formatCurrency(venta.descuento || 0, venta.moneda)}
                    </td>
                    <td data-label="Precio Venta" className="px-4 py-3 text-sm text-gray-900">
                      {formatCurrency(venta.precioVenta, venta.moneda)}
                    </td>
                    <td data-label="Fecha" className="px-4 py-3 text-sm text-gray-900">
                      {formatDate(venta.fechaVenta)}
                    </td>
                    <td data-label="Estado" className="px-4 py-3 text-sm">
                      {venta.activo ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Activa
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Revertida
                        </span>
                      )}
                    </td>
                    <td data-label="Acciones" data-cell="actions" className="px-4 py-3 text-sm">
                      {venta.activo && hasPermission('ventas', 'delete') && (
                        <button
                          onClick={() => handleRevertir(venta)}
                          className="inline-flex items-center gap-1 px-2 lg:px-0 text-red-600 hover:text-red-800 font-medium"
                          title="Revertir venta"
                        >
                          <AlertCircle className="w-5 h-5" />
                          <span className="lg:hidden">Revertir</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-[repeat(3,minmax(min-content,1fr))] gap-2 sm:gap-4">
        <div className="bg-white rounded-lg shadow-sm flex flex-col justify-between border border-gray-200 p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-gray-600">Total Ventas</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {ventas.filter((v) => v.activo).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm flex flex-col justify-between border border-gray-200 p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-gray-600">Ventas al Contado</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {ventas.filter((v) => v.activo && v.tipo === 'CONTADO').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm flex flex-col justify-between border border-gray-200 p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-gray-600">Ventas Financiadas</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {ventas.filter((v) => v.activo && v.tipo === 'FINANCIADO').length}
          </p>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <VentaFormModal
          venta={selectedVenta}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            loadData();
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}




