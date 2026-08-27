export interface Workplace {
  id: string;
  nombre: string;
  codigo?: string;
  direccion: string;
  referencia?: string;
  latitud: number;
  longitud: number;
  radioMetros: number;
  ipsAutorizadas?: string;
  esActivo: boolean;
  empresaId?: string;
  proyectoId?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users?: number;
    loginAudits?: number;
  };
}

export interface CreateWorkplaceRequest {
  nombre: string;
  codigo?: string;
  direccion: string;
  referencia?: string;
  latitud: number;
  longitud: number;
  radioMetros?: number;
  ipsAutorizadas?: string;
  esActivo?: boolean;
  empresaId?: string;
  proyectoId?: string;
}

export interface UpdateWorkplaceRequest extends Partial<CreateWorkplaceRequest> {}
