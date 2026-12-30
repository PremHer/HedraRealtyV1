import { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, UserCheck, Filter } from 'lucide-react';
import { clienteService } from '../../services/clienteService';
import { toast } from 'sonner';
import type { Cliente } from '../../types';
import { ClienteFormModal } from '../../components/modals/ClienteFormModal';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types/user';

export function ClientesPage() {
  const { user } = useAuth();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | undefined>(undefined);
  const [filtro, setFiltro] = useState<'todos' | 'prospectos' | 'clientes'>('todos');

  const canDelete = user?.role === UserRole.SUPER_ADMIN || user?.role === UserRole.ADMIN;

  useEffect(() => {
    loadClientes();
  }, [filtro]);

  const loadClientes = async () => {
    try {
      setIsLoading(true);
      const esProspecto = filtro === 'prospectos' ? true : filtro === 'clientes' ? false : undefined;
      const data = await clienteService.getAll(esProspecto);
      setClientes(data);
    } catch (error: any) {
      console.error('Error loading clientes:', error);
      toast.error(error.response?.data?.message || 'Error al cargar clientes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este cliente?')) return;

    try {
      await clienteService.delete(id);
      toast.success('Cliente eliminado exitosamente');
      loadClientes();
    } catch (error: any) {
      console.error('Error deleting cliente:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar cliente');
    }
  };

  const handleConvertir = async (id: string) => {
    if (!confirm('¿Convertir este prospecto a cliente?')) return;

    try {
      await clienteService.convertirACliente(id);
      toast.success('Prospecto convertido a cliente exitosamente');
      loadClientes();
    } catch (error: any) {
      console.error('Error converting prospecto:', error);
      toast.error(error.response?.data?.message || 'Error al convertir prospecto');
    }
  };

  const handleOpenModal = (cliente?: Cliente) => {
    setSelectedCliente(cliente);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCliente(undefined);
  };

  const handleSuccess = () => {
    loadClientes();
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
              <Users className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              <Plus className="w-5 h-5" />
              Nuevo Cliente
            </button>
          </div>

          {/* Filtros */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <Filter className="hidden sm:block flex-shrink-0 w-5 h-5 text-gray-500" />
            <button
              onClick={() => setFiltro('todos')}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg transition ${
                filtro === 'todos'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFiltro('prospectos')}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg transition ${
                filtro === 'prospectos'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Prospectos
            </button>
            <button
              onClick={() => setFiltro('clientes')}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg transition ${
                filtro === 'clientes'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Clientes
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {clientes.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-6 sm:p-12 text-center">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay clientes registrados
            </h3>
            <p className="text-gray-600">Comienza agregando tu primer cliente</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="table-cards min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Documento
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contacto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Canal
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
                  {clientes.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-gray-50">
                      <td data-label="Cliente" data-cell="title" className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-primary-600 font-medium">
                              {cliente.nombres[0]}
                              {cliente.apellidos[0]}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {cliente.nombres} {cliente.apellidos}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Documento" className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{cliente.tipoDocumento}</div>
                        <div className="text-sm text-gray-500">{cliente.numeroDocumento}</div>
                      </td>
                      <td data-label="Contacto" className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{cliente.email || '-'}</div>
                        <div className="text-sm text-gray-500">{cliente.telefono || '-'}</div>
                      </td>
                      <td data-label="Canal" className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{cliente.canalCaptacion || '-'}</div>
                      </td>
                      <td data-label="Estado" className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            cliente.esProspecto
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {cliente.esProspecto ? 'Prospecto' : 'Cliente'}
                        </span>
                      </td>
                      <td data-label="Acciones" data-cell="actions" className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {cliente.esProspecto && (
                            <button
                              onClick={() => handleConvertir(cliente.id)}
                              className="text-green-600 hover:text-green-700 p-2 hover:bg-green-50 rounded"
                              title="Convertir a Cliente"
                            >
                              <UserCheck className="w-5 h-5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenModal(cliente)}
                            className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded"
                            title="Editar"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(cliente.id)}
                              className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                              title="Eliminar"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      <ClienteFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
        cliente={selectedCliente}
      />
    </div>
  );
}
