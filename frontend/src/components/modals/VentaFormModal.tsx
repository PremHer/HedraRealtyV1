
import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ventaService, type Promotor } from '../../services/ventaService';
import { proyectoService } from '../../services/proyectoService';
import { loteService } from '../../services/loteService';
import { clienteService } from '../../services/clienteService';
import { useAuth } from '../../contexts/AuthContext';
import type {
  Venta,
  Proyecto,
  Lote,
  Cliente,
  ClienteAdicionalInput,
  ComisionInput,
  BaucherInput,
  CuotaPersonalizadaInput,
  CreateVentaRequest,
} from '../../types';
import {
  SaleType,
  PaymentFrequency,
  InterestType,
} from '../../types/venta';

interface VentaFormModalProps {
  venta?: Venta;
  proyectoIdProp?: string;
  onClose: () => void;
  onSuccess: () => void;
}

interface ComisionForm {
  promotorId: string;
  monto: string;
}

interface BaucherForm {
  tipo: string;
  url: string;
}

interface CuotaPersonalizadaForm {
  numeroCuota: string;
  monto: string;
  fechaVencimiento: string;
}

export function VentaFormModal({ venta, proyectoIdProp, onClose, onSuccess }: VentaFormModalProps) {
  const { hasPermission } = useAuth();
  const canViewPromoters = hasPermission('users', 'read') || hasPermission('users', 'manage');
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [promotores, setPromotores] = useState<Promotor[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProyecto, setSelectedProyecto] = useState(
    venta?.proyectoId || proyectoIdProp || '',
  );
  const [selectedLote, setSelectedLote] = useState(venta?.loteId || '');
  const [selectedCliente, setSelectedCliente] = useState(venta?.clienteId || '');
  const [clientesAdicionales, setClientesAdicionales] = useState<string[]>(
    venta?.clientesAdicionales?.map((c) => c.clienteId) || [],
  );
  const [tipo, setTipo] = useState<SaleType>(venta?.tipo || SaleType.CONTADO);
  const [moneda, setMoneda] = useState(venta?.moneda || 'PEN');
  const [precioLote, setPrecioLote] = useState<number>(venta?.precioLote || 0);
  const [descuento, setDescuento] = useState<string>(
    venta?.descuento !== undefined ? venta.descuento.toString() : '0',
  );
  const [inicial, setInicial] = useState<string>(venta?.inicial?.toString() || '');
  const [conInteres, setConInteres] = useState<boolean>(venta?.conInteres || false);
  const [tasaInteres, setTasaInteres] = useState<string>(
    venta?.tasaInteres?.toString() || '',
  );
  const [tipoInteres, setTipoInteres] = useState<InterestType>(
    venta?.tipoInteres || InterestType.SIMPLE,
  );
  const [frecuenciaPago, setFrecuenciaPago] = useState<PaymentFrequency>(
    venta?.frecuenciaPago || PaymentFrequency.MENSUAL,
  );
  const [numeroCuotas, setNumeroCuotas] = useState<string>(
    venta?.numeroCuotas?.toString() || '',
  );
  const [cuotasFijas, setCuotasFijas] = useState<boolean>(
    venta?.cuotasFijas !== undefined ? venta.cuotasFijas : true,
  );
  const [tasaInteresMora, setTasaInteresMora] = useState<string>(
    venta?.tasaInteresMora?.toString() || '',
  );
  const [fechaPrimeraCuota, setFechaPrimeraCuota] = useState<string>('');
  const [observaciones, setObservaciones] = useState(venta?.observaciones || '');

  const [comisiones, setComisiones] = useState<ComisionForm[]>(
    venta?.comisiones?.length
      ? venta.comisiones.map((c) => ({ promotorId: c.promotorId, monto: c.monto.toString() }))
      : [],
  );

  const [bauchers, setBauchers] = useState<BaucherForm[]>(
    venta?.bauchers?.length
      ? venta.bauchers.map((b) => ({ tipo: b.tipo, url: b.url }))
      : [{ tipo: 'venta', url: '' }],
  );

  const [cuotasPersonalizadas, setCuotasPersonalizadas] = useState<CuotaPersonalizadaForm[]>(
    !cuotasFijas && venta?.cuotas?.length
      ? venta.cuotas.map((cuota) => ({
          numeroCuota: cuota.numeroCuota.toString(),
          monto: cuota.monto.toString(),
          fechaVencimiento: cuota.fechaVencimiento.split('T')[0],
        }))
      : [],
  );
  useEffect(() => {
    loadInitialData();
  }, [canViewPromoters]);

  useEffect(() => {
    if (selectedProyecto) {
      loadLotes(selectedProyecto);
    } else {
      setLotes([]);
      setSelectedLote('');
      setPrecioLote(0);
    }
  }, [selectedProyecto]);

  useEffect(() => {
    if (selectedLote) {
      const loteSeleccionado = lotes.find((lote) => lote.id === selectedLote);
      if (loteSeleccionado) {
        setPrecioLote(loteSeleccionado.precio);
        setDescuento((venta?.descuento ?? 0).toString() || '0');
      }
    }
  }, [selectedLote, lotes]);

  // Update baucher tipo when sale type changes
  useEffect(() => {
    if (!venta) {
      const nuevoTipoBaucher = tipo === SaleType.FINANCIADO ? 'inicial' : 'venta';
      setBauchers((prev) =>
        prev.map((baucher) => ({
          ...baucher,
          tipo: nuevoTipoBaucher,
        }))
      );
    }
  }, [tipo]);

  const loadInitialData = async () => {
    try {
      let proyectosData: Proyecto[] = [];
      let clientesData: Cliente[] = [];
      let promotoresData: Promotor[] = [];

      if (canViewPromoters) {
        const [proyectosResponse, clientesResponse, promotoresResponse] = await Promise.all([
          proyectoService.getAll(),
          clienteService.getAll(),
          ventaService.getPromotores(),
        ]);
        proyectosData = proyectosResponse;
        clientesData = clientesResponse;
        promotoresData = promotoresResponse;
      } else {
        const [proyectosResponse, clientesResponse] = await Promise.all([
          proyectoService.getAll(),
          clienteService.getAll(),
        ]);
        proyectosData = proyectosResponse;
        clientesData = clientesResponse;
      }

      setProyectos(proyectosData);
      setClientes(clientesData);
      setPromotores(promotoresData);

      if (venta?.proyectoId) {
        await loadLotes(venta.proyectoId, venta.loteId);
      } else if (proyectoIdProp) {
        await loadLotes(proyectoIdProp);
      }
    } catch (error: any) {
      console.error('Error loading initial data:', error);
      if (error.response?.status === 403) {
        setPromotores([]);
      } else {
        toast.error('Error al cargar datos iniciales');
      }
    }
  };

  const loadLotes = async (proyectoId: string, loteIdActual?: string) => {
    try {
      const lotesData = await loteService.getAll(proyectoId);
      let lotesDisponibles = lotesData.filter((lote) => lote.status === 'DISPONIBLE');

      if (loteIdActual) {
        const loteActual = lotesData.find((lote) => lote.id === loteIdActual);
        if (loteActual && !lotesDisponibles.find((l) => l.id === loteActual.id)) {
          lotesDisponibles = [loteActual, ...lotesDisponibles];
        }
      }

      setLotes(lotesDisponibles);
    } catch (error) {
      console.error('Error loading lotes:', error);
      toast.error('Error al cargar lotes');
    }
  };

  const precioVenta = Math.max(
    0,
    precioLote - (parseFloat(descuento || '0') || 0),
  );

  const saldoEstimado = (() => {
    if (tipo === SaleType.CONTADO) {
      return 0;
    }
    const inicialValor = parseFloat(inicial || '0') || 0;
    return Math.max(precioVenta - inicialValor, 0);
  })();

  // Función para calcular la siguiente fecha de pago según la frecuencia
  const calcularSiguienteFecha = (fechaBase: Date, frecuencia: PaymentFrequency): Date => {
    const nuevaFecha = new Date(fechaBase);
    switch (frecuencia) {
      case PaymentFrequency.MENSUAL:
        nuevaFecha.setMonth(nuevaFecha.getMonth() + 1);
        break;
      case PaymentFrequency.BIMESTRAL:
        nuevaFecha.setMonth(nuevaFecha.getMonth() + 2);
        break;
      case PaymentFrequency.TRIMESTRAL:
        nuevaFecha.setMonth(nuevaFecha.getMonth() + 3);
        break;
      case PaymentFrequency.SEMESTRAL:
        nuevaFecha.setMonth(nuevaFecha.getMonth() + 6);
        break;
      case PaymentFrequency.ANUAL:
        nuevaFecha.setFullYear(nuevaFecha.getFullYear() + 1);
        break;
    }
    return nuevaFecha;
  };

  // Generar cronograma con montos enteros
  const generarCronograma = () => {
    if (!cuotasFijas || !numeroCuotas || !fechaPrimeraCuota) {
      return { cuotas: [] as Array<{ numero: number; monto: number; fecha: Date }>, montoTotal: 0 };
    }

    const numCuotas = parseInt(numeroCuotas, 10);
    if (numCuotas <= 0 || saldoEstimado <= 0) {
      return { cuotas: [] as Array<{ numero: number; monto: number; fecha: Date }>, montoTotal: 0 };
    }

    let montoTotal = saldoEstimado;

    // Calcular interés si está activado
    if (conInteres) {
      const tasaDecimal = (parseFloat(tasaInteres || '0') || 0) / 100;

      if (tipoInteres === 'SIMPLE') {
        // Interés Simple: I = Capital × Tasa × Tiempo
        const interes = Math.floor(saldoEstimado * tasaDecimal);
        montoTotal = saldoEstimado + interes;
      } else {
        // Interés Compuesto: Usar fórmula de cuota fija
        // Cuota = Capital × [i(1+i)^n] / [(1+i)^n - 1]
        const tasaPorPeriodo = tasaDecimal / 12; // Tasa mensual
        const cuotaConInteres =
          saldoEstimado * (tasaPorPeriodo * Math.pow(1 + tasaPorPeriodo, numCuotas)) /
          (Math.pow(1 + tasaPorPeriodo, numCuotas) - 1);
        montoTotal = Math.floor(cuotaConInteres * numCuotas);
      }
    }

    // Calcular monto entero por cuota
    const montoBaseCuota = Math.floor(montoTotal / numCuotas);
    const residuo = montoTotal - (montoBaseCuota * numCuotas);

    const cronograma = [];
    let fechaActual = new Date(fechaPrimeraCuota);

    for (let i = 0; i < numCuotas; i++) {
      const esUltimaCuota = i === numCuotas - 1;
      const monto = esUltimaCuota ? montoBaseCuota + residuo : montoBaseCuota;

      cronograma.push({
        numero: i + 1,
        monto,
        fecha: new Date(fechaActual),
      });

      if (!esUltimaCuota) {
        fechaActual = calcularSiguienteFecha(fechaActual, frecuenciaPago);
      }
    }

    return { cuotas: cronograma, montoTotal };
  };

  const cronogramaGenerado = generarCronograma();
  const totalIntereses = cronogramaGenerado.montoTotal - saldoEstimado;
  const handleClientesAdicionalesChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(event.target.selectedOptions, (option) => option.value);
    setClientesAdicionales(values);
  };

  const handleAddComision = () => {
    setComisiones((prev) => [...prev, { promotorId: '', monto: '' }]);
  };

  const handleComisionChange = (index: number, field: keyof ComisionForm, value: string) => {
    setComisiones((prev) =>
      prev.map((comision, i) => (i === index ? { ...comision, [field]: value } : comision)),
    );
  };

  const handleRemoveComision = (index: number) => {
    setComisiones((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddBaucher = (tipo: string) => {
    setBauchers((prev) => [...prev, { tipo, url: '' }]);
  };

  const handleBaucherChange = (index: number, field: keyof BaucherForm, value: string) => {
    setBauchers((prev) =>
      prev.map((baucher, i) => (i === index ? { ...baucher, [field]: value } : baucher)),
    );
  };

  const handleRemoveBaucher = (index: number) => {
    setBauchers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddCuotaPersonalizada = () => {
    setCuotasPersonalizadas((prev) => [
      ...prev,
      { numeroCuota: (prev.length + 1).toString(), monto: '', fechaVencimiento: '' },
    ]);
  };

  const handleCuotaPersonalizadaChange = (
    index: number,
    field: keyof CuotaPersonalizadaForm,
    value: string,
  ) => {
    setCuotasPersonalizadas((prev) =>
      prev.map((cuota, i) => (i === index ? { ...cuota, [field]: value } : cuota)),
    );
  };

  const handleRemoveCuotaPersonalizada = (index: number) => {
    setCuotasPersonalizadas((prev) =>
      prev.filter((_, i) => i !== index).map((cuota, i) => ({ ...cuota, numeroCuota: (i + 1).toString() }))
    );
  };
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!selectedProyecto || !selectedLote || !selectedCliente) {
      toast.error('Complete los datos obligatorios');
      return;
    }

    if (precioLote <= 0) {
      toast.error('El lote seleccionado no tiene un precio valido');
      return;
    }

    const descuentoValor = parseFloat(descuento || '0') || 0;
    if (descuentoValor < 0 || descuentoValor > precioLote) {
      toast.error('El descuento no puede ser negativo ni superar el precio del lote');
      return;
    }

    if (bauchers.some((b) => !b.url.trim())) {
      toast.error('Complete todos los baucher con una URL valida');
      return;
    }

    if (tipo === SaleType.CONTADO) {
      const hasVentaBaucher = bauchers.some((b) => b.tipo === 'venta');
      if (!hasVentaBaucher) {
        toast.error('Debe registrar al menos un baucher de tipo "venta"');
        return;
      }
    }

    if (tipo === SaleType.FINANCIADO) {
      const hasInicialBaucher = bauchers.some((b) => b.tipo === 'inicial');
      if (!hasInicialBaucher) {
        toast.error('Debe registrar al menos un baucher de pago de inicial');
        return;
      }

      if (!inicial || (cuotasFijas && !numeroCuotas)) {
        toast.error('Complete los datos de financiamiento');
        return;
      }

      const inicialValor = parseFloat(inicial || '0') || 0;
      if (inicialValor <= 0 || inicialValor >= precioVenta) {
        toast.error('La inicial debe ser mayor a 0 y menor al precio final');
        return;
      }

      if (cuotasFijas && !fechaPrimeraCuota) {
        toast.error('Ingrese la fecha de la primera cuota');
        return;
      }

      if (!cuotasFijas) {
        if (cuotasPersonalizadas.length === 0) {
          toast.error('Agregue al menos una cuota personalizada');
          return;
        }
        const cuotasValidas = cuotasPersonalizadas.every(
          (cuota) => cuota.monto && cuota.numeroCuota && cuota.fechaVencimiento,
        );
        if (!cuotasValidas) {
          toast.error('Complete todos los campos de las cuotas personalizadas');
          return;
        }

        // Validar que el total de cuotas coincida con el saldo (o saldo + interés)
        const totalCuotas = cuotasPersonalizadas.reduce(
          (sum, c) => sum + (parseFloat(c.monto) || 0),
          0,
        );

        let totalEsperado = saldoEstimado;

        // Si hay interés, calcular el total esperado incluyendo intereses
        if (conInteres) {
          const tasaDecimal = (parseFloat(tasaInteres || '0') || 0) / 100;
          if (tipoInteres === 'SIMPLE') {
            const interes = Math.floor(saldoEstimado * tasaDecimal);
            totalEsperado = saldoEstimado + interes;
          } else {
            const numCuotas = cuotasPersonalizadas.length;
            const tasaMensual = tasaDecimal / 12;
            const cuotaPromedio =
              saldoEstimado * (tasaMensual * Math.pow(1 + tasaMensual, numCuotas)) /
              (Math.pow(1 + tasaMensual, numCuotas) - 1);
            totalEsperado = Math.floor(cuotaPromedio * numCuotas);
          }
        }

        if (totalCuotas !== totalEsperado) {
          const mensaje = conInteres
            ? `El total de cuotas (${formatCurrency(totalCuotas)}) debe ser igual al total con intereses (${formatCurrency(totalEsperado)})`
            : `El total de cuotas (${formatCurrency(totalCuotas)}) debe ser igual al saldo a financiar (${formatCurrency(saldoEstimado)})`;
          toast.error(mensaje);
          return;
        }
      }

      if (conInteres) {
        const tasaValor = parseFloat(tasaInteres || '0');
        if (!tasaValor || tasaValor <= 0) {
          toast.error('Ingrese una tasa de interes valida');
          return;
        }
      }
    }

    try {
      setLoading(true);

      const clientesAdicionalesPayload: ClienteAdicionalInput[] = clientesAdicionales
        .filter((clienteId) => clienteId !== selectedCliente)
        .map((clienteId) => ({ clienteId }));

      const comisionesPayload: ComisionInput[] = comisiones
        .filter((comision) => comision.promotorId && comision.monto)
        .map((comision) => ({
          promotorId: comision.promotorId,
          monto: parseFloat(comision.monto),
        }));

      const bauchersPayload: BaucherInput[] = bauchers.map((baucher) => ({
        tipo: baucher.tipo,
        url: baucher.url.trim(),
      }));

      const cuotasPersonalizadasPayload: CuotaPersonalizadaInput[] = !cuotasFijas
        ? cuotasPersonalizadas.map((cuota) => ({
            numeroCuota: parseInt(cuota.numeroCuota, 10),
            monto: parseFloat(cuota.monto),
            fechaVencimiento: cuota.fechaVencimiento,
          }))
        : [];

      const payload: CreateVentaRequest = {
        proyectoId: selectedProyecto,
        loteId: selectedLote,
        clienteId: selectedCliente,
        tipo,
        precioLote,
        descuento: descuentoValor,
        precioVenta,
        moneda,
        observaciones: observaciones || undefined,
        clientesAdicionales: clientesAdicionalesPayload.length ? clientesAdicionalesPayload : undefined,
        comisiones: comisionesPayload.length ? comisionesPayload : undefined,
        bauchers: bauchersPayload,
      };

      if (tipo === SaleType.FINANCIADO) {
        Object.assign(payload, {
          inicial: parseFloat(inicial || '0'),
          saldo: saldoEstimado,
          conInteres,
          frecuenciaPago,
          cuotasFijas,
          tasaInteresMora: tasaInteresMora ? parseFloat(tasaInteresMora) : undefined,
        });

        // Solo enviar numeroCuotas si son cuotas fijas
        if (cuotasFijas) {
          payload.numeroCuotas = parseInt(numeroCuotas || '0', 10);
        } else {
          // Para cuotas personalizadas, enviar el array
          payload.cuotasPersonalizadas = cuotasPersonalizadasPayload;
        }

        if (conInteres) {
          Object.assign(payload, {
            tasaInteres: parseFloat(tasaInteres || '0'),
            tipoInteres,
          });
        }
      }

      await ventaService.create(payload);
      toast.success('Venta registrada exitosamente');
      onSuccess();
    } catch (error: any) {
      console.error('Error creating venta:', error);
      toast.error(error.response?.data?.message || 'Error al registrar la venta');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    const symbol = moneda === 'PEN' ? 'S/' : '$';
    return `${symbol} ${amount.toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {venta ? 'Actualizar Venta' : 'Registrar Nueva Venta'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Informacion del Lote</h3>
            <div className={`grid grid-cols-1 ${!proyectoIdProp ? 'md:grid-cols-2' : ''} gap-4`}>
              {!proyectoIdProp && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Proyecto <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedProyecto}
                    onChange={(e) => {
                      setSelectedProyecto(e.target.value);
                      setSelectedLote('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  >
                    <option value="">Seleccione un proyecto</option>
                    {proyectos.map((proyecto) => (
                      <option key={proyecto.id} value={proyecto.id}>
                        {proyecto.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lote <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedLote}
                  onChange={(e) => setSelectedLote(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                >
                  <option value="">Seleccione un lote</option>
                  {lotes.map((lote) => (
                    <option key={lote.id} value={lote.id}>
                      {lote.manzana?.codigo ?? ''}-{lote.numero} ({formatCurrency(lote.precio)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio del Lote
                </label>
                <input
                  type="text"
                  value={formatCurrency(precioLote)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descuento
                </label>
                <input
                  type="number"
                  value={descuento}
                  onChange={(e) => setDescuento(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  min="0"
                  max={precioLote}
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio Final
                </label>
                <input
                  type="text"
                  value={formatCurrency(precioVenta)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  disabled
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Informacion del Cliente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cliente Principal <span className="text-red-500">*</span>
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Clientes Adicionales
                </label>
                <select
                  multiple
                  value={clientesAdicionales}
                  onChange={handleClientesAdicionalesChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent h-32"
                >
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombres} {cliente.apellidos} - {cliente.numeroDocumento}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Detalles de la Venta</h3>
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
                  <option value="USD">Dolares ($)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio Final
                </label>
                <input
                  type="text"
                  value={formatCurrency(precioVenta)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  disabled
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Comisiones del Promotor</h3>
            <div className="space-y-3">
              {comisiones.map((comision, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Promotor
                    </label>
                    <select
                      value={comision.promotorId}
                      onChange={(e) => handleComisionChange(index, 'promotorId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">Seleccionar promotor</option>
                      {promotores.map((promotor) => (
                        <option key={promotor.id} value={promotor.id}>
                          {promotor.user?.firstName || ''} {promotor.user?.lastName || ''} - {promotor.tipo === 'EMPLEADO' ? 'Empleado' : 'Independiente'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monto
                    </label>
                    <input
                      type="number"
                      value={comision.monto}
                      onChange={(e) => handleComisionChange(index, 'monto', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="flex items-center md:justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveComision(index)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddComision}
                className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
              >
                <Plus className="w-4 h-4" />
                Agregar comision
              </button>
            </div>
          </div>

          {tipo === SaleType.FINANCIADO && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Detalles de Financiamiento</h3>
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
                      Saldo a financiar
                    </label>
                    <input
                      type="text"
                      value={formatCurrency(saldoEstimado)}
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
                    Aplicar interes
                  </label>
                </div>

                {conInteres && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tasa de interes (%) <span className="text-red-500">*</span>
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
                        Tipo de interes <span className="text-red-500">*</span>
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
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tasa interes mora (%)
                      </label>
                      <input
                        type="number"
                        value={tasaInteresMora}
                        onChange={(e) => setTasaInteresMora(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        step="0.01"
                        min="0"
                      />
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {cuotasFijas && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Frecuencia de pago <span className="text-red-500">*</span>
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
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tipo de cuotas
                    </label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="radio"
                          name="cuotas"
                          checked={cuotasFijas}
                          onChange={() => setCuotasFijas(true)}
                        />
                        Fijas
                      </label>
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="radio"
                          name="cuotas"
                          checked={!cuotasFijas}
                          onChange={() => setCuotasFijas(false)}
                        />
                        Personalizadas
                      </label>
                    </div>
                  </div>
                </div>

                {cuotasFijas && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Numero de cuotas <span className="text-red-500">*</span>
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
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fecha de primera cuota <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={fechaPrimeraCuota}
                        onChange={(e) => setFechaPrimeraCuota(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>
                )}

                {cuotasFijas ? (
                  cronogramaGenerado.cuotas.length > 0 ? (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-blue-900 mb-3">Cronograma de Pagos</h4>
                      <div className="max-h-64 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-blue-100 sticky top-0">
                            <tr>
                              <th className="px-3 py-2 text-left text-blue-900">Cuota</th>
                              <th className="px-3 py-2 text-left text-blue-900">Monto</th>
                              <th className="px-3 py-2 text-left text-blue-900">Fecha Venc.</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cronogramaGenerado.cuotas.map((cuota) => (
                              <tr key={cuota.numero} className="border-b border-blue-200">
                                <td className="px-3 py-2 text-blue-700">Cuota {cuota.numero}</td>
                                <td className="px-3 py-2 text-blue-700 font-medium">
                                  {formatCurrency(cuota.monto)}
                                </td>
                                <td className="px-3 py-2 text-blue-700">
                                  {cuota.fecha.toLocaleDateString('es-PE')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="mt-3 pt-3 border-t border-blue-300 space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-blue-900">Saldo a financiar:</span>
                          <span className="font-medium text-blue-900">
                            {formatCurrency(saldoEstimado)}
                          </span>
                        </div>
                        {conInteres && totalIntereses > 0 && (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-blue-900">
                                Intereses ({tipoInteres === 'SIMPLE' ? 'Simple' : 'Compuesto'}):
                              </span>
                              <span className="font-medium text-blue-900">
                                {formatCurrency(totalIntereses)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm pt-1 border-t border-blue-300">
                              <span className="font-semibold text-blue-900">Total a pagar:</span>
                              <span className="font-semibold text-blue-900">
                                {formatCurrency(cronogramaGenerado.montoTotal)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-sm text-gray-600">
                        Complete el número de cuotas y la fecha de primera cuota para ver el cronograma
                      </p>
                    </div>
                  )
                ) : (
                  <div className="space-y-3">
                    {cuotasPersonalizadas.map((cuota, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Numero de cuota
                          </label>
                          <input
                            type="text"
                            value={cuota.numeroCuota}
                            readOnly
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Monto</label>
                          <input
                            type="number"
                            value={cuota.monto}
                            onChange={(e) =>
                              handleCuotaPersonalizadaChange(index, 'monto', e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            min="0"
                            step="0.01"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Fecha</label>
                          <input
                            type="date"
                            value={cuota.fechaVencimiento}
                            onChange={(e) =>
                              handleCuotaPersonalizadaChange(index, 'fechaVencimiento', e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          />
                        </div>
                        <div className="flex items-center md:justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveCuotaPersonalizada(index)}
                            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={handleAddCuotaPersonalizada}
                      className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar cuota personalizada
                    </button>

                    {/* Resumen de cuotas personalizadas */}
                    {cuotasPersonalizadas.length > 0 && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                        <h4 className="text-sm font-medium text-blue-900 mb-3">
                          Resumen de Cuotas Personalizadas
                        </h4>
                        <div className="max-h-64 overflow-y-auto mb-3">
                          <table className="w-full text-sm">
                            <thead className="bg-blue-100 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left text-blue-900">Cuota</th>
                                <th className="px-3 py-2 text-left text-blue-900">Monto</th>
                                <th className="px-3 py-2 text-left text-blue-900">Fecha Venc.</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cuotasPersonalizadas.map((cuota, index) => (
                                <tr key={index} className="border-b border-blue-200">
                                  <td className="px-3 py-2 text-blue-700">
                                    Cuota {cuota.numeroCuota || index + 1}
                                  </td>
                                  <td className="px-3 py-2 text-blue-700 font-medium">
                                    {cuota.monto ? formatCurrency(parseFloat(cuota.monto)) : '-'}
                                  </td>
                                  <td className="px-3 py-2 text-blue-700">
                                    {cuota.fechaVencimiento
                                      ? new Date(cuota.fechaVencimiento).toLocaleDateString('es-PE')
                                      : '-'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="space-y-2 pt-3 border-t border-blue-300">
                          <div className="flex justify-between text-sm">
                            <span className="text-blue-900">Saldo a financiar:</span>
                            <span className="font-medium text-blue-900">
                              {formatCurrency(saldoEstimado)}
                            </span>
                          </div>
                          {conInteres && (() => {
                            const tasaDecimal = (parseFloat(tasaInteres || '0') || 0) / 100;
                            let totalConInteres = saldoEstimado;

                            if (tipoInteres === 'SIMPLE') {
                              const interes = Math.floor(saldoEstimado * tasaDecimal);
                              totalConInteres = saldoEstimado + interes;
                            } else {
                              // Para cuotas personalizadas con interés compuesto,
                              // el cálculo es aproximado ya que las cuotas no son uniformes
                              const numCuotas = cuotasPersonalizadas.length || 1;
                              const tasaMensual = tasaDecimal / 12;
                              const cuotaPromedio =
                                saldoEstimado * (tasaMensual * Math.pow(1 + tasaMensual, numCuotas)) /
                                (Math.pow(1 + tasaMensual, numCuotas) - 1);
                              totalConInteres = Math.floor(cuotaPromedio * numCuotas);
                            }

                            const interesesCalculados = totalConInteres - saldoEstimado;

                            return (
                              <>
                                <div className="flex justify-between text-sm">
                                  <span className="text-blue-900">
                                    Intereses ({tipoInteres === 'SIMPLE' ? 'Simple' : 'Compuesto'}):
                                  </span>
                                  <span className="font-medium text-blue-900">
                                    {formatCurrency(interesesCalculados)}
                                  </span>
                                </div>
                                <div className="flex justify-between text-sm pt-1 border-t border-blue-300">
                                  <span className="font-semibold text-blue-900">Total a pagar con interés:</span>
                                  <span className="font-semibold text-blue-900">
                                    {formatCurrency(totalConInteres)}
                                  </span>
                                </div>
                              </>
                            );
                          })()}
                          <div className="flex justify-between text-sm">
                            <span className="text-blue-900">Total configurado:</span>
                            <span className="font-medium text-blue-900">
                              {formatCurrency(
                                cuotasPersonalizadas.reduce(
                                  (sum, c) => sum + (parseFloat(c.monto) || 0),
                                  0,
                                ),
                              )}
                            </span>
                          </div>
                          {(() => {
                            const totalConfigur = cuotasPersonalizadas.reduce(
                              (sum, c) => sum + (parseFloat(c.monto) || 0),
                              0,
                            );
                            let objetivo = saldoEstimado;

                            // Si hay interés, el objetivo es el total con interés
                            if (conInteres) {
                              const tasaDecimal = (parseFloat(tasaInteres || '0') || 0) / 100;
                              if (tipoInteres === 'SIMPLE') {
                                const interes = Math.floor(saldoEstimado * tasaDecimal);
                                objetivo = saldoEstimado + interes;
                              } else {
                                const numCuotas = cuotasPersonalizadas.length || 1;
                                const tasaMensual = tasaDecimal / 12;
                                const cuotaPromedio =
                                  saldoEstimado * (tasaMensual * Math.pow(1 + tasaMensual, numCuotas)) /
                                  (Math.pow(1 + tasaMensual, numCuotas) - 1);
                                objetivo = Math.floor(cuotaPromedio * numCuotas);
                              }
                            }

                            const falta = objetivo - totalConfigur;

                            return (
                              <div className="flex justify-between text-sm">
                                <span className="text-blue-900">Falta configurar:</span>
                                <span
                                  className={`font-medium ${
                                    falta === 0 ? 'text-green-600' : 'text-red-600'
                                  }`}
                                >
                                  {formatCurrency(falta)}
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Observaciones</label>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
              placeholder="Notas adicionales sobre la venta..."
            />
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bauchers de Pago</h3>
            <div className="space-y-3">
              {bauchers.map((baucher, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
                    <select
                      value={baucher.tipo}
                      onChange={(e) => handleBaucherChange(index, 'tipo', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {tipo === SaleType.FINANCIADO ? (
                        <option value="inicial">Pago de inicial</option>
                      ) : (
                        <option value="venta">Pago de venta</option>
                      )}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">URL del baucher</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={baucher.url}
                        onChange={(e) => handleBaucherChange(index, 'url', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="https://..."
                      />
                      {bauchers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveBaucher(index)}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddBaucher('venta')}
                  className="flex items-center gap-2 text-primary-600 hover:text-primary-700"
                >
                  <Plus className="w-4 h-4" />
                  Agregar baucher
                </button>
              </div>
            </div>
          </div>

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
              {loading ? 'Guardando...' : venta ? 'Actualizar Venta' : 'Registrar Venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}









