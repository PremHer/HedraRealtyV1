import type { Workplace } from './workplace';

export const UserRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  REPRESENTANTE_LEGAL: 'REPRESENTANTE_LEGAL',
  GERENTE: 'GERENTE',
  VENDEDOR: 'VENDEDOR',
  PROMOTOR: 'PROMOTOR',
  CAJERO: 'CAJERO',
  CONTADOR: 'CONTADOR',
  VISOR: 'VISOR',
} as const;
export type UserRole = typeof UserRole[keyof typeof UserRole];

export const Gender = {
  MASCULINO: 'MASCULINO',
  FEMENINO: 'FEMENINO',
  OTRO: 'OTRO',
} as const;
export type Gender = typeof Gender[keyof typeof Gender];

export const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
} as const;
export type UserStatus = typeof UserStatus[keyof typeof UserStatus];

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  dni?: string;
  phone?: string;
  birthDate?: string;
  gender?: Gender;
  status: UserStatus;
  defaultWorkplaceId?: string;
  workplace?: Workplace;
  lastLoginAt?: string;
  lastLoginIp?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  dni?: string;
  phone?: string;
  birthDate?: string;
  gender?: Gender;
  defaultWorkplaceId?: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  dni?: string;
  phone?: string;
  birthDate?: string;
  gender?: Gender;
  status?: UserStatus;
  defaultWorkplaceId?: string | null;
}
