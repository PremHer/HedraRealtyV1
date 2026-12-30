import { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { promotorService } from '../../services/promotorService';
import type { Promotor } from '../../types/promotor';
import { PromotorFormModal } from '../../components/modals/PromotorFormModal';
import { useAuth } from '../../contexts/AuthContext';

const tipoLabels = {
  INDEPENDIENTE: 'Independiente',
  EMPLEADO: 'Empleado',
};

export function PromotoresPage() {
  const { hasPermission } = useAuth();
  const [promotores, setPromotores] = useState<Promotor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPromotor, setSelectedPromotor] = useState<Promotor | undefined>();

  useEffect(() => {
    loadPromotores();
  }, []);

  const loadPromotores = async () => {
    try {
      setLoading(true);
      const data = await promotorService.getAll();
      setPromotores(data);
    } catch (error) {
      console.error('Error loading promotores:', error);
      toast.error('Error al cargar promotores');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedPromotor(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (promotor: Promotor) => {
    setSelectedPromotor(promotor);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este promotor?')) return;

    try {
      await promotorService.delete(id);
      toast.success('Promotor eliminado exitosamente');
      loadPromotores();
    } catch (error: any) {
      console.error('Error deleting promotor:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar promotor');
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promotores</h1>
          <p className="text-gray-600 mt-1">Gestión de promotores de ventas</p>
        </div>
        {hasPermission('users', 'manage') && (
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus className="w-5 h-5" />
            Nuevo Promotor
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando promotores...</div>
        ) : promotores.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No hay promotores registrados
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-cards w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Promotor
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    DNI
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Teléfono
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comisiones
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
                {promotores.map((promotor) => (
                  <tr key={promotor.id} className="hover:bg-gray-50">
                    <td data-label="Promotor" data-cell="title" className="px-4 py-3 text-sm text-gray-900">
                      {promotor.nombres} {promotor.apellidos}
                    </td>
                    <td data-label="Email" className="px-4 py-3 text-sm text-gray-900">
                      {promotor.email || promotor.user?.email || '-'}
                    </td>
                    <td data-label="DNI" className="px-4 py-3 text-sm text-gray-900">
                      {promotor.dni}
                    </td>
                    <td data-label="Tipo" className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          promotor.tipo === 'EMPLEADO'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {tipoLabels[promotor.tipo]}
                      </span>
                    </td>
                    <td data-label="Teléfono" className="px-4 py-3 text-sm text-gray-900">
                      {promotor.telefono || promotor.user?.phone || '-'}
                    </td>
                    <td data-label="Comisiones" className="px-4 py-3 text-sm text-gray-900">
                      {promotor._count?.comisiones || 0}
                    </td>
                    <td data-label="Estado" className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          promotor.activo
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {promotor.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td data-label="Acciones" data-cell="actions" className="px-4 py-3 text-sm">
                      {hasPermission('users', 'manage') && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(promotor)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(promotor.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Promotores</p>
              <p className="text-2xl font-bold text-gray-900">{promotores.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Empleados</p>
              <p className="text-2xl font-bold text-gray-900">
                {promotores.filter((p) => p.tipo === 'EMPLEADO').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Comisiones</p>
              <p className="text-2xl font-bold text-gray-900">
                {promotores.reduce((sum, p) => sum + (p._count?.comisiones || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <PromotorFormModal
          promotor={selectedPromotor}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            loadPromotores();
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
