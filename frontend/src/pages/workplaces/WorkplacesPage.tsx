import { useState, useEffect } from 'react';
import { Building2, Plus, Edit, Trash2, MapPin, Users, Radio, Globe } from 'lucide-react';
import { workplaceService } from '../../services/workplaceService';
import { WorkplaceFormModal } from '../../components/modals/WorkplaceFormModal';
import { toast } from 'sonner';
import type { Workplace } from '../../types';

export function WorkplacesPage() {
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWorkplace, setSelectedWorkplace] = useState<Workplace | null>(null);

  const loadWorkplaces = async () => {
    try {
      setIsLoading(true);
      const data = await workplaceService.getAll();
      setWorkplaces(data);
    } catch (error: any) {
      console.error('Error cargando sedes:', error);
      toast.error('Error al cargar las sedes de trabajo');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWorkplaces();
  }, []);

  const handleOpenModal = (workplace?: Workplace) => {
    setSelectedWorkplace(workplace || null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, nombre: string) => {
    if (!confirm(`¿Estás seguro de eliminar la sede "${nombre}"? Los usuarios asociados perderán su sede asignada.`)) {
      return;
    }

    try {
      await workplaceService.delete(id);
      toast.success('Sede de trabajo eliminada');
      loadWorkplaces();
    } catch (error: any) {
      console.error('Error eliminando sede:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar sede');
    }
  };

  return (
    <div className="min-h-full bg-gray-50/50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100">
                <Building2 className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Sedes y Lugares de Trabajo</h1>
                <p className="text-sm text-gray-500">
                  Configura oficinas centrales, sucursales y casetas de venta con geocercas GPS
                </p>
              </div>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition shadow-sm shadow-primary-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Sede de Trabajo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6">
        {isLoading ? (
          <div className="bg-white rounded-2xl p-6 sm:p-12 text-center text-gray-500 shadow-sm border border-gray-200">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-3"></div>
            <p className="text-sm">Cargando sedes de trabajo...</p>
          </div>
        ) : workplaces.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 sm:p-12 text-center shadow-sm border border-gray-200 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">No hay sedes de trabajo registradas</h3>
            <p className="text-sm text-gray-500 mt-1 mb-6">
              Crea tu primera sede (oficina principal o caseta) para empezar a auditar la asistencia y geolocalización de tus colaboradores.
            </p>
            <button
              onClick={() => handleOpenModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Primera Sede</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {workplaces.map((wp) => (
              <div
                key={wp.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-4 sm:p-6 flex flex-col justify-between hover:shadow-md transition group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 bg-primary-50 rounded-xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">{wp.nombre}</h3>
                        {wp.codigo && (
                          <span className="text-xs font-mono text-gray-400 font-semibold uppercase">
                            {wp.codigo}
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                        wp.esActivo
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-gray-100 text-gray-600 border-gray-200'
                      }`}
                    >
                      {wp.esActivo ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>

                  <div className="space-y-2.5 text-xs text-gray-600 mt-4">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-800 leading-snug">{wp.direccion}</p>
                    </div>

                    {wp.referencia && (
                      <p className="text-gray-400 italic pl-6">{wp.referencia}</p>
                    )}

                    <div className="flex items-center gap-2 pl-6">
                      <Radio className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        Geocerca: <strong className="text-gray-900">{wp.radioMetros} metros</strong> de radio
                      </span>
                    </div>

                    {wp.ipsAutorizadas && (
                      <div className="flex items-center gap-2 pl-6 min-w-0">
                        <Globe className="flex-shrink-0 w-3.5 h-3.5 text-blue-600" />
                        <span className="min-w-0 break-words lg:truncate" title={wp.ipsAutorizadas}>
                          IPs: <code className="font-mono text-gray-800">{wp.ipsAutorizadas}</code>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span>
                      <strong>{wp._count?.users || 0}</strong> usuarios asignados
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenModal(wp)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Editar sede"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(wp.id, wp.nombre)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Eliminar sede"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      <WorkplaceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadWorkplaces}
        workplace={selectedWorkplace}
      />
    </div>
  );
}
