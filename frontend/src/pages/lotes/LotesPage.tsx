import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { loteService } from '../../services/loteService';
import type { Lote, UnitStatus } from '../../types/lote';
import { LoteFormModal } from '../../components/modals/LoteFormModal';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/user';

export function LotesPage() {
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLote, setSelectedLote] = useState<Lote | null>(null);
  const [filtroStatus, setFiltroStatus] = useState<string>('');
  const { user } = useAuth();

  const canManage =
    user?.role === UserRole.SUPER_ADMIN ||
    user?.role === UserRole.ADMIN ||
    user?.role === UserRole.REPRESENTANTE_LEGAL ||
    user?.role === UserRole.GERENTE;

  const canDelete =
    user?.role === UserRole.SUPER_ADMIN || user?.role === UserRole.ADMIN;

  const loadLotes = async () => {
    try {
      setIsLoading(true);
      const data = await loteService.getAll(
        undefined,
        undefined,
        filtroStatus || undefined,
      );
      setLotes(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al cargar lotes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLotes();
  }, [filtroStatus]);

  const handleOpenModal = (lote?: Lote) => {
    setSelectedLote(lote || null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedLote(null);
  };

  const handleSuccess = () => {
    loadLotes();
    handleCloseModal();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar este lote?')) return;

    try {
      await loteService.delete(id);
      toast.success('Lote eliminado exitosamente');
      loadLotes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al eliminar lote');
    }
  };

  const getStatusBadge = (status: UnitStatus) => {
    const styles: Record<UnitStatus, string> = {
      DISPONIBLE: 'bg-green-100 text-green-700',
      SEPARADO: 'bg-purple-100 text-purple-700',
      VENDIDO: 'bg-blue-100 text-blue-700',
      REVERTIDO: 'bg-red-100 text-red-700',
    };

    const labels: Record<UnitStatus, string> = {
      DISPONIBLE: 'Disponible',
      SEPARADO: 'Separado',
      VENDIDO: 'Vendido',
      REVERTIDO: 'Revertido',
    };

    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}
      >
        {labels[status]}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Lotes</h1>
          <p className="text-gray-600 mt-1">Gestión de inventario de lotes</p>
        </div>
        {canManage && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus className="w-5 h-5" />
            Nuevo Lote
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <label className="text-sm font-medium text-gray-700">
            Filtrar por estado:
          </label>
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">Todos</option>
            <option value="DISPONIBLE">Disponible</option>
            <option value="RESERVADO">Reservado</option>
            <option value="VENDIDO">Vendido</option>
            <option value="REVERTIDO">Revertido</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-cards w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Proyecto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Manzana
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lote
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Área (m²)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Precio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No hay lotes registrados
                  </td>
                </tr>
              ) : (
                lotes.map((lote) => (
                  <tr key={lote.id} className="hover:bg-gray-50">
                    <td data-label="Proyecto" className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {lote.manzana?.proyecto?.nombre || '-'}
                      </div>
                    </td>
                    <td data-label="Manzana" className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {lote.manzana?.codigo} - {lote.manzana?.nombre}
                      </div>
                    </td>
                    <td data-label="Lote" data-cell="title" className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {lote.numero}
                      </div>
                    </td>
                    <td data-label="Área (m²)" className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {lote.area.toFixed(2)}
                      </div>
                    </td>
                    <td data-label="Precio" className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        S/ {lote.precio.toLocaleString()}
                      </div>
                    </td>
                    <td data-label="Estado" className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(lote.status)}
                    </td>
                    <td data-label="Acciones" data-cell="actions" className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {canManage || canDelete ? (
                        <div className="flex items-center justify-end gap-2">
                          {lote.ubicacion && (
                            <button
                              className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded"
                              title="Ver ubicación"
                            >
                              <MapPin className="w-5 h-5" />
                            </button>
                          )}
                          {canManage && (
                            <button
                              onClick={() => handleOpenModal(lote)}
                              className="text-primary-600 hover:text-primary-700 p-2 hover:bg-primary-50 rounded"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(lote.id)}
                              className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Sin permisos</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <LoteFormModal
          lote={selectedLote}
          onClose={handleCloseModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
