import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { pagoService } from '../../services/pagoService';
import type { Cuota } from '../../types/venta';

interface PagoCuotaModalProps {
  cuota: Cuota;
  moneda: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function PagoCuotaModal({ cuota, moneda, onClose, onSuccess }: PagoCuotaModalProps) {
  const montoPendiente = cuota.monto - cuota.montoPagado;
  const [monto, setMonto] = useState<string>(montoPendiente.toString());
  const [fechaPago, setFechaPago] = useState<string>(new Date().toISOString().split('T')[0]);
  const [metodoPago, setMetodoPago] = useState<string>('efectivo');
  const [referencia, setReferencia] = useState<string>('');
  const [urlBaucher, setUrlBaucher] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const formatCurrency = (amount: number) => {
    const symbol = moneda === 'PEN' ? 'S/' : '$';
    return `${symbol} ${amount.toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const montoNumero = parseFloat(monto);

    if (!montoNumero || montoNumero <= 0) {
      toast.error('El monto debe ser mayor a 0');
      return;
    }

    if (montoNumero > montoPendiente) {
      toast.error('El monto no puede ser mayor al pendiente');
      return;
    }

    if (!urlBaucher.trim()) {
      toast.error('Debe ingresar la URL del baucher de pago');
      return;
    }

    try {
      setLoading(true);

      await pagoService.create({
        ventaId: cuota.ventaId,
        cuotaId: cuota.id,
        monto: montoNumero,
        fechaPago,
        metodoPago,
        referencia: referencia || undefined,
        urlBaucher,
      });

      toast.success('Pago registrado exitosamente');
      onSuccess();
    } catch (error: any) {
      console.error('Error registrando pago:', error);
      toast.error(error.response?.data?.message || 'Error al registrar el pago');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Registrar Pago de Cuota</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Información de la cuota */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-blue-700 font-medium">Cuota N°:</span>
              <span className="text-blue-900">{cuota.numeroCuota}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-blue-700 font-medium">Monto Total:</span>
              <span className="text-blue-900 font-semibold">{formatCurrency(cuota.monto)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-blue-700 font-medium">Ya Pagado:</span>
              <span className="text-blue-900">{formatCurrency(cuota.montoPagado)}</span>
            </div>
            <div className="flex justify-between text-sm border-t border-blue-300 pt-2">
              <span className="text-blue-700 font-medium">Pendiente:</span>
              <span className="text-blue-900 font-bold text-base">{formatCurrency(montoPendiente)}</span>
            </div>
          </div>

          {/* Monto a pagar */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monto a Pagar <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
                step="0.01"
                min="0"
                max={montoPendiente}
              />
              <button
                type="button"
                onClick={() => setMonto(montoPendiente.toString())}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm"
              >
                Total
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {parseFloat(monto) < montoPendiente ? 'Pago parcial' : 'Pago completo'}
            </p>
          </div>

          {/* Fecha de pago */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha de Pago <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={fechaPago}
              onChange={(e) => setFechaPago(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          {/* Método de pago */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Método de Pago <span className="text-red-500">*</span>
            </label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia Bancaria</option>
              <option value="deposito">Depósito Bancario</option>
              <option value="cheque">Cheque</option>
              <option value="tarjeta">Tarjeta</option>
            </select>
          </div>

          {/* Referencia */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Referencia / N° Operación
            </label>
            <input
              type="text"
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Ej: OPE-123456"
            />
          </div>

          {/* URL del baucher */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL del Baucher <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={urlBaucher}
              onChange={(e) => setUrlBaucher(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="https://..."
              required
            />
          </div>

          {/* Botones */}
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
              {loading ? 'Registrando...' : 'Registrar Pago'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
