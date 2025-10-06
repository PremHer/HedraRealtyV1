import { useState, useEffect, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { ventaService } from '../../services/ventaService';
import { proyectoService } from '../../services/proyectoService';
import { loteService } from '../../services/loteService';
import { clienteService } from '../../services/clienteService';
import type { Venta, Proyecto, Lote, Cliente } from '../../types';
import { SaleType, PaymentFrequency, InterestType } from '../../types/venta';

interface VentaFormModalProps {
  venta?: Venta;
  proyectoIdProp?: string; // Pre-selected proyecto ID from proyecto detail page
  onClose: () => void;
  onSuccess: () => void;
}

export function VentaFormModal({ venta, proyectoIdProp, onClose, onSuccess }: VentaFormModalProps) {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [selectedProyecto, setSelectedProyecto] = useState(venta?.proyectoId || proyectoIdProp || '');
  const [selectedLote, setSelectedLote] = useState(venta?.loteId || '');
  const [selectedCliente, setSelectedCliente] = useState(venta?.clienteId || '');
  const [tipo, setTipo] = useState<SaleType>(venta?.tipo || SaleType.CONTADO);
  const [moneda, setMoneda] = useState(venta?.moneda || 'PEN');
  const [precioVenta, setPrecioVenta] = useState(venta?.precioVenta?.toString() || '');
  const [inicial, setInicial] = useState(venta?.inicial?.toString() || '');
  const [conInteres, setConInteres] = useState(venta?.conInteres || false);
  const [tasaInteres, setTasaInteres] = useState(venta?.tasaInteres?.toString() || '');
  const [tipoInteres, setTipoInteres] = useState<InterestType>(venta?.tipoInteres || InterestType.SIMPLE);
  const [frecuenciaPago, setFrecuenciaPago] = useState<PaymentFrequency>(
    venta?.frecuenciaPago || PaymentFrequency.MENSUAL
  );
  const [numeroCuotas, setNumeroCuotas] = useState(venta?.numeroCuotas?.toString() || '');
  const [observaciones, setObservaciones] = useState(venta?.observaciones || '');

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedProyecto) {
      loadLotes(selectedProyecto);
    } else {
      setLotes([]);
      setSelectedLote('');
    }
  }, [selectedProyecto]);

  useEffect(() => {
    // Auto-calculate saldo when inicial or precioVenta changes
    // Calculation happens in backend, this is just for validation
  }, [precioVenta, inicial, tipo]);

  const loadInitialData = async () => {
    try {
      const [proyectosData, clientesData] = await Promise.all([
        proyectoService.getAll(),
        clienteService.getAll(),
      ]);
      setProyectos(proyectosData);
      setClientes(clientesData);

      if (venta?.proyectoId) {
        await loadLotes(venta.proyectoId);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      toast.error('Error al cargar datos iniciales');
    }
  };

  const loadLotes = async (proyectoId: string) => {
    try {
      const lotesData = await loteService.getAll(proyectoId);
      // Filter only available lotes
      const lotesDisponibles = lotesData.filter((lote) => lote.status === 'DISPONIBLE');
      setLotes(lotesDisponibles);
    } catch (error) {
      console.error('Error loading lotes:', error);
      toast.error('Error al cargar lotes');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!selectedProyecto || !selectedLote || !selectedCliente || !precioVenta) {
      toast.error('Complete todos los campos obligatorios');
      return;
    }

    if (tipo === SaleType.FINANCIADO) {
      if (!inicial || !numeroCuotas || !frecuenciaPago) {
        toast.error('Complete todos los campos de financiamiento');
        return;
      }

      const inicialNum = parseFloat(inicial);
      const precioVentaNum = parseFloat(precioVenta);

      if (inicialNum >= precioVentaNum) {
        toast.error('La inicial debe ser menor al precio de venta');
        return;
      }

      if (conInteres && (!tasaInteres || parseFloat(tasaInteres) <= 0)) {
        toast.error('Ingrese una tasa de interés válida');
        return;
      }
    }

    try {
      setLoading(true);

      const data: any = {
        proyectoId: selectedProyecto,
        loteId: selectedLote,
        clienteId: selectedCliente,
        tipo,
        precioVenta: parseFloat(precioVenta),
        moneda,
        observaciones: observaciones || undefined,
      };

      if (tipo === SaleType.FINANCIADO) {
        data.inicial = parseFloat(inicial);
        data.conInteres = conInteres;
        data.frecuenciaPago = frecuenciaPago;
        data.numeroCuotas = parseInt(numeroCuotas);

        if (conInteres) {
          data.tasaInteres = parseFloat(tasaInteres);
          data.tipoInteres = tipoInteres;
        }
      }

      await ventaService.create(data);
      toast.success('Venta registrada exitosamente');
      onSuccess();
    } catch (error: any) {
      console.error('Error creating venta:', error);
      toast.error(error.response?.data?.message || 'Error al registrar la venta');
    } finally {
      setLoading(false);
    }
  };

  const getSaldoEstimado = () => {
    if (tipo === SaleType.CONTADO || !precioVenta || !inicial) return 0;
    return parseFloat(precioVenta) - parseFloat(inicial);
  };

  const getCuotaEstimada = () => {
    const saldo = getSaldoEstimado();
    if (!saldo || !numeroCuotas) return 0;

    const cuotas = parseInt(numeroCuotas);

    if (!conInteres || !tasaInteres) {
      return saldo / cuotas;
    }

    const tasa = parseFloat(tasaInteres) / 100;

    if (tipoInteres === InterestType.SIMPLE) {
      const montoTotal = saldo * (1 + tasa);
      return montoTotal / cuotas;
    } else {
      // Compound interest - approximate
      const tasaMensual = tasa / 12;
      const cuotaMensual = (saldo * tasaMensual * Math.pow(1 + tasaMensual, cuotas)) /
                           (Math.pow(1 + tasaMensual, cuotas) - 1);
      return cuotaMensual;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Registrar Nueva Venta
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
          {/* Información del Lote */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Información del Lote
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Proyecto <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedProyecto}
                  onChange={(e) => setSelectedProyecto(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                  disabled={!!proyectoIdProp}
                >
                  <option value="">Seleccione un proyecto</option>
                  {proyectos.map((proyecto) => (
                    <option key={proyecto.id} value={proyecto.id}>
                      {proyecto.nombre}
                    </option>
                  ))}
                </select>
                {proyectoIdProp && (
                  <p className="text-xs text-gray-500 mt-1">
                    Proyecto pre-seleccionado desde la página de detalles
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lote <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedLote}
                  onChange={(e) => setSelectedLote(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                  disabled={!selectedProyecto}
                >
                  <option value="">Seleccione un lote</option>
                  {lotes.map((lote) => (
                    <option key={lote.id} value={lote.id}>
                      {lote.manzana?.codigo}-{lote.numero} ({lote.area}m² - S/ {lote.precio.toLocaleString()})
                    </option>
                  ))}
                </select>
                {selectedProyecto && lotes.length === 0 && (
                  <p className="text-sm text-orange-600 mt-1">
                    No hay lotes disponibles en este proyecto
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Información del Cliente */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Información del Cliente
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cliente <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedCliente}
                onChange={(e) => setSelectedCliente(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              >
                <option value="">Seleccione un cliente</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nombres} {cliente.apellidos} - {cliente.numeroDocumento}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Detalles de la Venta */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Detalles de la Venta
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Venta <span className="text-red-500">*</span>
                </label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as SaleType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                >
                  <option value={SaleType.CONTADO}>Contado</option>
                  <option value={SaleType.FINANCIADO}>Financiado</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moneda <span className="text-red-500">*</span>
                </label>
                <select
                  value={moneda}
                  onChange={(e) => setMoneda(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                >
                  <option value="PEN">Soles (S/)</option>
                  <option value="USD">Dólares ($)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio de Venta <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={precioVenta}
                  onChange={(e) => setPrecioVenta(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                  step="0.01"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Financiamiento */}
          {tipo === SaleType.FINANCIADO && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Detalles de Financiamiento
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Inicial <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={inicial}
                      onChange={(e) => setInicial(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Saldo
                    </label>
                    <input
                      type="text"
                      value={getSaldoEstimado().toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                      disabled
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="conInteres"
                    checked={conInteres}
                    onChange={(e) => setConInteres(e.target.checked)}
                    className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <label htmlFor="conInteres" className="text-sm font-medium text-gray-700">
                    Aplicar interés
                  </label>
                </div>

                {conInteres && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tasa de Interés (%) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={tasaInteres}
                        onChange={(e) => setTasaInteres(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        required
                        step="0.01"
                        min="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tipo de Interés <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={tipoInteres}
                        onChange={(e) => setTipoInteres(e.target.value as InterestType)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        required
                      >
                        <option value={InterestType.SIMPLE}>Simple</option>
                        <option value={InterestType.COMPUESTO}>Compuesto</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frecuencia de Pago <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={frecuenciaPago}
                      onChange={(e) => setFrecuenciaPago(e.target.value as PaymentFrequency)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value={PaymentFrequency.MENSUAL}>Mensual</option>
                      <option value={PaymentFrequency.BIMESTRAL}>Bimestral</option>
                      <option value={PaymentFrequency.TRIMESTRAL}>Trimestral</option>
                      <option value={PaymentFrequency.SEMESTRAL}>Semestral</option>
                      <option value={PaymentFrequency.ANUAL}>Anual</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número de Cuotas <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={numeroCuotas}
                      onChange={(e) => setNumeroCuotas(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                      min="1"
                    />
                  </div>
                </div>

                {/* Payment Preview */}
                {numeroCuotas && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">Resumen de Cuotas</h4>
                    <div className="text-sm text-blue-700 space-y-1">
                      <p>Cuota estimada: {moneda === 'PEN' ? 'S/' : '$'} {getCuotaEstimada().toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                      <p className="text-xs text-blue-600 mt-2">
                        * El cronograma de pagos se generará automáticamente después de registrar la venta
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Observaciones */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observaciones
            </label>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
              placeholder="Notas adicionales sobre la venta..."
            />
          </div>

          {/* Actions */}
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
              {loading ? 'Registrando...' : 'Registrar Venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
