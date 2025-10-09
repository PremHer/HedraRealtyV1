import type { Proyecto } from './proyecto';
import type { Lote } from './lote';
import type { Cliente } from './cliente';
import type { User } from './user';

export const SaleType = {
  CONTADO: 'CONTADO',
  FINANCIADO: 'FINANCIADO',
} as const;
export type SaleType = typeof SaleType[keyof typeof SaleType];

export const InterestType = {
  SIMPLE: 'SIMPLE',
  COMPUESTO: 'COMPUESTO',
} as const;
export type InterestType = typeof InterestType[keyof typeof InterestType];

export const PaymentFrequency = {
  MENSUAL: 'MENSUAL',
  BIMESTRAL: 'BIMESTRAL',
  TRIMESTRAL: 'TRIMESTRAL',
  SEMESTRAL: 'SEMESTRAL',
  ANUAL: 'ANUAL',
  PERSONALIZADO: 'PERSONALIZADO',
} as const;
export type PaymentFrequency = typeof PaymentFrequency[keyof typeof PaymentFrequency];

export const PaymentStatus = {
  PENDIENTE: 'PENDIENTE',
  PAGADO: 'PAGADO',
  VENCIDO: 'VENCIDO',
  PARCIAL: 'PARCIAL',
} as const;
export type PaymentStatus = typeof PaymentStatus[keyof typeof PaymentStatus];

export interface VentaCliente {
  id: string;
  ventaId: string;
  clienteId: string;
  esPrincipal: boolean;
  cliente?: Cliente;
}

export interface Comision {
  id: string;
  ventaId: string;
  promotorId: string;
  monto: number;
  pagado: boolean;
  fechaPago?: string;
  promotor?: {
    id: string;
    userId: string;
    user?: User;
  };
}

export interface Baucher {
  id: string;
  ventaId?: string;
  pagoId?: string;
  url: string;
  tipo: string;
}

export interface Cuota {
  id: string;
  ventaId: string;
  numeroCuota: number;
  monto: number;
  fechaVencimiento: string;
  status: PaymentStatus;
  montoPagado: number;
  interesMora: number;
  createdAt: string;
  updatedAt: string;
}

export interface Pago {
  id: string;
  ventaId: string;
  cuotaId?: string;
  monto: number;
  fechaPago: string;
  metodoPago?: string;
  referencia?: string;
  registradoPor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Venta {
  id: string;
  proyectoId: string;
  loteId: string;
  clienteId: string;
  tipo: SaleType;
  precioLote: number;
  descuento: number;
  precioVenta: number;
  moneda: string;
  inicial?: number;
  saldo?: number;
  conInteres: boolean;
  tasaInteres?: number;
  tipoInteres?: InterestType;
  frecuenciaPago?: PaymentFrequency;
  numeroCuotas?: number;
  cuotasFijas?: boolean;
  tasaInteresMora?: number;
  fechaVenta: string;
  fechaContrato?: string;
  numeroContrato?: string;
  observaciones?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  proyecto?: Proyecto;
  lote?: Lote;
  cliente?: Cliente;
  clientesAdicionales?: VentaCliente[];
  comisiones?: Comision[];
  bauchers?: Baucher[];
  cuotas?: Cuota[];
  pagos?: Pago[];
  _count?: {
    cuotas: number;
    pagos: number;
  };
}

export interface ClienteAdicionalInput {
  clienteId: string;
}

export interface ComisionInput {
  promotorId: string;
  monto: number;
}

export interface BaucherInput {
  url: string;
  tipo: string;
}

export interface CuotaPersonalizadaInput {
  numeroCuota: number;
  monto: number;
  fechaVencimiento: string;
}

export interface CreateVentaRequest {
  proyectoId: string;
  loteId: string;
  clienteId: string;
  tipo: SaleType;
  precioLote: number;
  descuento?: number;
  precioVenta: number;
  moneda?: string;
  inicial?: number;
  saldo?: number;
  conInteres?: boolean;
  tasaInteres?: number;
  tipoInteres?: InterestType;
  frecuenciaPago?: PaymentFrequency;
  numeroCuotas?: number;
  cuotasFijas?: boolean;
  cuotasPersonalizadas?: CuotaPersonalizadaInput[];
  tasaInteresMora?: number;
  fechaVenta?: string;
  fechaContrato?: string;
  numeroContrato?: string;
  observaciones?: string;
  clientesAdicionales?: ClienteAdicionalInput[];
  comisiones?: ComisionInput[];
  bauchers: BaucherInput[];
}

export interface UpdateVentaRequest extends Partial<CreateVentaRequest> {}
