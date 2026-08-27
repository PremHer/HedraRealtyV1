import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { GeolocationService } from '../../common/services/geolocation.service';
import { UserAgentParserService } from '../../common/services/user-agent-parser.service';
import { AuditFilterDto } from './dto/audit-filter.dto';

export interface RecordLoginParams {
  userId?: string;
  email: string;
  status: 'SUCCESS' | 'FAILED_CREDENTIALS' | 'SUSPENDED_USER' | 'INACTIVE_USER';
  req: any;
  gpsLat?: number;
  gpsLng?: number;
  gpsAccuracy?: number;
}

@Injectable()
export class AuditService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly geoService: GeolocationService,
    private readonly uaParserService: UserAgentParserService
  ) {}

  /**
   * Registra un intento de inicio de sesión analizando IP, ubicación, dispositivo y sede
   */
  async recordLoginAttempt(params: RecordLoginParams) {
    const { userId, email, status, req, gpsLat, gpsLng, gpsAccuracy } = params;

    // 1. Extraer IP y UserAgent
    const ipAddress = this.geoService.extractClientIp(req);
    const rawUserAgent = req.headers?.['user-agent'] || '';
    const { browser, os, device } = this.uaParserService.parse(rawUserAgent);

    // 2. Lookup de geolocalización por IP
    const geoIp = await this.geoService.lookupIp(ipAddress);

    // 3. Buscar todas las sedes activas para evaluar geocerca o IP
    const workplaces = await this.prisma.workplace.findMany({
      where: { esActivo: true },
    });

    // 4. Si el usuario tiene una sede asignada, priorizarla
    let userWorkplaceId: string | null = null;
    if (userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { defaultWorkplaceId: true },
      });
      userWorkplaceId = user?.defaultWorkplaceId || null;
    }

    let isWorkplace = false;
    let matchedWorkplaceId: string | null = null;
    let distanceToWorkplace: number | null = null;
    let suspiciousReason: string | null = null;

    const locationToEvaluate = {
      gpsLat,
      gpsLng,
      ipLat: geoIp.lat,
      ipLng: geoIp.lng,
      clientIp: ipAddress,
    };

    // Evaluar contra las sedes
    if (workplaces.length > 0) {
      // Si el usuario tiene una sede asignada específica, evaluar esa primero
      const preferredWorkplace = userWorkplaceId
        ? workplaces.find((w) => w.id === userWorkplaceId)
        : null;

      if (preferredWorkplace) {
        const evalResult = this.geoService.evaluateWorkplace(preferredWorkplace, locationToEvaluate);
        matchedWorkplaceId = preferredWorkplace.id;
        distanceToWorkplace = evalResult.distanceMeters ?? null;
        isWorkplace = evalResult.isMatch;

        if (!isWorkplace && evalResult.distanceMeters && evalResult.distanceMeters > 5000) {
          suspiciousReason = `Acceso remoto a ${(evalResult.distanceMeters / 1000).toFixed(1)} km de la sede asignada (${preferredWorkplace.nombre})`;
        }
      } else {
        // Evaluar si coincide con alguna sede registrada en el sistema
        let closestWorkplace = workplaces[0];
        let minDistance = Infinity;

        for (const wp of workplaces) {
          const evalResult = this.geoService.evaluateWorkplace(wp, locationToEvaluate);
          if (evalResult.isMatch) {
            isWorkplace = true;
            matchedWorkplaceId = wp.id;
            distanceToWorkplace = evalResult.distanceMeters ?? 0;
            break;
          }
          if (evalResult.distanceMeters != null && evalResult.distanceMeters < minDistance) {
            minDistance = evalResult.distanceMeters;
            closestWorkplace = wp;
          }
        }

        if (!isWorkplace && minDistance < Infinity) {
          matchedWorkplaceId = closestWorkplace.id;
          distanceToWorkplace = minDistance;
        }
      }
    }

    if (status === 'FAILED_CREDENTIALS') {
      suspiciousReason = 'Credenciales inválidas (intento fallido)';
    }

    // 5. Construir dirección aproximada formateada
    const addressParts = [geoIp.city, geoIp.region, geoIp.country].filter(Boolean);
    const resolvedAddress = addressParts.length > 0 ? addressParts.join(', ') : 'Ubicación Desconocida';

    // 6. Guardar en Base de Datos
    const auditRecord = await this.prisma.loginAudit.create({
      data: {
        userId,
        email,
        status,
        ipAddress,
        ipCountry: geoIp.country,
        ipRegion: geoIp.region,
        ipCity: geoIp.city,
        ipIsp: geoIp.isp,
        ipLat: geoIp.lat,
        ipLng: geoIp.lng,
        userAgent: rawUserAgent,
        browser,
        os,
        device,
        gpsLat,
        gpsLng,
        gpsAccuracy,
        resolvedAddress,
        isWorkplace,
        matchedWorkplaceId,
        distanceToWorkplace,
        isSuspicious: status !== 'SUCCESS' || (!isWorkplace && workplaces.length > 0),
        suspiciousReason,
      },
    });

    // 7. Si fue login exitoso, actualizar lastLoginAt en User
    if (status === 'SUCCESS' && userId) {
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          lastLoginAt: new Date(),
          lastLoginIp: ipAddress,
        },
      });
    }

    return auditRecord;
  }

  /**
   * Obtiene listado paginado y filtrado de auditoría de logins para el Super Admin
   */
  async findAllLogins(filter: AuditFilterDto) {
    const { userId, search, isWorkplace, status, workplaceId, startDate, endDate, page = 1, limit = 20 } = filter;

    const where: any = {};

    if (userId) {
      where.userId = userId;
    }

    if (typeof isWorkplace === 'boolean') {
      where.isWorkplace = isWorkplace;
    }

    if (status) {
      where.status = status;
    }

    if (workplaceId) {
      where.matchedWorkplaceId = workplaceId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { ipAddress: { contains: search, mode: 'insensitive' } },
        { resolvedAddress: { contains: search, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { dni: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const skip = (page - 1) * limit;

    const [total, records] = await Promise.all([
      this.prisma.loginAudit.count({ where }),
      this.prisma.loginAudit.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
              dni: true,
              defaultWorkplaceId: true,
            },
          },
          matchedWorkplace: {
            select: {
              id: true,
              nombre: true,
              direccion: true,
              latitud: true,
              longitud: true,
              radioMetros: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
    ]);

    return {
      data: records,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Estadísticas y métricas para el Super Admin
   */
  async getAuditStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalToday,
      inWorkplaceToday,
      outWorkplaceToday,
      failedAttemptsToday,
      totalUsersCount,
      activeUsersRecently,
      deviceStats,
    ] = await Promise.all([
      this.prisma.loginAudit.count({
        where: {
          createdAt: { gte: today },
          status: 'SUCCESS',
        },
      }),
      this.prisma.loginAudit.count({
        where: {
          createdAt: { gte: today },
          status: 'SUCCESS',
          isWorkplace: true,
        },
      }),
      this.prisma.loginAudit.count({
        where: {
          createdAt: { gte: today },
          status: 'SUCCESS',
          isWorkplace: false,
        },
      }),
      this.prisma.loginAudit.count({
        where: {
          createdAt: { gte: today },
          status: { not: 'SUCCESS' },
        },
      }),
      this.prisma.user.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({
        where: {
          status: 'ACTIVE',
          lastLoginAt: { gte: today },
        },
      }),
      this.prisma.loginAudit.groupBy({
        by: ['device'],
        where: { createdAt: { gte: today } },
        _count: { device: true },
      }),
    ]);

    const workplaceRate =
      totalToday > 0 ? Math.round((inWorkplaceToday / totalToday) * 100) : 0;

    return {
      today: {
        totalLogins: totalToday,
        inWorkplace: inWorkplaceToday,
        outOfWorkplace: outWorkplaceToday,
        workplaceRatePercentage: workplaceRate,
        failedAttempts: failedAttemptsToday,
        activeUsersToday: activeUsersRecently,
        totalActiveUsers: totalUsersCount,
      },
      devices: deviceStats.map((d) => ({
        device: d.device || 'Desconocido',
        count: d._count.device,
      })),
    };
  }

  /**
   * Obtiene el historial de auditoría de un usuario específico
   */
  async getUserAuditHistory(userId: string, limit = 50) {
    return this.prisma.loginAudit.findMany({
      where: { userId },
      include: {
        matchedWorkplace: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
