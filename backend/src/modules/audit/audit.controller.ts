import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { AuditFilterDto } from './dto/audit-filter.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Auditoría y Control de Accesos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logins')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Obtener listado de auditoría de inicios de sesión' })
  @ApiResponse({ status: 200, description: 'Listado obtenido exitosamente' })
  findAllLogins(@Query() filter: AuditFilterDto) {
    return this.auditService.findAllLogins(filter);
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Obtener estadísticas y KPIs de asistencia/accesos del día' })
  getAuditStats() {
    return this.auditService.getAuditStats();
  }

  @Get('user/:userId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Obtener historial de inicios de sesión de un usuario específico' })
  getUserAuditHistory(@Param('userId') userId: string) {
    return this.auditService.getUserAuditHistory(userId);
  }
}
