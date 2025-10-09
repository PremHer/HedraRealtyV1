import { useState, useEffect, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { promotorService } from '../../services/promotorService';
import { userService } from '../../services/userService';
import type { Promotor, CreatePromotorRequest, PromotorType } from '../../types/promotor';
import type { User } from '../../types';

interface PromotorFormModalProps {
  promotor?: Promotor;
  onClose: () => void;
  onSuccess: () => void;
}

export function PromotorFormModal({ promotor, onClose, onSuccess }: PromotorFormModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tipo: (promotor?.tipo as PromotorType) || 'INDEPENDIENTE' as PromotorType,
    // Para EMPLEADO
    userId: promotor?.userId || '',
    // Para INDEPENDIENTE
    nombres: promotor?.nombres || '',
    apellidos: promotor?.apellidos || '',
    dni: promotor?.dni || '',
    email: promotor?.email || '',
    telefono: promotor?.telefono || '',
    direccion: promotor?.direccion || '',
    sueldoBasico: promotor?.sueldoBasico?.toString() || '0',
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await userService.getAll();
      // Filtrar solo usuarios que no sean ya promotores
      // En un caso ideal, deberíamos tener un endpoint que devuelva usuarios sin promotor
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Error al cargar usuarios');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validaciones según el tipo
    if (formData.tipo === 'EMPLEADO') {
      if (!formData.userId) {
        toast.error('Seleccione un usuario');
        return;
      }
    } else {
      // INDEPENDIENTE
      if (!formData.nombres || !formData.apellidos || !formData.dni) {
        toast.error('Nombres, apellidos y DNI son requeridos para promotores independientes');
        return;
      }
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        toast.error('Email inválido');
        return;
      }
    }

    try {
      setLoading(true);

      const payload: CreatePromotorRequest = {
        tipo: formData.tipo,
      };

      if (formData.tipo === 'EMPLEADO') {
        payload.userId = formData.userId;
        const sueldoBasico = parseFloat(formData.sueldoBasico) || 0;
        if (sueldoBasico > 0) {
          payload.sueldoBasico = sueldoBasico;
        }
      } else {
        // INDEPENDIENTE
        payload.nombres = formData.nombres;
        payload.apellidos = formData.apellidos;
        payload.dni = formData.dni;
        payload.email = formData.email || undefined;
        payload.telefono = formData.telefono || undefined;
        payload.direccion = formData.direccion || undefined;
      }

      if (promotor) {
        await promotorService.update(promotor.id, payload);
        toast.success('Promotor actualizado exitosamente');
      } else {
        await promotorService.create(payload);
        toast.success('Promotor creado exitosamente');
      }

      onSuccess();
    } catch (error: any) {
      console.error('Error saving promotor:', error);
      toast.error(error.response?.data?.message || 'Error al guardar promotor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {promotor ? 'Editar Promotor' : 'Nuevo Promotor'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Promotor <span className="text-red-500">*</span>
            </label>
            <select
              name="tipo"
              value={formData.tipo}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
              disabled={!!promotor}
            >
              <option value="INDEPENDIENTE">Independiente (Persona Externa)</option>
              <option value="EMPLEADO">Empleado (Pertenece a la Empresa)</option>
            </select>
            {promotor && (
              <p className="text-xs text-gray-500 mt-1">
                No se puede cambiar el tipo de un promotor existente
              </p>
            )}
          </div>

          {formData.tipo === 'EMPLEADO' ? (
            // Campos para EMPLEADO
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Usuario <span className="text-red-500">*</span>
                </label>
                <select
                  name="userId"
                  value={formData.userId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                  disabled={!!promotor}
                >
                  <option value="">Seleccione un usuario</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} - {user.email}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Los datos del promotor se tomarán del usuario seleccionado
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sueldo Básico (S/)
                </label>
                <input
                  type="number"
                  name="sueldoBasico"
                  value={formData.sueldoBasico}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  min="0"
                  step="0.01"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Solo para promotores empleados
                </p>
              </div>
            </>
          ) : (
            // Campos para INDEPENDIENTE
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombres <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="nombres"
                    value={formData.nombres}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Apellidos <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="apellidos"
                    value={formData.apellidos}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    DNI <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="dni"
                    value={formData.dni}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                    maxLength={8}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección
                </label>
                <input
                  type="text"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

            </>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Guardando...' : promotor ? 'Actualizar' : 'Crear Promotor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
