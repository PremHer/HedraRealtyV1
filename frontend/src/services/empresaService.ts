import { api } from './api';
import type {
  Empresa,
  CreateEmpresaRequest,
  UpdateEmpresaRequest,
  Socio,
  CreateSocioRequest,
} from '../types';

export const empresaService = {
  async getAll(): Promise<Empresa[]> {
    const response = await api.get<Empresa[]>('/empresas');
    return response.data;
  },

  async getById(id: string): Promise<Empresa> {
    const response = await api.get<Empresa>(`/empresas/${id}`);
    return response.data;
  },

  async create(data: CreateEmpresaRequest): Promise<Empresa> {
    const response = await api.post<Empresa>('/empresas', data);
    return response.data;
  },

  async update(id: string, data: UpdateEmpresaRequest): Promise<Empresa> {
    const response = await api.patch<Empresa>(`/empresas/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/empresas/${id}`);
  },

  // Socios
  async addSocio(empresaId: string, data: CreateSocioRequest): Promise<Socio> {
    const response = await api.post<Socio>(`/empresas/${empresaId}/socios`, data);
    return response.data;
  },

  async updateSocio(
    empresaId: string,
    socioId: string,
    data: Partial<CreateSocioRequest>
  ): Promise<Socio> {
    const response = await api.patch<Socio>(
      `/empresas/${empresaId}/socios/${socioId}`,
      data
    );
    return response.data;
  },

  async deleteSocio(empresaId: string, socioId: string): Promise<void> {
    await api.delete(`/empresas/${empresaId}/socios/${socioId}`);
  },
};
