import type { Workplace } from './workplace';

export interface LoginAudit {
  id: string;
  userId?: string;
  email: string;
  status: 'SUCCESS' | 'FAILED_CREDENTIALS' | 'SUSPENDED_USER' | 'INACTIVE_USER' | string;
  
  // Red
  ipAddress: string;
  ipCountry?: string;
  ipRegion?: string;
  ipCity?: string;
  ipIsp?: string;
  ipLat?: number;
  ipLng?: number;

  // Dispositivo
  userAgent?: string;
  browser?: string;
  os?: string;
  device?: string;

  // Ubicación GPS / Geocodificación
  gpsLat?: number;
  gpsLng?: number;
  gpsAccuracy?: number;
  resolvedAddress?: string;

  // Sede
  isWorkplace: boolean;
  matchedWorkplaceId?: string;
  distanceToWorkplace?: number;

  // Alertas
  isSuspicious: boolean;
  suspiciousReason?: string;

  createdAt: string;

  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    dni?: string;
    defaultWorkplaceId?: string;
  };
  matchedWorkplace?: Workplace;
}

export interface AuditStats {
  today: {
    totalLogins: number;
    inWorkplace: number;
    outOfWorkplace: number;
    workplaceRatePercentage: number;
    failedAttempts: number;
    activeUsersToday: number;
    totalActiveUsers: number;
  };
  devices: Array<{
    device: string;
    count: number;
  }>;
}

export interface AuditFilterParams {
  userId?: string;
  search?: string;
  isWorkplace?: boolean;
  status?: string;
  workplaceId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedAudits {
  data: LoginAudit[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
