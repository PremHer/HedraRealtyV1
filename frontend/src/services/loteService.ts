import { api } from './api';
import type { Lote, CreateLoteRequest, UpdateLoteRequest } from '../types/lote';

export const loteService = {
  async getAll(
    proyectoId?: string,
    manzanaId?: string,
    status?: string,
  ): Promise<Lote[]> {
    const params: any = {};
    if (proyectoId) params.proyectoId = proyectoId;
    if (manzanaId) params.manzanaId = manzanaId;
    if (status) params.status = status;

    const response = await api.get('/lotes', { params });
    return response.data;
  },

  async getById(id: string): Promise<Lote> {
    const response = await api.get(`/lotes/${id}`);
    return response.data;
  },

  async create(data: CreateLoteRequest): Promise<Lote> {
    const response = await api.post('/lotes', data);
    return response.data;
  },

  async update(id: string, data: UpdateLoteRequest): Promise<Lote> {
    const response = await api.patch(`/lotes/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/lotes/${id}`);
  },
};
