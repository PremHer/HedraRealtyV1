import { api } from './api';

export interface CreatePagoRequest {
  ventaId: string;
  cuotaId?: string;
  monto: number;
  fechaPago: string;
  metodoPago?: string;
  referencia?: string;
  urlBaucher: string;
}

export const pagoService = {
  create: async (data: CreatePagoRequest) => {
    const response = await api.post('/pagos', data);
    return response.data;
  },
};
