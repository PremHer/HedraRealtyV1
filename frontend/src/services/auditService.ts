import { api } from './api';
import type { LoginAudit, AuditStats, AuditFilterParams, PaginatedAudits } from '../types';

export const auditService = {
  async getLogins(params?: AuditFilterParams): Promise<PaginatedAudits> {
    const response = await api.get<PaginatedAudits>('/audit/logins', { params });
    return response.data;
  },

  async getStats(): Promise<AuditStats> {
    const response = await api.get<AuditStats>('/audit/stats');
    return response.data;
  },

  async getUserHistory(userId: string): Promise<LoginAudit[]> {
    const response = await api.get<LoginAudit[]>(`/audit/user/${userId}`);
    return response.data;
  },
};
