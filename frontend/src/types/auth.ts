import type { User, UserRole } from './user';

export interface LoginRequest {
  email: string;
  password: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dni?: string;
  role: UserRole;
  defaultWorkplaceId?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  workplaceCheck?: {
    isWorkplace: boolean;
    matchedWorkplaceId?: string;
    distanceToWorkplace?: number;
    resolvedAddress?: string;
    city?: string;
  } | null;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}
