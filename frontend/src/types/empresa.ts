export interface Empresa {
  id: string;
  razonSocial: string;
  ruc: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  representanteLegalId: string;
  createdAt: string;
  updatedAt: string;
  representanteLegal?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  socios?: Socio[];
  _count?: {
    proyectos: number;
  };
}

export interface Socio {
  id: string;
  empresaId: string;
  nombre: string;
  apellido: string;
  dni: string;
  porcentaje: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmpresaRequest {
  razonSocial: string;
  ruc: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  representanteLegalId: string;
}

export interface UpdateEmpresaRequest {
  razonSocial?: string;
  ruc?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  representanteLegalId?: string;
}

export interface CreateSocioRequest {
  nombre: string;
  apellido: string;
  dni: string;
  porcentaje: number;
}
