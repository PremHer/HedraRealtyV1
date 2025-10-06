import { api } from './api';
import type { Cliente, CreateClienteRequest, UpdateClienteRequest } from '../types';

export const clienteService = {
  async getAll(esProspecto?: boolean): Promise<Cliente[]> {
    const params = esProspecto !== undefined ? { esProspecto: esProspecto.toString() } : {};
    const response = await api.get('/clientes', { params });
    return response.data;
  },

  async getById(id: string): Promise<Cliente> {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
  },

  async create(data: CreateClienteRequest): Promise<Cliente> {
    const response = await api.post('/clientes', data);
    return response.data;
  },

  async update(id: string, data: UpdateClienteRequest): Promise<Cliente> {
    const response = await api.patch(`/clientes/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/clientes/${id}`);
  },

  async convertirACliente(id: string): Promise<Cliente> {
    const response = await api.patch(`/clientes/${id}/convertir-cliente`);
    return response.data;
  },
};
