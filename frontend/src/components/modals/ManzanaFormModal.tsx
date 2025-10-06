import { useState, useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { manzanaService } from '../../services/manzanaService';
import type { Manzana } from '../../types/lote';

interface ManzanaFormModalProps {
  manzana: Manzana | null;
  proyectoId: string;
  existingManzanas: Manzana[];
  onClose: () => void;
  onSuccess: () => void;
}

// Función para generar códigos de manzana secuenciales (A, B, C...Z, AA, AB, etc)
const generateManzanaCodes = (count: number, startIndex: number = 0): string[] => {
  const codes: string[] = [];

  for (let i = 0; i < count; i++) {
    let num = startIndex + i;
    let code = '';

    do {
      code = String.fromCharCode(65 + (num % 26)) + code;
      num = Math.floor(num / 26) - 1;
    } while (num >= 0);

    codes.push(code);
  }

  return codes;
};

// Función para convertir código a índice numérico
const codeToIndex = (code: string): number => {
  let index = 0;
  for (let i = 0; i < code.length; i++) {
    index = index * 26 + (code.charCodeAt(i) - 65 + 1);
  }
  return index - 1;
};

export function ManzanaFormModal({
  manzana,
  proyectoId,
  existingManzanas,
  onClose,
  onSuccess,
}: ManzanaFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [gaps, setGaps] = useState<string[]>([]);
  const [showGapWarning, setShowGapWarning] = useState(false);
  const [fillGaps, setFillGaps] = useState(false);

  // Modo edición (para editar una manzana específica)
  const [editData, setEditData] = useState({
    codigo: manzana?.codigo || '',
    nombre: manzana?.nombre || '',
  });

  useEffect(() => {
    if (!manzana) {
      detectGaps();
    }
  }, [existingManzanas]);

  const detectGaps = () => {
    if (existingManzanas.length === 0) {
      setGaps([]);
      return;
    }

    const sortedCodes = existingManzanas
      .map(m => m.codigo)
      .sort((a, b) => codeToIndex(a) - codeToIndex(b));

    const detectedGaps: string[] = [];
    const maxIndex = codeToIndex(sortedCodes[sortedCodes.length - 1]);

    for (let i = 0; i <= maxIndex; i++) {
      const code = generateManzanaCodes(1, i)[0];
      if (!sortedCodes.includes(code)) {
        detectedGaps.push(code);
      }
    }

    setGaps(detectedGaps);
    if (detectedGaps.length > 0) {
      setShowGapWarning(true);
    }
  };

  const getNextStartIndex = (): number => {
    if (existingManzanas.length === 0) return 0;

    const maxCode = existingManzanas
      .map(m => m.codigo)
      .sort((a, b) => codeToIndex(a) - codeToIndex(b))
      .pop();

    return maxCode ? codeToIndex(maxCode) + 1 : 0;
  };

  const getManzanasToCreate = (): { codigo: string; nombre: string }[] => {
    const toCreate: { codigo: string; nombre: string }[] = [];

    // Si se decide llenar huecos
    if (fillGaps && gaps.length > 0) {
      gaps.forEach(code => {
        toCreate.push({
          codigo: code,
          nombre: `Manzana ${code}`,
        });
      });
    }

    // Agregar las nuevas manzanas consecutivas
    const startIndex = fillGaps && gaps.length > 0
      ? codeToIndex(gaps[gaps.length - 1]) + 1
      : getNextStartIndex();

    const newCodes = generateManzanaCodes(cantidad, startIndex);
    newCodes.forEach(code => {
      toCreate.push({
        codigo: code,
        nombre: `Manzana ${code}`,
      });
    });

    return toCreate;
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (manzana) {
        await manzanaService.update(manzana.id, {
          proyectoId,
          codigo: editData.codigo,
          nombre: editData.nombre,
        });
        toast.success('Manzana actualizada exitosamente');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al actualizar manzana');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkCreate = async () => {
    setIsLoading(true);

    try {
      const manzanasToCreate = getManzanasToCreate();

      // Crear todas las manzanas
      for (const manzanaData of manzanasToCreate) {
        await manzanaService.create({
          proyectoId,
          ...manzanaData,
        });
      }

      toast.success(`${manzanasToCreate.length} manzana(s) creada(s) exitosamente`);
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al crear manzanas');
    } finally {
      setIsLoading(false);
    }
  };

  // Modo edición
  if (manzana) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold">Editar Manzana</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="codigo"
                value={editData.codigo}
                onChange={handleEditChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="nombre"
                value={editData.nombre}
                onChange={handleEditChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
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
                {isLoading ? 'Guardando...' : 'Actualizar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Modo creación masiva
  const manzanasPreview = getManzanasToCreate();
  const nextCodes = generateManzanaCodes(cantidad, getNextStartIndex());

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">Crear Manzanas</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Advertencia de huecos */}
          {gaps.length > 0 && showGapWarning && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-yellow-800">
                    Manzanas faltantes detectadas
                  </h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Se encontraron huecos en la secuencia: <strong>{gaps.join(', ')}</strong>
                  </p>
                  <div className="mt-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={fillGaps}
                        onChange={(e) => setFillGaps(e.target.checked)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-yellow-800">
                        Crear manzanas faltantes antes de continuar
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cantidad de manzanas */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cantidad de manzanas a crear <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {/* Vista previa */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vista previa de manzanas a crear:
            </label>
            <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
              <div className="space-y-1">
                {manzanasPreview.map((m, idx) => (
                  <div
                    key={idx}
                    className={`text-sm p-2 rounded ${
                      fillGaps && gaps.includes(m.codigo)
                        ? 'bg-yellow-100 text-yellow-800 font-medium'
                        : 'text-gray-700'
                    }`}
                  >
                    {m.codigo} - {m.nombre}
                    {fillGaps && gaps.includes(m.codigo) && (
                      <span className="ml-2 text-xs">(hueco)</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Total: {manzanasPreview.length} manzana(s)
              {fillGaps && gaps.length > 0 && ` (${gaps.length} hueco(s) + ${cantidad} nueva(s))`}
            </p>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              onClick={handleBulkCreate}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:bg-gray-400"
              disabled={isLoading}
            >
              {isLoading ? 'Creando...' : `Crear ${manzanasPreview.length} Manzana(s)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
