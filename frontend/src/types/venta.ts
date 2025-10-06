import type { Proyecto } from './proyecto';
import type { Lote } from './lote';
import type { Cliente } from './cliente';

export enum SaleType {
  CONTADO = 'CONTADO',
  FINANCIADO = 'FINANCIADO',
}

export enum Currency {
  PEN = 'PEN',
  USD = 'USD',
}

export enum InterestType {
  SIMPLE = 'SIMPLE',
  COMPUESTO = 'COMPUESTO',
}

export enum PaymentFrequency {
  MENSUAL = 'MENSUAL',
  BIMESTRAL = 'BIMESTRAL',
  TRIMESTRAL = 'TRIMESTRAL',
  SEMESTRAL = 'SEMESTRAL',
  ANUAL = 'ANUAL',
  PERSONALIZADO = 'PERSONALIZADO',
}

export enum PaymentStatus {
  PENDIENTE = 'PENDIENTE',
  PAGADO = 'PAGADO',
  VENCIDO = 'VENCIDO',
  PARCIAL = 'PARCIAL',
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
  precioVenta: number;
  moneda: Currency;
  inicial?: number;
  saldo?: number;
  conInteres: boolean;
  tasaInteres?: number;
  tipoInteres?: InterestType;
  frecuenciaPago?: PaymentFrequency;
  numeroCuotas?: number;
  tasaInteresMora?: number;
  fechaVenta: string;
  fechaContrato?: string;
  numeroContrato?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  proyecto?: Proyecto;
  lote?: Lote;
  cliente?: Cliente;
  cuotas?: Cuota[];
  pagos?: Pago[];
  _count?: {
    cuotas: number;
    pagos: number;
  };
}

export interface CreateVentaRequest {
  proyectoId: string;
  loteId: string;
  clienteId: string;
  tipo: SaleType;
  precioVenta: number;
  moneda?: Currency;
  inicial?: number;
  saldo?: number;
  conInteres?: boolean;
  tasaInteres?: number;
  tipoInteres?: InterestType;
  frecuenciaPago?: PaymentFrequency;
  numeroCuotas?: number;
  tasaInteresMora?: number;
  fechaVenta?: string;
  fechaContrato?: string;
  numeroContrato?: string;
}

export interface UpdateVentaRequest {
  tipo?: SaleType;
  precioVenta?: number;
  moneda?: Currency;
  inicial?: number;
  saldo?: number;
  conInteres?: boolean;
  tasaInteres?: number;
  tipoInteres?: InterestType;
  frecuenciaPago?: PaymentFrequency;
  numeroCuotas?: number;
  tasaInteresMora?: number;
  fechaVenta?: string;
  fechaContrato?: string;
  numeroContrato?: string;
}
