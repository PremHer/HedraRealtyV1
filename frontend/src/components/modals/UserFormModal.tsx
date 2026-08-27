import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { userService } from '../../services/userService';
import { workplaceService } from '../../services/workplaceService';
import { toast } from 'sonner';
import type { User, CreateUserRequest, UpdateUserRequest, Workplace } from '../../types';
import { UserRole, Gender } from '../../types/user';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  user?: User;
}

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

const genderLabels: Record<Gender, string> = {
  MASCULINO: 'Masculino',
  FEMENINO: 'Femenino',
  OTRO: 'Otro',
};

export function UserFormModal({ isOpen, onClose, onSuccess, user }: UserFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [formData, setFormData] = useState<CreateUserRequest & { defaultWorkplaceId?: string }>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: UserRole.VENDEDOR,
    dni: '',
    phone: '',
    birthDate: '',
    gender: undefined,
    defaultWorkplaceId: '',
  });

  useEffect(() => {
    const fetchWorkplaces = async () => {
      try {
        const data = await workplaceService.getActive();
        setWorkplaces(data);
      } catch (err) {
        console.error('Error cargando sedes:', err);
      }
    };
    if (isOpen) {
      fetchWorkplaces();
    }
  }, [isOpen]);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: '',
        role: user.role,
        dni: user.dni || '',
        phone: user.phone || '',
        birthDate: user.birthDate ? user.birthDate.split('T')[0] : '',
        gender: user.gender,
        defaultWorkplaceId: user.defaultWorkplaceId || '',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: UserRole.VENDEDOR,
        dni: '',
        phone: '',
        birthDate: '',
        gender: undefined,
        defaultWorkplaceId: '',
      });
    }
  }, [user, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (user) {
        const updateData: UpdateUserRequest = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          role: formData.role,
          dni: formData.dni || undefined,
          phone: formData.phone || undefined,
          birthDate: formData.birthDate || undefined,
          gender: formData.gender || undefined,
          defaultWorkplaceId: formData.defaultWorkplaceId || null,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await userService.update(user.id, updateData);
        toast.success('Usuario actualizado exitosamente');
      } else {
        if (!formData.password) {
          toast.error('La contraseña es requerida para crear un usuario');
          setIsLoading(false);
          return;
        }
        const createData = {
          ...formData,
          dni: formData.dni || undefined,
          phone: formData.phone || undefined,
          birthDate: formData.birthDate || undefined,
          gender: formData.gender || undefined,
          defaultWorkplaceId: formData.defaultWorkplaceId || undefined,
        };
        await userService.create(createData);
        toast.success('Usuario creado exitosamente');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving user:', error);
      toast.error(error.response?.data?.message || 'Error al guardar usuario');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {user ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Nombres <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="Nombres"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Apellidos <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="Apellidos"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="usuario@ejemplo.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Contraseña {!user && <span className="text-red-500">*</span>}
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required={!user}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder={user ? 'Dejar en blanco para no cambiar' : '••••••••'}
              />
              {user && (
                <p className="text-xs text-gray-400 mt-1">
                  Dejar en blanco para mantener la contraseña actual
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Rol <span className="text-red-500">*</span>
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
              >
                {Object.entries(roleLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Sede / Lugar de Trabajo Asignado
              </label>
              <div className="relative">
                <select
                  name="defaultWorkplaceId"
                  value={formData.defaultWorkplaceId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
                >
                  <option value="">Sin sede específica (Cualquier sede)</option>
                  {workplaces.map((w) => (
                    <option key={w.id} value={w.id}>
                      🏢 {w.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Se auditará la distancia a esta sede cuando el colaborador inicie sesión.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">DNI</label>
              <input
                type="text"
                name="dni"
                value={formData.dni}
                onChange={handleChange}
                maxLength={8}
                pattern="[0-9]{8}"
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="12345678"
              />
              <p className="text-xs text-gray-400 mt-1">8 dígitos</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Teléfono
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                placeholder="+51 999 999 999"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Fecha de Nacimiento
              </label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Sexo</label>
              <select
                name="gender"
                value={formData.gender || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
              >
                <option value="">Seleccionar...</option>
                {Object.entries(genderLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition text-sm font-medium disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition text-sm font-medium shadow-sm disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : user ? 'Actualizar Usuario' : 'Crear Usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
