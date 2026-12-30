import { useState, useEffect } from 'react';
import { Building2, Plus, Trash2, Users, Edit, MapPin, Phone, Mail } from 'lucide-react';
import { empresaService } from '../../services/empresaService';
import { toast } from 'sonner';
import type { Empresa } from '../../types';
import { EmpresaFormModal } from '../../components/modals/EmpresaFormModal';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/user';

export function EmpresasPage() {
  const { user } = useAuth();
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | undefined>(undefined);

  // Funcion para verificar si el usuario puede editar/eliminar una empresa
  const canManageEmpresa = (empresa: Empresa) => {
    if (!user) return false;

    // SUPER_ADMIN y ADMIN pueden hacer todo
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN) {
      return true;
    }

    // REPRESENTANTE_LEGAL solo puede gestionar sus empresas
    if (user.role === UserRole.REPRESENTANTE_LEGAL) {
      return empresa.representanteLegalId === user.id;
    }

    return false;
  };

  useEffect(() => {
    loadEmpresas();
  }, []);

  const loadEmpresas = async () => {
    try {
      setIsLoading(true);
      const data = await empresaService.getAll();
      setEmpresas(data);
    } catch (error: any) {
      console.error('Error loading empresas:', error);
      toast.error(error.response?.data?.message || 'Error al cargar empresas');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Estas seguro de eliminar esta empresa?')) return;

    try {
      await empresaService.delete(id);
      toast.success('Empresa eliminada exitosamente');
      loadEmpresas();
    } catch (error: any) {
      console.error('Error deleting empresa:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar empresa');
    }
  };

  const handleOpenModal = (empresa?: Empresa) => {
    setSelectedEmpresa(empresa);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedEmpresa(undefined);
  };

  const handleSuccess = () => {
    loadEmpresas();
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
              <Building2 className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-900">Empresas</h1>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              <Plus className="w-5 h-5" />
              Nueva Empresa
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {empresas.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-6 sm:p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay empresas registradas
            </h3>
            <p className="text-gray-600">
              Comienza creando tu primera empresa
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {empresas.map((empresa) => (
              <div
                key={empresa.id}
                className="bg-white rounded-lg shadow-sm p-4 sm:p-6 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 break-words">
                      {empresa.razonSocial}
                    </h3>
                    <p className="text-sm text-gray-600">RUC: {empresa.ruc}</p>
                  </div>
                  {canManageEmpresa(empresa) && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenModal(empresa)}
                        className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded"
                        title="Editar"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(empresa.id)}
                        className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                        title="Eliminar"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>

                {empresa.direccion && (
                  <p className="flex items-start gap-2 text-sm text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span className="min-w-0 break-words">{empresa.direccion}</span>
                  </p>
                )}

                {empresa.telefono && (
                  <p className="flex items-start gap-2 text-sm text-gray-600 mb-2">
                    <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <a href={`tel:${empresa.telefono}`}>{empresa.telefono}</a>
                  </p>
                )}

                {empresa.email && (
                  <p className="flex items-start gap-2 text-sm text-gray-600 mb-4">
                    <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <a href={`mailto:${empresa.email}`} className="min-w-0 break-all">{empresa.email}</a>
                  </p>
                )}

                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{empresa.socios?.length || 0} socios</span>
                    </div>
                    <div className="text-gray-600">
                      {empresa._count?.proyectos || 0} proyectos
                    </div>
                  </div>

                  {empresa.representanteLegal && (
                    <div className="mt-3 text-xs text-gray-500">
                      Rep. Legal: {empresa.representanteLegal.firstName}{' '}
                      {empresa.representanteLegal.lastName}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      <EmpresaFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
        empresa={selectedEmpresa}
      />
    </div>
  );
}



