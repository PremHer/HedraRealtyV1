import { api } from './api';
import type { Manzana } from '../types/lote';

interface CreateManzanaRequest {
  proyectoId: string;
  codigo: string;
  nombre: string;
}

interface UpdateManzanaRequest {
  proyectoId?: string;
  codigo?: string;
  nombre?: string;
}

export const manzanaService = {
  async getAll(proyectoId?: string): Promise<Manzana[]> {
    const params: any = {};
    if (proyectoId) params.proyectoId = proyectoId;

    const response = await api.get('/manzanas', { params });
    return response.data;
  },

  async getById(id: string): Promise<Manzana> {
    const response = await api.get(`/manzanas/${id}`);
    return response.data;
  },

  async create(data: CreateManzanaRequest): Promise<Manzana> {
    const response = await api.post('/manzanas', data);
    return response.data;
  },

  async update(id: string, data: UpdateManzanaRequest): Promise<Manzana> {
    const response = await api.patch(`/manzanas/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/manzanas/${id}`);
  },
};
