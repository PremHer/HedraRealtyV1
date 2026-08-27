import { useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Comision } from '../../services/comisionService';
import { comisionService } from '../../services/comisionService';
import { toast } from 'sonner';

interface PagarComisionModalProps {
  comision: Comision;
  onClose: () => void;
  onSuccess: () => void;
}

export function PagarComisionModal({ comision, onClose, onSuccess }: PagarComisionModalProps) {
  const [fechaPago, setFechaPago] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [observaciones, setObservaciones] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const formatCurrency = (amount: number, moneda: string = 'PEN') => {
    const symbol = moneda === 'PEN' ? 'S/' : '$';
    return `${symbol} ${amount.toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!fechaPago) {
      toast.error('Ingrese la fecha de pago');
      return;
    }

    try {
      setLoading(true);
      await comisionService.pagar(comision.id, {
        fechaPago,
        observaciones: observaciones || undefined,
      });

      toast.success('Comisión marcada como pagada');
      onSuccess();
    } catch (error: any) {
      console.error('Error al pagar comisión:', error);
      toast.error(error.response?.data?.message || 'Error al registrar el pago');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Registrar Pago de Comisión</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Información de la comisión */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-blue-900 mb-3">Detalles de la Comisión</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Promotor:</span>
                <p className="font-medium text-blue-900">
                  {comision.promotor?.user?.firstName || ''} {comision.promotor?.user?.lastName || ''}
                </p>
              </div>
              <div>
                <span className="text-blue-700">Monto:</span>
                <p className="font-semibold text-blue-900 text-lg">
                  {formatCurrency(comision.monto, comision.venta.moneda)}
                </p>
              </div>
              <div>
                <span className="text-blue-700">Proyecto:</span>
                <p className="font-medium text-blue-900">{comision.venta.proyecto.nombre}</p>
              </div>
              <div>
                <span className="text-blue-700">Lote:</span>
                <p className="font-medium text-blue-900">
                  Mz. {comision.venta.lote.manzana.nombre} - Lote {comision.venta.lote.numero}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-blue-700">Cliente:</span>
                <p className="font-medium text-blue-900">
                  {comision.venta.cliente.firstName} {comision.venta.cliente.lastName}
                </p>
              </div>
            </div>
          </div>

          {/* Formulario de pago */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha de pago <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={fechaPago}
                onChange={(e) => setFechaPago(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones (opcional)
              </label>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                rows={3}
                placeholder="Ej: Pago realizado mediante transferencia bancaria"
              />
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Registrando...' : 'Registrar Pago'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
