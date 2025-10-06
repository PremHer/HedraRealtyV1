export const ProjectType = {
  LOTIZACION: 'LOTIZACION',
  CEMENTERIO: 'CEMENTERIO',
  EDIFICIO: 'EDIFICIO',
  OTRO: 'OTRO',
} as const;
export type ProjectType = typeof ProjectType[keyof typeof ProjectType];

export const ProjectStatus = {
  PLANIFICACION: 'PLANIFICACION',
  EN_EJECUCION: 'EN_EJECUCION',
  FINALIZADO: 'FINALIZADO',
  SUSPENDIDO: 'SUSPENDIDO',
} as const;
export type ProjectStatus = typeof ProjectStatus[keyof typeof ProjectStatus];

export const Currency = {
  PEN: 'PEN',
  USD: 'USD',
} as const;
export type Currency = typeof Currency[keyof typeof Currency];

export interface Proyecto {
  id: string;
  empresaId: string;
  nombre: string;
  descripcion?: string;
  tipo: ProjectType;
  status: ProjectStatus;
  direccion?: string;
  ciudad?: string;
  provincia?: string;
  departamento?: string;
  codigoPostal?: string;
  ubicacion?: string;
  areaTotal?: number;
  avanceDocumentacion: number;
  avanceEjecucion: number;
  fechaInicio?: string;
  fechaFinalizacion?: string;
  createdAt: string;
  updatedAt: string;
  empresa?: {
    id: string;
    razonSocial: string;
    ruc: string;
    representanteLegalId: string;
  };
  servicios?: ServicioProyecto[];
  cuentasBancarias?: CuentaBancaria[];
  _count?: {
    manzanas: number;
    ventas: number;
  };
}

export interface ServicioProyecto {
  id: string;
  proyectoId: string;
  nombre: string;
  descripcion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CuentaBancaria {
  id: string;
  proyectoId: string;
  banco: string;
  numeroCuenta: string;
  cci?: string;
  moneda: Currency;
  titular: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProyectoRequest {
  empresaId: string;
  nombre: string;
  descripcion?: string;
  tipo: ProjectType;
  status?: ProjectStatus;
  direccion?: string;
  ciudad?: string;
  provincia?: string;
  departamento?: string;
  codigoPostal?: string;
  areaTotal?: number;
  fechaInicio?: string;
  fechaFinalizacion?: string;
}

export interface UpdateProyectoRequest {
  empresaId?: string;
  nombre?: string;
  descripcion?: string;
  tipo?: ProjectType;
  status?: ProjectStatus;
  direccion?: string;
  ciudad?: string;
  provincia?: string;
  departamento?: string;
  codigoPostal?: string;
  areaTotal?: number;
  fechaInicio?: string;
  fechaFinalizacion?: string;
}

export interface CreateServicioRequest {
  nombre: string;
  descripcion?: string;
}

export interface CreateCuentaBancariaRequest {
  banco: string;
  numeroCuenta: string;
  cci?: string;
  moneda: Currency;
  titular: string;
}
