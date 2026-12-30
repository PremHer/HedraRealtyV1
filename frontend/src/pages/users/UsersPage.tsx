import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users as UsersIcon,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  ShieldAlert,
  Building2,
  ShieldCheck,
} from 'lucide-react';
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
  const navigate = useNavigate();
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
      setErrorMessage('No tienes permisos para visualizar esta sección.');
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
        setErrorMessage('No tienes permisos para visualizar esta sección.');
      } else {
        toast.error(error.response?.data?.message || 'Error al cargar usuarios');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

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
      const newStatus =
        currentStatus === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE;
      await userService.toggleStatus(id, newStatus);
      toast.success(
        newStatus === UserStatus.ACTIVE
          ? 'Usuario activado exitosamente'
          : 'Usuario desactivado exitosamente'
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
      <div className="min-h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
        <ShieldAlert className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Acceso restringido</h2>
        <p className="text-gray-600 max-w-md">{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gray-50/50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100">
                <UsersIcon className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
                <p className="text-sm text-gray-500">
                  Gestión de colaboradores, roles y asignación de sedes
                </p>
              </div>
            </div>
            {canManageUsers && (
              <button
                onClick={() => handleOpenModal()}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition font-medium shadow-sm shadow-primary-600/20"
              >
                <Plus className="w-4 h-4" />
                Nuevo Usuario
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {users.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-12 text-center border border-gray-200">
            <UsersIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay usuarios registrados
            </h3>
            <p className="text-gray-600">Comienza creando tu primer usuario</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="table-cards min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50/80">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Usuario
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Rol
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Sede Asignada
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Último Acceso
                    </th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50/70 transition">
                      <td data-label="Usuario" data-cell="title" className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-9 w-9 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-primary-700 font-bold text-xs">
                              {user.firstName[0]}
                              {user.lastName[0]}
                            </span>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-semibold text-gray-900">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-xs text-gray-400">DNI: {user.dni || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Email" className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-800">{user.email}</div>
                        {user.phone && <div className="text-xs text-gray-400">{user.phone}</div>}
                      </td>
                      <td data-label="Rol" className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                            roleColors[user.role]
                          }`}
                        >
                          {roleLabels[user.role]}
                        </span>
                      </td>
                      <td data-label="Sede Asignada" className="px-6 py-4 whitespace-nowrap">
                        {user.workplace ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg border border-gray-200">
                            <Building2 className="w-3.5 h-3.5 text-primary-600" />
                            {user.workplace.nombre}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Cualquier sede</span>
                        )}
                      </td>
                      <td data-label="Estado" className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                            user.status === UserStatus.ACTIVE
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : user.status === UserStatus.SUSPENDED
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {statusLabels[user.status]}
                        </span>
                      </td>
                      <td data-label="Último Acceso" className="px-6 py-4 whitespace-nowrap">
                        {user.lastLoginAt ? (
                          <div className="text-xs text-gray-700">
                            <p className="font-medium">
                              {new Date(user.lastLoginAt).toLocaleDateString('es-PE')}
                            </p>
                            <p className="text-gray-400 font-mono">
                              {new Date(user.lastLoginAt).toLocaleTimeString('es-PE', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Sin ingresos</span>
                        )}
                      </td>
                      <td data-label="Acciones" data-cell="actions" className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {canManageUsers ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => navigate(`/auditoria-accesos?userId=${user.id}`)}
                              className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition"
                              title="Ver historial de accesos y ubicación"
                            >
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(user.id, user.status)}
                              className={`p-1.5 rounded-lg transition ${
                                user.status === UserStatus.ACTIVE
                                  ? 'text-amber-600 hover:bg-amber-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={user.status === UserStatus.ACTIVE ? 'Desactivar' : 'Activar'}
                            >
                              {user.status === UserStatus.ACTIVE ? (
                                <UserX className="w-4 h-4" />
                              ) : (
                                <UserCheck className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => handleOpenModal(user)}
                              className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg transition"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Solo lectura</span>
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
