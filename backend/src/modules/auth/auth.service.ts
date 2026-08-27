import { Injectable, UnauthorizedException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  async validateUser(email: string, password: string, req?: any): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        workplace: true,
      },
    });

    if (!user) {
      if (req) {
        await this.auditService.recordLoginAttempt({
          email,
          status: 'FAILED_CREDENTIALS',
          req,
          gpsLat: req.body?.latitude,
          gpsLng: req.body?.longitude,
          gpsAccuracy: req.body?.accuracy,
        });
      }
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      if (req) {
        await this.auditService.recordLoginAttempt({
          userId: user.id,
          email,
          status: 'FAILED_CREDENTIALS',
          req,
          gpsLat: req.body?.latitude,
          gpsLng: req.body?.longitude,
          gpsAccuracy: req.body?.accuracy,
        });
      }
      return null;
    }

    if (user.status !== 'ACTIVE') {
      if (req) {
        await this.auditService.recordLoginAttempt({
          userId: user.id,
          email,
          status: user.status === 'SUSPENDED' ? 'SUSPENDED_USER' : 'INACTIVE_USER',
          req,
          gpsLat: req.body?.latitude,
          gpsLng: req.body?.longitude,
          gpsAccuracy: req.body?.accuracy,
        });
      }
      throw new UnauthorizedException('Usuario inactivo o suspendido');
    }

    const { password: _, ...result } = user;
    return result;
  }

  async register(registerDto: RegisterDto) {
    // Verificar si el usuario ya existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('El email ya esta registrado');
    }

    // Verificar si el DNI ya existe (si se proporciona)
    if (registerDto.dni) {
      const existingDni = await this.prisma.user.findUnique({
        where: { dni: registerDto.dni },
      });

      if (existingDni) {
        throw new ConflictException('El DNI ya esta registrado');
      }
    }

    // Hash de la contrasena
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Crear usuario
    const user = await this.prisma.user.create({
      data: {
        ...registerDto,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    // Generar tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      user,
      ...tokens,
    };
  }

  async login(user: any, req?: any, loginDto?: LoginDto) {
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    // Registrar auditoría de login exitoso
    let auditRecord: any = null;
    if (req) {
      auditRecord = await this.auditService.recordLoginAttempt({
        userId: user.id,
        email: user.email,
        status: 'SUCCESS',
        req,
        gpsLat: loginDto?.latitude,
        gpsLng: loginDto?.longitude,
        gpsAccuracy: loginDto?.accuracy,
      });
    }

    return {
      user,
      ...tokens,
      workplaceCheck: auditRecord
        ? {
            isWorkplace: auditRecord.isWorkplace,
            matchedWorkplaceId: auditRecord.matchedWorkplaceId,
            distanceToWorkplace: auditRecord.distanceToWorkplace,
            resolvedAddress: auditRecord.resolvedAddress,
            city: auditRecord.ipCity,
          }
        : null,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'your-super-secret-refresh-key-change-in-production',
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          defaultWorkplaceId: true,
          workplace: true,
        },
      });

      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException('Token invalido');
      }

      const tokens = await this.generateTokens(user.id, user.email, user.role);

      return {
        user,
        ...tokens,
      };
    } catch (error) {
      throw new UnauthorizedException('Token invalido o expirado');
    }
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_SECRET') || 'your-super-secret-jwt-key-change-in-production',
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '10h',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'your-super-secret-refresh-key-change-in-production',
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '14h',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        dni: true,
        role: true,
        status: true,
        defaultWorkplaceId: true,
        workplace: {
          select: {
            id: true,
            nombre: true,
            direccion: true,
            radioMetros: true,
          },
        },
        lastLoginAt: true,
        lastLoginIp: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return user;
  }
}
