import { useState, useEffect } from 'react';
import {
  DollarSign,
  CheckCircle,
  Clock,
  TrendingUp,
  Filter,
  X,
} from 'lucide-react';
import type { Comision, ResumenComisiones } from '../../../services/comisionService';
import { comisionService } from '../../../services/comisionService';
import type { Promotor } from '../../../types/promotor';
import { promotorService } from '../../../services/promotorService';
import { PagarComisionModal } from '../../../components/modals/PagarComisionModal';
import { toast } from 'sonner';

interface ComisionesTabProps {
  proyectoId: string;
}

export function ComisionesTab({ proyectoId }: ComisionesTabProps) {
  const [comisiones, setComisiones] = useState<Comision[]>([]);
  const [promotores, setPromotores] = useState<Promotor[]>([]);
  const [resumen, setResumen] = useState<ResumenComisiones | null>(null);
  const [loading, setLoading] = useState(true);
  const [pagoModalOpen, setPagoModalOpen] = useState(false);
  const [selectedComision, setSelectedComision] = useState<Comision | undefined>();

  // Filtros
  const [filtroPromotor, setFiltroPromotor] = useState<string>('');
  const [filtroEstado, setFiltroEstado] = useState<string>('');

  useEffect(() => {
    loadData();
  }, [proyectoId, filtroPromotor, filtroEstado]);

  const loadData = async () => {
    try {
      setLoading(true);

      const params: any = { proyectoId };
      if (filtroPromotor) params.promotorId = filtroPromotor;
      if (filtroEstado) params.pagado = filtroEstado === 'pagado';

      const [comisionesData, promotoresData, resumenData] = await Promise.all([
        comisionService.getAll(params),
        promotorService.getAll(),
        comisionService.getResumen(proyectoId),
      ]);

      setComisiones(comisionesData);
      setPromotores(promotoresData);
      setResumen(resumenData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Error al cargar las comisiones');
    } finally {
      setLoading(false);
    }
  };

  const handlePagar = (comision: Comision) => {
    setSelectedComision(comision);
    setPagoModalOpen(true);
  };

  const handleRevertir = async (comision: Comision) => {
    if (!window.confirm('¿Está seguro de revertir el pago de esta comisión?')) {
      return;
    }

    try {
      await comisionService.revertirPago(comision.id);
      toast.success('Pago de comisión revertido');
      loadData();
    } catch (error: any) {
      console.error('Error reverting payment:', error);
      toast.error(error.response?.data?.message || 'Error al revertir el pago');
    }
  };

  const limpiarFiltros = () => {
    setFiltroPromotor('');
    setFiltroEstado('');
  };

  const formatCurrency = (amount: number, moneda: string = 'PEN') => {
    const symbol = moneda === 'PEN' ? 'S/' : '$';
    return `${symbol} ${amount.toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const hayFiltrosActivos = filtroPromotor || filtroEstado;

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Estadísticas */}
      {resumen && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="hidden sm:block p-2 bg-blue-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Comisiones</p>
                <p className="text-sm min-[360px]:text-base sm:text-xl font-semibold text-gray-900">
                  {formatCurrency(resumen.totalComisiones)}
                </p>
                <p className="text-xs text-gray-500">{resumen.cantidadTotal} comisiones</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="hidden sm:block p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pagadas</p>
                <p className="text-sm min-[360px]:text-base sm:text-xl font-semibold text-green-600">
                  {formatCurrency(resumen.totalPagado)}
                </p>
                <p className="text-xs text-gray-500">{resumen.cantidadPagadas} pagos</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="hidden sm:block p-2 bg-orange-100 rounded-lg">
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pendientes</p>
                <p className="text-sm min-[360px]:text-base sm:text-xl font-semibold text-orange-600">
                  {formatCurrency(resumen.totalPendiente)}
                </p>
                <p className="text-xs text-gray-500">{resumen.cantidadPendientes} pendientes</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="hidden sm:block p-2 bg-purple-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">% Pagado</p>
                <p className="text-sm min-[360px]:text-base sm:text-xl font-semibold text-purple-600">
                  {resumen.totalComisiones > 0
                    ? ((resumen.totalPagado / resumen.totalComisiones) * 100).toFixed(1)
                    : 0}
                  %
                </p>
                <p className="text-xs text-gray-500">del total</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-sm font-medium text-gray-900">Filtros</h3>
          {hayFiltrosActivos && (
            <button
              onClick={limpiarFiltros}
              className="ml-auto text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              Limpiar filtros
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Promotor
            </label>
            <select
              value={filtroPromotor}
              onChange={(e) => setFiltroPromotor(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todos los promotores</option>
              {promotores.map((promotor) => (
                <option key={promotor.id} value={promotor.id}>
                  {promotor.tipo === 'EMPLEADO'
                    ? `${promotor.user?.firstName} ${promotor.user?.lastName}`
                    : `${promotor.nombres} ${promotor.apellidos}`
                  } ({promotor.tipo})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado
            </label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todos los estados</option>
              <option value="pendiente">Pendientes</option>
              <option value="pagado">Pagadas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de comisiones */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center text-gray-500">Cargando comisiones...</div>
        </div>
      ) : comisiones.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center text-gray-500">
            {hayFiltrosActivos ? 'No se encontraron comisiones con los filtros aplicados' : 'No hay comisiones registradas para este proyecto'}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-cards w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Promotor
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Venta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Monto
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Fecha Pago
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {comisiones.map((comision) => (
                  <tr key={comision.id} className="hover:bg-gray-50">
                    <td data-label="Promotor" data-cell="title" className="px-4 py-3 text-sm">
                      <div>
                        <p className="font-medium text-gray-900">
                          {comision.promotor.tipo === 'EMPLEADO'
                            ? `${comision.promotor.user?.firstName} ${comision.promotor.user?.lastName}`
                            : `${comision.promotor.nombres} ${comision.promotor.apellidos}`
                          }
                        </p>
                        <p className="text-xs text-gray-500">{comision.promotor.tipo}</p>
                      </div>
                    </td>
                    <td data-label="Venta" className="px-4 py-3 text-sm">
                      <div>
                        <p className="text-gray-900">
                          Mz. {comision.venta.lote.manzana.nombre} - Lote {comision.venta.lote.numero}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(comision.venta.fechaVenta)}
                        </p>
                      </div>
                    </td>
                    <td data-label="Cliente" className="px-4 py-3 text-sm text-gray-900">
                      {comision.venta.cliente.firstName} {comision.venta.cliente.lastName}
                    </td>
                    <td data-label="Monto" className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {formatCurrency(comision.monto, comision.venta.moneda)}
                    </td>
                    <td data-label="Estado" className="px-4 py-3 text-sm">
                      {comision.pagado ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Pagada
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          Pendiente
                        </span>
                      )}
                    </td>
                    <td data-label="Fecha Pago" className="px-4 py-3 text-sm text-gray-700">
                      {comision.fechaPago ? formatDate(comision.fechaPago) : '-'}
                    </td>
                    <td data-label="Acciones" data-cell="actions" className="px-4 py-3 text-sm">
                      {comision.pagado ? (
                        <button
                          onClick={() => handleRevertir(comision)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Revertir
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePagar(comision)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded-lg font-medium"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          Pagar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de pago */}
      {pagoModalOpen && selectedComision && (
        <PagarComisionModal
          comision={selectedComision}
          onClose={() => {
            setPagoModalOpen(false);
            setSelectedComision(undefined);
          }}
          onSuccess={() => {
            setPagoModalOpen(false);
            setSelectedComision(undefined);
            loadData();
          }}
        />
      )}
    </div>
  );
}
