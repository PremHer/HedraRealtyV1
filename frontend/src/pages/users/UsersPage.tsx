import { useState, useEffect } from 'react';
import { Users as UsersIcon, Plus, Edit, Trash2, UserCheck, UserX, ShieldAlert } from 'lucide-react';
import { userService } from '../../services/userService';
import { toast } from 'sonner';
import type { User } from '../../types';
import { UserRole, UserStatus } from '../../types/user';
import { UserFormModal } from '../../components/modals/UserFormModal';
import { useAuth } from '../../contexts/AuthContext';

const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Administrador',
  REPRESENTANTE_LEGAL: 'Representante Legal',
  GERENTE: 'Gerente',
  VENDEDOR: 'Vendedor',
  PROMOTOR: 'Promotor',
  CAJERO: 'Cajero',
  CONTADOR: 'Contador',
  VISOR: 'Visor',
};

const roleColors: Record<UserRole, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-800',
  ADMIN: 'bg-blue-100 text-blue-800',
  REPRESENTANTE_LEGAL: 'bg-indigo-100 text-indigo-800',
  GERENTE: 'bg-green-100 text-green-800',
  VENDEDOR: 'bg-orange-100 text-orange-800',
  PROMOTOR: 'bg-teal-100 text-teal-800',
  CAJERO: 'bg-yellow-100 text-yellow-800',
  CONTADOR: 'bg-pink-100 text-pink-800',
  VISOR: 'bg-gray-100 text-gray-800',
};

const statusLabels: Record<UserStatus, string> = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  SUSPENDED: 'Suspendido',
};

export function UsersPage() {
  const { hasPermission, isLoading: authLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const canReadUsers = hasPermission('users', 'read');
  const canManageUsers = hasPermission('users', 'manage');

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!canReadUsers) {
      setIsLoading(false);
      setUsers([]);
      setErrorMessage('No tienes permisos para visualizar esta seccion.');
      return;
    }

    loadUsers();
  }, [authLoading, canReadUsers]);

  const loadUsers = async () => {
    if (!canReadUsers) return;

    try {
      setIsLoading(true);
      setErrorMessage(null);
      const data = await userService.getAll();
      setUsers(data);
    } catch (error: any) {
      console.error('Error loading users:', error);
      if (error.response?.status === 403) {
        setErrorMessage('No tienes permisos para visualizar esta seccion.');
      } else {
        toast.error(error.response?.data?.message || 'Error al cargar usuarios');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Estas seguro de eliminar este usuario?')) return;

    try {
      await userService.delete(id);
      toast.success('Usuario eliminado exitosamente');
      loadUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.message || 'Error al eliminar usuario');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: UserStatus) => {
    try {
      const newStatus = currentStatus === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE;
      await userService.toggleStatus(id, newStatus);
      toast.success(
        newStatus === UserStatus.ACTIVE ? 'Usuario activado exitosamente' : 'Usuario desactivado exitosamente'
      );
      loadUsers();
    } catch (error: any) {
      console.error('Error toggling user status:', error);
      toast.error(error.response?.data?.message || 'Error al cambiar estado del usuario');
    }
  };

  const handleOpenModal = (user?: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedUser(undefined);
  };

  const handleSuccess = () => {
    loadUsers();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <ShieldAlert className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Acceso restringido</h2>
        <p className="text-gray-600 max-w-md">{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UsersIcon className="w-8 h-8 text-primary-600" />
              <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
            </div>
            {canManageUsers && (
              <button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                <Plus className="w-5 h-5" />
                Nuevo Usuario
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {users.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <UsersIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay usuarios registrados
            </h3>
            <p className="text-gray-600">Comienza creando tu primer usuario</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rol
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      DNI
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Telefono
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fecha Nac.
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sexo
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-primary-600 font-medium">
                              {user.firstName[0]}
                              {user.lastName[0]}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.firstName} {user.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            roleColors[user.role]
                          }`}
                        >
                          {roleLabels[user.role]}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            user.status === UserStatus.ACTIVE
                              ? 'bg-green-100 text-green-800'
                              : user.status === UserStatus.SUSPENDED
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {statusLabels[user.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.dni || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.phone || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {user.birthDate ? new Date(user.birthDate).toLocaleDateString('es-PE') : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.gender || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {canManageUsers ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleStatus(user.id, user.status)}
                              className={`p-2 rounded ${
                                user.status === UserStatus.ACTIVE
                                  ? 'text-orange-600 hover:text-orange-700 hover:bg-orange-50'
                                  : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                              }`}
                              title={user.status === UserStatus.ACTIVE ? 'Desactivar' : 'Activar'}
                            >
                              {user.status === UserStatus.ACTIVE ? (
                                <UserX className="w-5 h-5" />
                              ) : (
                                <UserCheck className="w-5 h-5" />
                              )}
                            </button>
                            <button
                              onClick={() => handleOpenModal(user)}
                              className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded"
                              title="Editar"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded"
                              title="Eliminar"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">Sin permisos</span>
                        )}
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
      <UserFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
        user={selectedUser}
      />
    </div>
  );
}











