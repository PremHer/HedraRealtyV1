import { api } from './api';
import type { Promotor, CreatePromotorRequest, UpdatePromotorRequest } from '../types/promotor';

export const promotorService = {
  async getAll(): Promise<Promotor[]> {
    const response = await api.get('/promotores');
    return response.data;
  },

  async getById(id: string): Promise<Promotor> {
    const response = await api.get(`/promotores/${id}`);
    return response.data;
  },

  async getByUserId(userId: string): Promise<Promotor> {
    const response = await api.get(`/promotores/user/${userId}`);
    return response.data;
  },

  async create(data: CreatePromotorRequest): Promise<Promotor> {
    const response = await api.post('/promotores', data);
    return response.data;
  },

  async update(id: string, data: UpdatePromotorRequest): Promise<Promotor> {
    const response = await api.patch(`/promotores/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete(`/promotores/${id}`);
    return response.data;
  },
};
