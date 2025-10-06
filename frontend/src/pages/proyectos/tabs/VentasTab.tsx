import { useState, useEffect } from 'react';
import { Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { ventaService } from '../../../services/ventaService';
import { VentaFormModal } from '../../../components/modals/VentaFormModal';
import { useAuth } from '../../../contexts/AuthContext';
import type { Venta } from '../../../types/venta';

interface VentasTabProps {
  proyectoId: string;
}

export function VentasTab({ proyectoId }: VentasTabProps) {
  const { hasPermission } = useAuth();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<Venta | undefined>();
  const [soloActivos, setSoloActivos] = useState(true);

  useEffect(() => {
    loadVentas();
  }, [proyectoId, soloActivos]);

  const loadVentas = async () => {
    try {
      setLoading(true);
      const data = await ventaService.getAll(proyectoId, soloActivos);
      setVentas(data);
    } catch (error) {
      console.error('Error loading ventas:', error);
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
    if (!confirm(`¿Está seguro de revertir la venta del lote ${venta.lote?.manzana?.codigo}-${venta.lote?.numero}?`)) {
      return;
    }

    try {
      await ventaService.revertir(venta.id);
      toast.success('Venta revertida exitosamente');
      loadVentas();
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Ventas del Proyecto</h3>
          <p className="text-sm text-gray-600 mt-1">
            Gestión de ventas de lotes del proyecto
          </p>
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
      <div className="flex items-center gap-4">
        <div>
          <select
            value={soloActivos ? 'activos' : 'todos'}
            onChange={(e) => setSoloActivos(e.target.value === 'activos')}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="activos">Solo activas</option>
            <option value="todos">Todas (incluye revertidas)</option>
          </select>
        </div>

        <button
          onClick={loadVentas}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-medium">Total Ventas</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">
            {ventas.filter((v) => v.activo).length}
          </p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-600 font-medium">Ventas al Contado</p>
          <p className="text-2xl font-bold text-green-700 mt-1">
            {ventas.filter((v) => v.activo && v.tipo === 'CONTADO').length}
          </p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-sm text-purple-600 font-medium">Ventas Financiadas</p>
          <p className="text-2xl font-bold text-purple-700 mt-1">
            {ventas.filter((v) => v.activo && v.tipo === 'FINANCIADO').length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando ventas...</div>
        ) : ventas.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No se encontraron ventas para este proyecto
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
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
                    Precio Venta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Inicial
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Saldo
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
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {venta.lote?.manzana?.codigo || '-'}-{venta.lote?.numero || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {venta.cliente?.nombres} {venta.cliente?.apellidos}
                    </td>
                    <td className="px-4 py-3 text-sm">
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
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {formatCurrency(venta.precioVenta, venta.moneda)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {venta.inicial ? formatCurrency(venta.inicial, venta.moneda) : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {venta.saldo ? formatCurrency(venta.saldo, venta.moneda) : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {formatDate(venta.fechaVenta)}
                    </td>
                    <td className="px-4 py-3 text-sm">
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
                    <td className="px-4 py-3 text-sm">
                      {venta.activo && hasPermission('ventas', 'delete') && (
                        <button
                          onClick={() => handleRevertir(venta)}
                          className="text-red-600 hover:text-red-800 font-medium"
                          title="Revertir venta"
                        >
                          <AlertCircle className="w-5 h-5" />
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

      {/* Modal */}
      {isModalOpen && (
        <VentaFormModal
          venta={selectedVenta}
          proyectoIdProp={proyectoId}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            loadVentas();
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
