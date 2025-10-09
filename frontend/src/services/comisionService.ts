import { api } from './api';

export interface Comision {
  id: string;
  ventaId: string;
  promotorId: string;
  monto: number;
  pagado: boolean;
  fechaPago?: string;
  createdAt: string;
  updatedAt: string;
  venta: {
    id: string;
    tipo: string;
    moneda: string;
    precioVenta: number;
    fechaVenta: string;
    proyecto: {
      id: string;
      nombre: string;
    };
    lote: {
      id: string;
      numero: string;
      manzana: {
        nombre: string;
      };
    };
    cliente: {
      id: string;
      firstName: string;
      lastName: string;
    };
  };
  promotor: {
    id: string;
    tipo: string;
    nombres: string;
    apellidos: string;
    user?: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
  };
}

export interface ResumenComisiones {
  totalComisiones: number;
  totalPagado: number;
  totalPendiente: number;
  cantidadTotal: number;
  cantidadPagadas: number;
  cantidadPendientes: number;
}

export interface EstadisticasPromotor extends ResumenComisiones {
  promotorId: string;
}

export interface PagarComisionRequest {
  fechaPago: string;
  observaciones?: string;
}

export const comisionService = {
  getAll: async (params?: {
    promotorId?: string;
    pagado?: boolean;
    proyectoId?: string;
  }): Promise<Comision[]> => {
    const queryParams = new URLSearchParams();
    if (params?.promotorId) queryParams.append('promotorId', params.promotorId);
    if (params?.pagado !== undefined) queryParams.append('pagado', params.pagado.toString());
    if (params?.proyectoId) queryParams.append('proyectoId', params.proyectoId);

    const response = await api.get(`/comisiones?${queryParams.toString()}`);
    return response.data;
  },

  getById: async (id: string): Promise<Comision> => {
    const response = await api.get(`/comisiones/${id}`);
    return response.data;
  },

  pagar: async (id: string, data: PagarComisionRequest): Promise<Comision> => {
    const response = await api.patch(`/comisiones/${id}/pagar`, data);
    return response.data;
  },

  revertirPago: async (id: string): Promise<Comision> => {
    const response = await api.patch(`/comisiones/${id}/revertir-pago`);
    return response.data;
  },

  getResumen: async (proyectoId?: string): Promise<ResumenComisiones> => {
    const queryParams = proyectoId ? `?proyectoId=${proyectoId}` : '';
    const response = await api.get(`/comisiones/resumen${queryParams}`);
    return response.data;
  },

  getEstadisticasPromotor: async (promotorId: string): Promise<EstadisticasPromotor> => {
    const response = await api.get(`/comisiones/estadisticas/${promotorId}`);
    return response.data;
  },
};
