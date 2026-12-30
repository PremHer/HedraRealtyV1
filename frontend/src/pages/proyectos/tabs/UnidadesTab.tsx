import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, ChevronDown, ChevronRight, Grid3x3 } from 'lucide-react';
import { toast } from 'sonner';
import { manzanaService } from '../../../services/manzanaService';
import { loteService } from '../../../services/loteService';
import type { Manzana, Lote, UnitStatus } from '../../../types/lote';
import { ManzanaFormModal } from '../../../components/modals/ManzanaFormModal';
import { LoteFormModal } from '../../../components/modals/LoteFormModal';
import { useAuth } from '../../../contexts/AuthContext';
import { UserRole } from '../../../types/user';

interface UnidadesTabProps {
  proyectoId: string;
}

export function UnidadesTab({ proyectoId }: UnidadesTabProps) {
  const [manzanas, setManzanas] = useState<Manzana[]>([]);
  const [lotesByManzana, setLotesByManzana] = useState<Record<string, Lote[]>>({});
  const [expandedManzanas, setExpandedManzanas] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isManzanaModalOpen, setIsManzanaModalOpen] = useState(false);
  const [isLoteModalOpen, setIsLoteModalOpen] = useState(false);
  const [selectedManzana, setSelectedManzana] = useState<Manzana | null>(null);
  const [selectedLote, setSelectedLote] = useState<Lote | null>(null);
  const [selectedManzanaForLote, setSelectedManzanaForLote] = useState<string | null>(null);
  const { user } = useAuth();

  const canManage =
    user?.role === UserRole.SUPER_ADMIN ||
    user?.role === UserRole.ADMIN ||
    user?.role === UserRole.REPRESENTANTE_LEGAL ||
    user?.role === UserRole.GERENTE;

  const canDelete =
    user?.role === UserRole.SUPER_ADMIN || user?.role === UserRole.ADMIN;

  useEffect(() => {
    loadManzanas();
  }, [proyectoId]);

  const loadManzanas = async () => {
    try {
      setIsLoading(true);
      const data = await manzanaService.getAll(proyectoId);
      setManzanas(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al cargar manzanas');
    } finally {
      setIsLoading(false);
    }
  };

  const loadLotesByManzana = async (manzanaId: string) => {
    try {
      const data = await loteService.getAll(undefined, manzanaId);
      setLotesByManzana((prev) => ({ ...prev, [manzanaId]: data }));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al cargar lotes');
    }
  };

  const toggleManzana = (manzanaId: string) => {
    const newExpanded = new Set(expandedManzanas);
    if (newExpanded.has(manzanaId)) {
      newExpanded.delete(manzanaId);
    } else {
      newExpanded.add(manzanaId);
      if (!lotesByManzana[manzanaId]) {
        loadLotesByManzana(manzanaId);
      }
    }
    setExpandedManzanas(newExpanded);
  };

  const handleOpenManzanaModal = (manzana?: Manzana) => {
    setSelectedManzana(manzana || null);
    setIsManzanaModalOpen(true);
  };

  const handleCloseManzanaModal = () => {
    setIsManzanaModalOpen(false);
    setSelectedManzana(null);
  };

  const handleManzanaSuccess = () => {
    loadManzanas();
    handleCloseManzanaModal();
  };

  const handleOpenLoteModal = (manzanaId: string, lote?: Lote) => {
    setSelectedManzanaForLote(manzanaId);
    setSelectedLote(lote || null);
    setIsLoteModalOpen(true);
  };

  const handleCloseLoteModal = () => {
    setIsLoteModalOpen(false);
    setSelectedLote(null);
    setSelectedManzanaForLote(null);
  };

  const handleLoteSuccess = () => {
    if (selectedManzanaForLote) {
      loadLotesByManzana(selectedManzanaForLote);
    }
    handleCloseLoteModal();
  };

  const handleDeleteManzana = async (id: string) => {
    if (!confirm('¿Está seguro de eliminar esta manzana?')) return;

    try {
      await manzanaService.delete(id);
      toast.success('Manzana eliminada exitosamente');
      loadManzanas();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al eliminar manzana');
    }
  };

  const handleDeleteLote = async (id: string, manzanaId: string) => {
    if (!confirm('¿Está seguro de eliminar este lote?')) return;

    try {
      await loteService.delete(id);
      toast.success('Lote eliminado exitosamente');
      loadLotesByManzana(manzanaId);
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
      <div className="p-6 flex items-center justify-center">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Manzanas y Lotes</h3>
          <p className="text-sm text-gray-600 mt-1">
            Gestiona el inventario de unidades del proyecto
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => handleOpenManzanaModal()}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus className="w-5 h-5" />
            Nueva Manzana
          </button>
        )}
      </div>

      {/* Manzanas List */}
      <div className="space-y-3">
        {manzanas.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No hay manzanas registradas
          </div>
        ) : (
          manzanas.map((manzana) => (
            <div key={manzana.id} className="border border-gray-200 rounded-lg overflow-hidden">
              {/* Manzana Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 sm:p-4 bg-gray-50">
                <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => toggleManzana(manzana.id)}
                    aria-expanded={expandedManzanas.has(manzana.id)}
                    aria-label={`Ver lotes de la manzana ${manzana.codigo}`}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {expandedManzanas.has(manzana.id) ? (
                      <ChevronDown className="w-5 h-5" />
                    ) : (
                      <ChevronRight className="w-5 h-5" />
                    )}
                  </button>
                  <Grid3x3 className="hidden sm:block flex-shrink-0 w-5 h-5 text-gray-400" />
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Manzana {manzana.codigo} - {manzana.nombre}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {lotesByManzana[manzana.id]?.length || 0} lotes
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  {canManage && (
                    <button
                      onClick={() => handleOpenLoteModal(manzana.id)}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm bg-primary-50 text-primary-600 rounded hover:bg-primary-100 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Lote
                    </button>
                  )}
                  {canManage && (
                    <button
                      onClick={() => handleOpenManzanaModal(manzana)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded transition"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDeleteManzana(manzana.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Lotes Table */}
              {expandedManzanas.has(manzana.id) && (
                <div className="border-t border-gray-200">
                  {!lotesByManzana[manzana.id] ? (
                    <div className="p-4 text-center text-gray-500">Cargando lotes...</div>
                  ) : lotesByManzana[manzana.id].length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      No hay lotes en esta manzana
                    </div>
                  ) : (
                    <table className="table-cards w-full">
                      <thead className="bg-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Lote
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Área (m²)
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Precio
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            Estado
                          </th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                            Acciones
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {lotesByManzana[manzana.id].map((lote) => (
                          <tr key={lote.id} className="hover:bg-gray-50">
                            <td data-label="Lote" data-cell="title" className="px-4 py-3 text-sm font-medium text-gray-900">
                              {lote.numero}
                            </td>
                            <td data-label="Área (m²)" className="px-4 py-3 text-sm text-gray-900">
                              {lote.area.toFixed(2)}
                            </td>
                            <td data-label="Precio" className="px-4 py-3 text-sm text-gray-900">
                              S/ {lote.precio.toLocaleString()}
                            </td>
                            <td data-label="Estado" className="px-4 py-3">
                              {getStatusBadge(lote.status)}
                            </td>
                            <td data-label="Acciones" data-cell="actions" className="px-4 py-3 text-right">
                              {canManage || canDelete ? (
                                <div className="flex items-center justify-end gap-2">
                                  {canManage && (
                                    <button
                                      onClick={() => handleOpenLoteModal(manzana.id, lote)}
                                      className="text-primary-600 hover:text-primary-700 p-1"
                                    >
                                      <Edit className="w-4 h-4" />
                                    </button>
                                  )}
                                  {canDelete && (
                                    <button
                                      onClick={() => handleDeleteLote(lote.id, manzana.id)}
                                      className="text-red-600 hover:text-red-700 p-1"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-gray-400">Sin permisos</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modals */}
      {isManzanaModalOpen && (
        <ManzanaFormModal
          manzana={selectedManzana}
          proyectoId={proyectoId}
          existingManzanas={manzanas}
          onClose={handleCloseManzanaModal}
          onSuccess={handleManzanaSuccess}
        />
      )}

      {isLoteModalOpen && (
        <LoteFormModal
          lote={selectedLote}
          manzanaId={selectedManzanaForLote}
          onClose={handleCloseLoteModal}
          onSuccess={handleLoteSuccess}
        />
      )}
    </div>
  );
}
