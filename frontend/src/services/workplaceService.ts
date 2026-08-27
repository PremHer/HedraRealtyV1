import { api } from './api';
import type { Workplace, CreateWorkplaceRequest, UpdateWorkplaceRequest } from '../types';

export const workplaceService = {
  async getAll(): Promise<Workplace[]> {
    const response = await api.get<Workplace[]>('/workplaces');
    return response.data;
  },

  async getActive(): Promise<Workplace[]> {
    const response = await api.get<Workplace[]>('/workplaces/active');
    return response.data;
  },

  async getById(id: string): Promise<Workplace> {
    const response = await api.get<Workplace>(`/workplaces/${id}`);
    return response.data;
  },

  async create(data: CreateWorkplaceRequest): Promise<Workplace> {
    const response = await api.post<Workplace>('/workplaces', data);
    return response.data;
  },

  async update(id: string, data: UpdateWorkplaceRequest): Promise<Workplace> {
    const response = await api.patch<Workplace>(`/workplaces/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`/workplaces/${id}`);
    return response.data;
  },
};
