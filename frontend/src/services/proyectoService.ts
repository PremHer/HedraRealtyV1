import { api } from './api';
import type {
  Proyecto,
  CreateProyectoRequest,
  UpdateProyectoRequest,
  ServicioProyecto,
  CreateServicioRequest,
  CuentaBancaria,
  CreateCuentaBancariaRequest,
} from '../types';

export const proyectoService = {
  async getAll(empresaId?: string): Promise<Proyecto[]> {
    const params = empresaId ? { empresaId } : {};
    const response = await api.get<Proyecto[]>('/proyectos', { params });
    return response.data;
  },

  async getById(id: string): Promise<Proyecto> {
    const response = await api.get<Proyecto>(`/proyectos/${id}`);
    return response.data;
  },

  async create(data: CreateProyectoRequest): Promise<Proyecto> {
    const response = await api.post<Proyecto>('/proyectos', data);
    return response.data;
  },

  async update(id: string, data: UpdateProyectoRequest): Promise<Proyecto> {
    const response = await api.patch<Proyecto>(`/proyectos/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/proyectos/${id}`);
  },

  // Servicios
  async addServicio(
    proyectoId: string,
    data: CreateServicioRequest
  ): Promise<ServicioProyecto> {
    const response = await api.post<ServicioProyecto>(
      `/proyectos/${proyectoId}/servicios`,
      data
    );
    return response.data;
  },

  async deleteServicio(proyectoId: string, servicioId: string): Promise<void> {
    await api.delete(`/proyectos/${proyectoId}/servicios/${servicioId}`);
  },

  // Cuentas Bancarias
  async addCuentaBancaria(
    proyectoId: string,
    data: CreateCuentaBancariaRequest
  ): Promise<CuentaBancaria> {
    const response = await api.post<CuentaBancaria>(
      `/proyectos/${proyectoId}/cuentas-bancarias`,
      data
    );
    return response.data;
  },

  async deleteCuentaBancaria(proyectoId: string, cuentaId: string): Promise<void> {
    await api.delete(`/proyectos/${proyectoId}/cuentas-bancarias/${cuentaId}`);
  },
};
