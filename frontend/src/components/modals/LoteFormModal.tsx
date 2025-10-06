import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { loteService } from '../../services/loteService';
import type { Lote } from '../../types/lote';

interface LoteFormModalProps {
  lote: Lote | null;
  manzanaId?: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function LoteFormModal({ lote, manzanaId, onClose, onSuccess }: LoteFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    manzanaId: lote?.manzanaId || manzanaId || '',
    precio: lote?.precio?.toString() || '',
    coordenadas: lote?.coordenadas || '',
    // Dimensiones
    dimensionFrente: lote?.dimensionFrente?.toString() || '',
    dimensionFondo: lote?.dimensionFondo?.toString() || '',
    dimensionIzquierda: lote?.dimensionIzquierda?.toString() || '',
    dimensionDerecha: lote?.dimensionDerecha?.toString() || '',
    // Linderos
    linderoFrente: lote?.linderoFrente || '',
    linderoFondo: lote?.linderoFondo || '',
    linderoIzquierda: lote?.linderoIzquierda || '',
    linderoDerecha: lote?.linderoDerecha || '',
  });

  // Calcular área automáticamente
  const calcularArea = (): number | null => {
    const frente = parseFloat(formData.dimensionFrente);
    const fondo = parseFloat(formData.dimensionFondo);
    const izquierda = parseFloat(formData.dimensionIzquierda);
    const derecha = parseFloat(formData.dimensionDerecha);

    if (!frente || !fondo || !izquierda || !derecha) {
      return null;
    }

    // Fórmula de Bretschneider (aproximación para cuadrilátero irregular)
    // Área = (promedio de lados paralelos) * (promedio de lados perpendiculares)
    const promedioHorizontal = (frente + fondo) / 2;
    const promedioVertical = (izquierda + derecha) / 2;

    return promedioHorizontal * promedioVertical;
  };

  const areaCalculada = calcularArea();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar que se hayan ingresado las 4 dimensiones
    if (!formData.dimensionFrente || !formData.dimensionFondo ||
        !formData.dimensionIzquierda || !formData.dimensionDerecha) {
      toast.error('Debe ingresar las 4 dimensiones del lote');
      return;
    }

    setIsLoading(true);

    try {
      const payload: any = {
        manzanaId: formData.manzanaId,
        precio: Number(formData.precio),
      };

      // Coordenadas
      if (formData.coordenadas) payload.coordenadas = formData.coordenadas;

      // Dimensiones - todas son requeridas
      payload.dimensionFrente = Number(formData.dimensionFrente);
      payload.dimensionFondo = Number(formData.dimensionFondo);
      payload.dimensionIzquierda = Number(formData.dimensionIzquierda);
      payload.dimensionDerecha = Number(formData.dimensionDerecha);

      // Linderos - solo incluir si tienen valor
      if (formData.linderoFrente) payload.linderoFrente = formData.linderoFrente;
      if (formData.linderoFondo) payload.linderoFondo = formData.linderoFondo;
      if (formData.linderoIzquierda) payload.linderoIzquierda = formData.linderoIzquierda;
      if (formData.linderoDerecha) payload.linderoDerecha = formData.linderoDerecha;

      if (lote) {
        await loteService.update(lote.id, payload);
        toast.success('Lote actualizado exitosamente');
      } else {
        await loteService.create(payload);
        toast.success('Lote creado exitosamente');
      }

      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al guardar lote');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-xl font-semibold">
            {lote ? `Editar Lote ${lote.numero}` : 'Nuevo Lote'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Información Básica */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Información Básica</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Precio (S/) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="precio"
                  value={formData.precio}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="50000.00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Coordenadas
                </label>
                <input
                  type="text"
                  name="coordenadas"
                  value={formData.coordenadas}
                  onChange={handleChange}
                  placeholder="12°02'42.4&quot;S 77°02'34.1&quot;W"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Dimensiones */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Dimensiones (metros) <span className="text-red-500">*</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frente <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="dimensionFrente"
                  value={formData.dimensionFrente}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="10.50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fondo <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="dimensionFondo"
                  value={formData.dimensionFondo}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="20.00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Izquierda <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="dimensionIzquierda"
                  value={formData.dimensionIzquierda}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="15.50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Derecha <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="dimensionDerecha"
                  value={formData.dimensionDerecha}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  placeholder="15.50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>

            {/* Área Calculada */}
            {areaCalculada && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-green-900">Área calculada:</span>
                  <span className="text-lg font-bold text-green-700">
                    {areaCalculada.toFixed(2)} m²
                  </span>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Calculada automáticamente a partir de las dimensiones ingresadas
                </p>
              </div>
            )}
          </div>

          {/* Linderos */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Linderos</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frente
                </label>
                <input
                  type="text"
                  name="linderoFrente"
                  value={formData.linderoFrente}
                  onChange={handleChange}
                  placeholder="Calle Principal, Avenida..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fondo
                </label>
                <input
                  type="text"
                  name="linderoFondo"
                  value={formData.linderoFondo}
                  onChange={handleChange}
                  placeholder="Lote 5, Parque..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Izquierda
                </label>
                <input
                  type="text"
                  name="linderoIzquierda"
                  value={formData.linderoIzquierda}
                  onChange={handleChange}
                  placeholder="Lote 3, Pasaje..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Derecha
                </label>
                <input
                  type="text"
                  name="linderoDerecha"
                  value={formData.linderoDerecha}
                  onChange={handleChange}
                  placeholder="Lote 7, Calle..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Nota informativa */}
          {!lote && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-700">
                <strong>Nota:</strong> El número de lote se generará automáticamente de forma secuencial.
                El estado del lote será "Disponible" por defecto. El área se calculará automáticamente desde las dimensiones.
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:bg-gray-400"
              disabled={isLoading}
            >
              {isLoading ? 'Guardando...' : lote ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
