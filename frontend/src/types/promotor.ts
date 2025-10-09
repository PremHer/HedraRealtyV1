import type { User } from './user';

export const PromotorType = {
  INDEPENDIENTE: 'INDEPENDIENTE',
  EMPLEADO: 'EMPLEADO',
} as const;
export type PromotorType = typeof PromotorType[keyof typeof PromotorType];

export interface Promotor {
  id: string;
  userId: string | null;
  tipo: PromotorType;
  nombres: string;
  apellidos: string;
  dni: string;
  email?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  sueldoBasico: number | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  user?: User;
  _count?: {
    comisiones: number;
  };
}

export interface CreatePromotorRequest {
  tipo: PromotorType;
  // Para EMPLEADO
  userId?: string;
  // Para INDEPENDIENTE
  nombres?: string;
  apellidos?: string;
  dni?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  sueldoBasico?: number;
}

export interface UpdatePromotorRequest extends Partial<CreatePromotorRequest> {}
