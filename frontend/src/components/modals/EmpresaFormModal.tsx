import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { empresaService } from '../../services/empresaService';
import { userService } from '../../services/userService';
import { toast } from 'sonner';
import type { Empresa, CreateEmpresaRequest, User } from '../../types';
import { UserRole } from '../../types/user';

interface EmpresaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  empresa?: Empresa;
}

export function EmpresaFormModal({
  isOpen,
  onClose,
  onSuccess,
  empresa,
}: EmpresaFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [representantesLegales, setRepresentantesLegales] = useState<User[]>([]);
  const [formData, setFormData] = useState<CreateEmpresaRequest>({
    razonSocial: '',
    ruc: '',
    direccion: '',
    telefono: '',
    email: '',
    representanteLegalId: '',
  });

  useEffect(() => {
    if (isOpen) {
      loadRepresentantesLegales();
    }
    if (empresa) {
      setFormData({
        razonSocial: empresa.razonSocial,
        ruc: empresa.ruc,
        direccion: empresa.direccion || '',
        telefono: empresa.telefono || '',
        email: empresa.email || '',
        representanteLegalId: empresa.representanteLegalId,
      });
    } else {
      setFormData({
        razonSocial: '',
        ruc: '',
        direccion: '',
        telefono: '',
        email: '',
        representanteLegalId: '',
      });
    }
  }, [empresa, isOpen]);

  const loadRepresentantesLegales = async () => {
    try {
      const users = await userService.getAll();
      const reps = users.filter((u) => u.role === UserRole.REPRESENTANTE_LEGAL);
      setRepresentantesLegales(reps);
    } catch (error: any) {
      console.error('Error loading representantes legales:', error);
      toast.error('Error al cargar representantes legales');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (empresa) {
        await empresaService.update(empresa.id, formData);
        toast.success('Empresa actualizada exitosamente');
      } else {
        await empresaService.create(formData);
        toast.success('Empresa creada exitosamente');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving empresa:', error);
      toast.error(error.response?.data?.message || 'Error al guardar empresa');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {empresa ? 'Editar Empresa' : 'Nueva Empresa'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Razon Social <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="razonSocial"
                value={formData.razonSocial}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Ingrese la razon social"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                RUC <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="ruc"
                value={formData.ruc}
                onChange={handleChange}
                required
                maxLength={11}
                pattern="[0-9]{11}"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="12345678901"
              />
              <p className="text-xs text-gray-500 mt-1">11 digitos</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefono
              </label>
              <input
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="+51 999 999 999"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="empresa@ejemplo.com"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Direccion
              </label>
              <textarea
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Ingrese la direccion completa"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Representante Legal <span className="text-red-500">*</span>
              </label>
              <select
                name="representanteLegalId"
                value={formData.representanteLegalId}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Seleccionar representante legal...</option>
                {representantesLegales.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.firstName} {rep.lastName} - {rep.dni || rep.email}
                  </option>
                ))}
              </select>
              {representantesLegales.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">
                  No hay usuarios con rol REPRESENTANTE_LEGAL. Crea uno primero en el modulo de usuarios.
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : empresa ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


