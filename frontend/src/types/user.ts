export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  REPRESENTANTE_LEGAL = 'REPRESENTANTE_LEGAL',
  GERENTE = 'GERENTE',
  VENDEDOR = 'VENDEDOR',
  PROMOTOR = 'PROMOTOR',
  CAJERO = 'CAJERO',
  CONTADOR = 'CONTADOR',
  VISOR = 'VISOR',
}

export enum Gender {
  MASCULINO = 'MASCULINO',
  FEMENINO = 'FEMENINO',
  OTRO = 'OTRO',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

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
}
