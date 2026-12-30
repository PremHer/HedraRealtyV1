import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, Plus, Trash2, MapPin, Edit } from 'lucide-react';
import { proyectoService } from '../../services/proyectoService';
import { toast } from 'sonner';
import type { Proyecto } from '../../types';
import { ProyectoFormModal } from '../../components/modals/ProyectoFormModal';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/user';

const statusLabels = {
  PLANIFICACION: 'Planificacion',
  EN_EJECUCION: 'En Ejecucion',
  FINALIZADO: 'Finalizado',
  SUSPENDIDO: 'Suspendido',
};

const statusColors = {
  PLANIFICACION: 'bg-blue-100 text-blue-800',
  EN_EJECUCION: 'bg-green-100 text-green-800',
  FINALIZADO: 'bg-gray-100 text-gray-800',
  SUSPENDIDO: 'bg-red-100 text-red-800',
};

export function ProyectosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProyecto, setSelectedProyecto] = useState<Proyecto | undefined>(undefined);

  // Funcion para verificar si el usuario puede editar/eliminar un proyecto
  const canManageProyecto = (proyecto: Proyecto) => {
    if (!user) return false;

    // SUPER_ADMIN y ADMIN pueden hacer todo
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN) {
      return true;
    }

    // REPRESENTANTE_LEGAL solo puede gestionar proyectos de sus empresas
    if (user.role === UserRole.REPRESENTANTE_LEGAL && proyecto.empresa) {
      return proyecto.empresa.representanteLegalId === user.id;
    }

    return false;
  };

  useEffect(() => {
    loadProyectos();
  }, []);

  const loadProyectos = async () => {
    try {
      setIsLoading(true);
      const data = await proyectoService.getAll();
      setProyectos(data);
    } catch (error: any) {
      console.error('Error loading proyectos:', error);
      toast.error(error.response?.data?.message || 'Error al cargar proyectos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Estas seguro de eliminar este proyecto?')) return;

    try {
      await proyectoService.delete(id);
      toast.success('Proyecto eliminado exitosamente');
      loadProyectos();
    } catch (error: any) {
      console.error('Error deleting proyecto:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar proyecto');
    }
  };

  const handleOpenModal = (proyecto?: Proyecto) => {
    setSelectedProyecto(proyecto);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProyecto(undefined);
  };

  const handleSuccess = () => {
    loadProyectos();
  };

  if (isLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FolderKanban className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              <Plus className="w-5 h-5" />
              Nuevo Proyecto
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {proyectos.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-6 sm:p-12 text-center">
            <FolderKanban className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay proyectos registrados
            </h3>
            <p className="text-gray-600">
              Comienza creando tu primer proyecto
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {proyectos.map((proyecto) => (
              <div
                key={proyecto.id}
                className="bg-white rounded-lg shadow-sm p-4 sm:p-6 hover:shadow-md transition cursor-pointer"
                onClick={() => navigate(`/proyectos/${proyecto.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="min-w-0 break-words text-lg font-semibold text-gray-900">
                        {proyecto.nombre}
                      </h3>
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          statusColors[proyecto.status]
                        }`}
                      >
                        {statusLabels[proyecto.status]}
                      </span>
                    </div>
                    {proyecto.empresa && (
                      <p className="text-sm text-gray-600">
                        {proyecto.empresa.razonSocial}
                      </p>
                    )}
                  </div>
                  {canManageProyecto(proyecto) && (
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleOpenModal(proyecto)}
                        className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded"
                        title="Editar"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(proyecto.id)}
                        className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                        title="Eliminar"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>

                {proyecto.descripcion && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {proyecto.descripcion}
                  </p>
                )}

                {proyecto.direccion && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span className="line-clamp-1">{proyecto.direccion}</span>
                  </div>
                )}

                <div className="border-t pt-4 mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Avance Documentacion:</span>
                    <span className="font-medium">{proyecto.avanceDocumentacion}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${proyecto.avanceDocumentacion}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Avance Ejecucion:</span>
                    <span className="font-medium">{proyecto.avanceEjecucion}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all"
                      style={{ width: `${proyecto.avanceEjecucion}%` }}
                    ></div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                  <span>
                    {proyecto._count?.manzanas || 0} manzanas
                  </span>
                  <span>
                    {proyecto._count?.ventas || 0} ventas
                  </span>
                  <span>
                    {proyecto.servicios?.length || 0} servicios
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      <ProyectoFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
        proyecto={selectedProyecto}
      />
    </div>
  );
}



