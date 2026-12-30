import { useState, useEffect, Fragment } from 'react';
import { Plus, RefreshCw, AlertCircle, ChevronDown, ChevronRight, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { ventaService } from '../../../services/ventaService';
import { VentaFormModal } from '../../../components/modals/VentaFormModal';
import { PagoCuotaModal } from '../../../components/modals/PagoCuotaModal';
import { useAuth } from '../../../contexts/AuthContext';
import type { Venta, Cuota } from '../../../types/venta';

interface VentasTabProps {
  proyectoId: string;
}

export function VentasTab({ proyectoId }: VentasTabProps) {
  const { hasPermission } = useAuth();
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVenta, setSelectedVenta] = useState<Venta | undefined>();
  const [soloActivos, setSoloActivos] = useState(true);
  const [expandedVentas, setExpandedVentas] = useState<Set<string>>(new Set());
  const [pagoModalOpen, setPagoModalOpen] = useState(false);
  const [selectedCuota, setSelectedCuota] = useState<Cuota | undefined>();
  const [selectedMoneda, setSelectedMoneda] = useState<string>('PEN');

  useEffect(() => {
    loadVentas();
  }, [proyectoId, soloActivos]);

  const loadVentas = async () => {
    try {
      setLoading(true);
      const data = await ventaService.getAll(proyectoId, soloActivos);
      setVentas(data);
    } catch (error) {
      console.error('Error loading ventas:', error);
      toast.error('Error al cargar las ventas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVenta = () => {
    setSelectedVenta(undefined);
    setIsModalOpen(true);
  };

  const handleRevertir = async (venta: Venta) => {
    if (!confirm(`¿Está seguro de revertir la venta del lote ${venta.lote?.manzana?.codigo}-${venta.lote?.numero}?`)) {
      return;
    }

    try {
      await ventaService.revertir(venta.id);
      toast.success('Venta revertida exitosamente');
      loadVentas();
    } catch (error: any) {
      console.error('Error reverting sale:', error);
      toast.error(error.response?.data?.message || 'Error al revertir la venta');
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currency === 'PEN' ? 'S/' : '$';
    return `${symbol} ${amount.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const toggleExpanded = (ventaId: string) => {
    setExpandedVentas((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(ventaId)) {
        newSet.delete(ventaId);
      } else {
        newSet.add(ventaId);
      }
      return newSet;
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDIENTE: 'bg-yellow-100 text-yellow-800',
      PAGADO: 'bg-green-100 text-green-800',
      VENCIDO: 'bg-red-100 text-red-800',
      PARCIAL: 'bg-blue-100 text-blue-800',
    };
    return statusConfig[status as keyof typeof statusConfig] || 'bg-gray-100 text-gray-800';
  };

  const handlePagarCuota = (cuota: Cuota, moneda: string) => {
    setSelectedCuota(cuota);
    setSelectedMoneda(moneda);
    setPagoModalOpen(true);
  };

  const handlePagoSuccess = () => {
    setPagoModalOpen(false);
    setSelectedCuota(undefined);
    loadVentas();
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Ventas del Proyecto</h3>
          <p className="text-sm text-gray-600 mt-1">
            Gestión de ventas de lotes del proyecto
          </p>
        </div>
        {hasPermission('ventas', 'create') && (
          <button
            onClick={handleCreateVenta}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Plus className="w-5 h-5" />
            Nueva Venta
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
        <div className="flex-1 sm:flex-none">
          <select
            value={soloActivos ? 'activos' : 'todos'}
            onChange={(e) => setSoloActivos(e.target.value === 'activos')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="activos">Solo activas</option>
            <option value="todos">Todas (incluye revertidas)</option>
          </select>
        </div>

        <button
          onClick={loadVentas}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Actualizar
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-[repeat(3,minmax(min-content,1fr))] gap-2 sm:gap-4">
        <div className="flex flex-col justify-between bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-blue-600 font-medium">Total Ventas</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">
            {ventas.filter((v) => v.activo).length}
          </p>
        </div>
        <div className="flex flex-col justify-between bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-green-600 font-medium">Ventas al Contado</p>
          <p className="text-2xl font-bold text-green-700 mt-1">
            {ventas.filter((v) => v.activo && v.tipo === 'CONTADO').length}
          </p>
        </div>
        <div className="flex flex-col justify-between bg-purple-50 border border-purple-200 rounded-lg p-3 sm:p-4">
          <p className="text-xs sm:text-sm text-purple-600 font-medium">Ventas Financiadas</p>
          <p className="text-2xl font-bold text-purple-700 mt-1">
            {ventas.filter((v) => v.activo && v.tipo === 'FINANCIADO').length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando ventas...</div>
        ) : ventas.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No se encontraron ventas para este proyecto
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-cards w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lote
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cliente
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Precio Venta
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Inicial
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Saldo
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {ventas.map((venta) => {
                  const isExpanded = expandedVentas.has(venta.id);
                  const hasCuotas = venta.tipo === 'FINANCIADO' && venta.cuotas && venta.cuotas.length > 0;

                  return (
                    <Fragment key={venta.id}>
                      <tr className="hover:bg-gray-50 border-b border-gray-200">
                        <td data-label="Lote" className="px-4 py-3 text-sm text-gray-900">
                          {venta.lote?.manzana?.codigo || '-'}-{venta.lote?.numero || '-'}
                        </td>
                        <td data-label="Cliente" data-cell="title" className="px-4 py-3 text-sm text-gray-900">
                          {venta.cliente?.nombres} {venta.cliente?.apellidos}
                        </td>
                        <td data-label="Tipo" className="px-4 py-3 text-sm">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              venta.tipo === 'CONTADO'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {venta.tipo}
                          </span>
                        </td>
                        <td data-label="Precio Venta" className="px-4 py-3 text-sm text-gray-900">
                          {formatCurrency(venta.precioVenta, venta.moneda)}
                        </td>
                        <td data-label="Inicial" className="px-4 py-3 text-sm text-gray-900">
                          {venta.inicial ? formatCurrency(venta.inicial, venta.moneda) : '-'}
                        </td>
                        <td data-label="Saldo" className="px-4 py-3 text-sm text-gray-900">
                          {venta.saldo ? formatCurrency(venta.saldo, venta.moneda) : '-'}
                        </td>
                        <td data-label="Fecha" className="px-4 py-3 text-sm text-gray-900">
                          {formatDate(venta.fechaVenta)}
                        </td>
                        <td data-label="Estado" className="px-4 py-3 text-sm">
                          {venta.activo ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Activa
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Revertida
                            </span>
                          )}
                        </td>
                        <td data-label="Acciones" data-cell="actions" className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-2">
                            {hasCuotas && (
                              <button
                                onClick={() => toggleExpanded(venta.id)}
                                className="inline-flex items-center gap-1 px-2 lg:px-0 text-blue-600 hover:text-blue-800 font-medium"
                                title={isExpanded ? "Ocultar cuotas" : "Ver cuotas"}
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-5 h-5" />
                                ) : (
                                  <ChevronRight className="w-5 h-5" />
                                )}
                                <span className="lg:hidden">{isExpanded ? "Ocultar cuotas" : "Ver cuotas"}</span>
                              </button>
                            )}
                            {venta.activo && hasPermission('ventas', 'delete') && (
                              <button
                                onClick={() => handleRevertir(venta)}
                                className="inline-flex items-center gap-1 px-2 lg:px-0 text-red-600 hover:text-red-800 font-medium"
                                title="Revertir venta"
                              >
                                <AlertCircle className="w-5 h-5" />
                                <span className="lg:hidden">Revertir</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Expanded row for cuotas */}
                      {isExpanded && hasCuotas && (
                        <tr key={`${venta.id}-cuotas`} className="bg-gray-50">
                          <td colSpan={9} className="lg:px-4 lg:py-4">
                            <div className="bg-white lg:rounded-lg lg:border border-gray-200 lg:p-4">
                              <h4 className="text-sm font-semibold text-gray-900 mb-3">
                                Cronograma de Cuotas ({venta.cuotas?.length} cuotas)
                              </h4>
                              <div className="overflow-x-auto">
                                <table className="table-cards w-full text-sm">
                                  <thead className="bg-gray-100">
                                    <tr>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">N° Cuota</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Monto</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Fecha Venc.</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Estado</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Pagado</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Pendiente</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Mora</th>
                                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-600">Acciones</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200">
                                    {venta.cuotas?.map((cuota) => {
                                      const montoPendiente = cuota.monto - cuota.montoPagado;
                                      const puedePagar = cuota.status !== 'PAGADO' && montoPendiente > 0;
                                      const estaVencida = new Date(cuota.fechaVencimiento) < new Date() && cuota.status !== 'PAGADO';

                                      return (
                                        <tr key={cuota.id} className={`hover:bg-gray-50 ${estaVencida ? 'bg-red-50' : ''}`}>
                                          <td data-label="N° Cuota" data-cell="title" className="px-3 py-2 text-gray-700">Cuota {cuota.numeroCuota}</td>
                                          <td data-label="Monto" className="px-3 py-2 text-gray-900 font-medium">
                                            {formatCurrency(cuota.monto, venta.moneda)}
                                          </td>
                                          <td data-label="Fecha Venc." className={`px-3 py-2 ${estaVencida ? 'text-red-700 font-medium' : 'text-gray-700'}`}>
                                            {formatDate(cuota.fechaVencimiento)}
                                            {estaVencida && <span className="ml-1 text-xs">(Vencida)</span>}
                                          </td>
                                          <td data-label="Estado" className="px-3 py-2">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(cuota.status)}`}>
                                              {cuota.status}
                                            </span>
                                          </td>
                                          <td data-label="Pagado" className="px-3 py-2 text-gray-700">
                                            {formatCurrency(cuota.montoPagado, venta.moneda)}
                                          </td>
                                          <td data-label="Pendiente" className="px-3 py-2 text-gray-700 font-medium">
                                            {formatCurrency(montoPendiente, venta.moneda)}
                                          </td>
                                          <td data-label="Mora" className={`px-3 py-2 ${cuota.interesMora > 0 ? 'text-red-700 font-semibold' : 'text-gray-700'}`}>
                                            {cuota.interesMora > 0 ? formatCurrency(cuota.interesMora, venta.moneda) : '-'}
                                          </td>
                                          <td data-label="Acciones" data-cell="actions" className="px-3 py-2">
                                            {puedePagar && (
                                              <button
                                                onClick={() => handlePagarCuota(cuota, venta.moneda)}
                                                className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded"
                                                title="Registrar pago"
                                              >
                                                <DollarSign className="w-3 h-3" />
                                                Pagar
                                              </button>
                                            )}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                              {/* Resumen de totales */}
                              <div className="mt-4 pt-3 border-t border-gray-200">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="text-gray-600">Total cuotas:</span>
                                    <p className="font-semibold text-gray-900">
                                      {formatCurrency(
                                        venta.cuotas?.reduce((sum, c) => sum + c.monto, 0) || 0,
                                        venta.moneda
                                      )}
                                    </p>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Total pagado:</span>
                                    <p className="font-semibold text-green-700">
                                      {formatCurrency(
                                        venta.cuotas?.reduce((sum, c) => sum + c.montoPagado, 0) || 0,
                                        venta.moneda
                                      )}
                                    </p>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Total pendiente:</span>
                                    <p className="font-semibold text-orange-700">
                                      {formatCurrency(
                                        venta.cuotas?.reduce((sum, c) => sum + (c.monto - c.montoPagado), 0) || 0,
                                        venta.moneda
                                      )}
                                    </p>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">Total mora:</span>
                                    <p className="font-semibold text-red-700">
                                      {formatCurrency(
                                        venta.cuotas?.reduce((sum, c) => sum + (c.interesMora || 0), 0) || 0,
                                        venta.moneda
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Venta Modal */}
      {isModalOpen && (
        <VentaFormModal
          venta={selectedVenta}
          proyectoIdProp={proyectoId}
          onClose={() => setIsModalOpen(false)}
          onSuccess={() => {
            loadVentas();
            setIsModalOpen(false);
          }}
        />
      )}

      {/* Pago Cuota Modal */}
      {pagoModalOpen && selectedCuota && (
        <PagoCuotaModal
          cuota={selectedCuota}
          moneda={selectedMoneda}
          onClose={() => setPagoModalOpen(false)}
          onSuccess={handlePagoSuccess}
        />
      )}
    </div>
  );
}
