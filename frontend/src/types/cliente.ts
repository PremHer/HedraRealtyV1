export interface Cliente {
  id: string;
  nombres: string;
  apellidos: string;
  tipoDocumento: string;
  numeroDocumento: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  canalCaptacion?: string;
  esProspecto: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    ventas: number;
  };
}

export interface CreateClienteRequest {
  nombres: string;
  apellidos: string;
  tipoDocumento?: string;
  numeroDocumento: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  canalCaptacion?: string;
  esProspecto?: boolean;
}

export interface UpdateClienteRequest {
  nombres?: string;
  apellidos?: string;
  tipoDocumento?: string;
  numeroDocumento?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  canalCaptacion?: string;
  esProspecto?: boolean;
}
