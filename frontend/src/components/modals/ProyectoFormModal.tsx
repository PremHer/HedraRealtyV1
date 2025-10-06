import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { proyectoService } from '../../services/proyectoService';
import { empresaService } from '../../services/empresaService';
import { toast } from 'sonner';
import type { Proyecto, CreateProyectoRequest, Empresa } from '../../types';
import { ProjectType, ProjectStatus } from '../../types';

interface ProyectoFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  proyecto?: Proyecto;
}

const projectTypeLabels: Record<ProjectType, string> = {
  LOTIZACION: 'Lotizacion',
  CEMENTERIO: 'Cementerio',
  EDIFICIO: 'Edificio',
  OTRO: 'Otro',
};

const projectStatusLabels: Record<ProjectStatus, string> = {
  PLANIFICACION: 'Planificacion',
  EN_EJECUCION: 'En Ejecucion',
  FINALIZADO: 'Finalizado',
  SUSPENDIDO: 'Suspendido',
};

export function ProyectoFormModal({
  isOpen,
  onClose,
  onSuccess,
  proyecto,
}: ProyectoFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [formData, setFormData] = useState<CreateProyectoRequest>({
    empresaId: '',
    nombre: '',
    tipo: ProjectType.LOTIZACION,
    status: ProjectStatus.PLANIFICACION,
    descripcion: '',
    direccion: '',
    ciudad: '',
    provincia: '',
    departamento: '',
    codigoPostal: '',
    areaTotal: 0,
    fechaInicio: '',
    fechaFinalizacion: '',
  });

  useEffect(() => {
    if (isOpen) {
      loadEmpresas();
    }
  }, [isOpen]);

  useEffect(() => {
    if (proyecto) {
      setFormData({
        empresaId: proyecto.empresaId,
        nombre: proyecto.nombre,
        tipo: proyecto.tipo,
        status: proyecto.status,
        descripcion: proyecto.descripcion || '',
        direccion: proyecto.direccion || '',
        ciudad: proyecto.ciudad || '',
        provincia: proyecto.provincia || '',
        departamento: proyecto.departamento || '',
        codigoPostal: proyecto.codigoPostal || '',
        areaTotal: proyecto.areaTotal || 0,
        fechaInicio: proyecto.fechaInicio ? proyecto.fechaInicio.split('T')[0] : '',
        fechaFinalizacion: proyecto.fechaFinalizacion
          ? proyecto.fechaFinalizacion.split('T')[0]
          : '',
      });
    } else {
      setFormData({
        empresaId: '',
        nombre: '',
        tipo: ProjectType.LOTIZACION,
        status: ProjectStatus.PLANIFICACION,
        descripcion: '',
        direccion: '',
        ciudad: '',
        provincia: '',
        departamento: '',
        codigoPostal: '',
        areaTotal: 0,
        fechaInicio: '',
        fechaFinalizacion: '',
      });
    }
  }, [proyecto, isOpen]);

  const loadEmpresas = async () => {
    try {
      const data = await empresaService.getAll();
      setEmpresas(data);
    } catch (error) {
      console.error('Error loading empresas:', error);
      toast.error('Error al cargar empresas');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload: any = {
        empresaId: formData.empresaId,
        nombre: formData.nombre,
        tipo: formData.tipo,
        status: formData.status,
        areaTotal: Number(formData.areaTotal),
      };

      // Campos opcionales - solo incluir si tienen valor
      if (formData.descripcion) payload.descripcion = formData.descripcion;
      if (formData.direccion) payload.direccion = formData.direccion;
      if (formData.ciudad) payload.ciudad = formData.ciudad;
      if (formData.provincia) payload.provincia = formData.provincia;
      if (formData.departamento) payload.departamento = formData.departamento;
      if (formData.codigoPostal) payload.codigoPostal = formData.codigoPostal;
      if (formData.fechaInicio) payload.fechaInicio = formData.fechaInicio;

      // Solo incluir fechaFinalizacion si el estado es FINALIZADO o SUSPENDIDO Y tiene valor
      if (
        (formData.status === ProjectStatus.FINALIZADO ||
          formData.status === ProjectStatus.SUSPENDIDO) &&
        formData.fechaFinalizacion
      ) {
        payload.fechaFinalizacion = formData.fechaFinalizacion;
      }

      if (proyecto) {
        await proyectoService.update(proyecto.id, payload);
        toast.success('Proyecto actualizado exitosamente');
      } else {
        await proyectoService.create(payload);
        toast.success('Proyecto creado exitosamente');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error saving proyecto:', error);
      toast.error(error.response?.data?.message || 'Error al guardar proyecto');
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {proyecto ? 'Editar Proyecto' : 'Nuevo Proyecto'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informacion Basica */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Informacion Basica
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del Proyecto <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Ingrese el nombre del proyecto"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Empresa <span className="text-red-500">*</span>
                </label>
                <select
                  name="empresaId"
                  value={formData.empresaId}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">Seleccione una empresa</option>
                  {empresas.map((empresa) => (
                    <option key={empresa.id} value={empresa.id}>
                      {empresa.razonSocial}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo <span className="text-red-500">*</span>
                </label>
                <select
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {Object.entries(projectTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado <span className="text-red-500">*</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {Object.entries(projectStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Area Total (m2)
                </label>
                <input
                  type="number"
                  name="areaTotal"
                  value={formData.areaTotal}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="0.00"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripcion
                </label>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Descripcion del proyecto"
                />
              </div>
            </div>
          </div>

          {/* Ubicacion */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ubicacion</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Direccion
                </label>
                <input
                  type="text"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Calle, nAomero, distrito"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  name="ciudad"
                  value={formData.ciudad}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Lima"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Provincia
                </label>
                <input
                  type="text"
                  name="provincia"
                  value={formData.provincia}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Lima"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Departamento
                </label>
                <input
                  type="text"
                  name="departamento"
                  value={formData.departamento}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Lima"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Codigo Postal
                </label>
                <input
                  type="text"
                  name="codigoPostal"
                  value={formData.codigoPostal}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="15001"
                />
              </div>
            </div>
          </div>

          {/* Fechas */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Fechas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha de Inicio
                </label>
                <input
                  type="date"
                  name="fechaInicio"
                  value={formData.fechaInicio}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              {/* Solo mostrar fechaFinalizacion si el estado es FINALIZADO o SUSPENDIDO */}
              {(formData.status === ProjectStatus.FINALIZADO ||
                formData.status === ProjectStatus.SUSPENDIDO) && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de Finalizacion
                  </label>
                  <input
                    type="date"
                    name="fechaFinalizacion"
                    value={formData.fechaFinalizacion || ''}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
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
              {isLoading ? 'Guardando...' : proyecto ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}




