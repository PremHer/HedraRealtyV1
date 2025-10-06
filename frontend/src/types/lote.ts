export const UnitStatus = {
  DISPONIBLE: 'DISPONIBLE',
  RESERVADO: 'RESERVADO',
  VENDIDO: 'VENDIDO',
  REVERTIDO: 'REVERTIDO',
} as const;
export type UnitStatus = typeof UnitStatus[keyof typeof UnitStatus];

export interface Manzana {
  id: string;
  proyectoId: string;
  codigo: string;
  nombre: string;
  createdAt: string;
  updatedAt: string;
  proyecto?: {
    id: string;
    nombre: string;
  };
}

export interface Lote {
  id: string;
  manzanaId: string;
  numero: string;
  area: number;
  precio: number;
  status: UnitStatus;
  ubicacion?: string;
  coordenadas?: string;
  dimensionFrente?: number;
  dimensionFondo?: number;
  dimensionIzquierda?: number;
  dimensionDerecha?: number;
  linderoFrente?: string;
  linderoFondo?: string;
  linderoIzquierda?: string;
  linderoDerecha?: string;
  createdAt: string;
  updatedAt: string;
  manzana?: Manzana;
  _count?: {
    ventas: number;
  };
}

export interface CreateLoteRequest {
  manzanaId: string;
  numero?: string;
  area?: number;
  precio: number;
  status?: UnitStatus;
  ubicacion?: string;
  coordenadas?: string;
  dimensionFrente?: number;
  dimensionFondo?: number;
  dimensionIzquierda?: number;
  dimensionDerecha?: number;
  linderoFrente?: string;
  linderoFondo?: string;
  linderoIzquierda?: string;
  linderoDerecha?: string;
}

export interface UpdateLoteRequest {
  manzanaId?: string;
  numero?: string;
  area?: number;
  precio?: number;
  status?: UnitStatus;
  ubicacion?: string;
  coordenadas?: string;
  dimensionFrente?: number;
  dimensionFondo?: number;
  dimensionIzquierda?: number;
  dimensionDerecha?: number;
  linderoFrente?: string;
  linderoFondo?: string;
  linderoIzquierda?: string;
  linderoDerecha?: string;
}
