import { api } from './api';
import type { Venta, CreateVentaRequest, UpdateVentaRequest } from '../types/venta';

export interface Promotor {
  id: string;
  userId: string;
  tipo: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export const ventaService = {
  async getPromotores(): Promise<Promotor[]> {
    const response = await api.get('/ventas/promotores');
    return response.data;
  },

  async getAll(proyectoId?: string, activo?: boolean): Promise<Venta[]> {
    const params: any = {};
    if (proyectoId) params.proyectoId = proyectoId;
    if (activo !== undefined) params.activo = activo.toString();

    const response = await api.get('/ventas', { params });
    return response.data;
  },

  async getById(id: string): Promise<Venta> {
    const response = await api.get(`/ventas/${id}`);
    return response.data;
  },

  async create(data: CreateVentaRequest): Promise<Venta> {
    const response = await api.post('/ventas', data);
    return response.data;
  },

  async update(id: string, data: UpdateVentaRequest): Promise<Venta> {
    const response = await api.patch(`/ventas/${id}`, data);
    return response.data;
  },

  async revertir(id: string): Promise<{ message: string }> {
    const response = await api.post(`/ventas/${id}/revertir`);
    return response.data;
  },
};
