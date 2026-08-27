import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { WorkplacesService } from './workplaces.service';
import { CreateWorkplaceDto } from './dto/create-workplace.dto';
import { UpdateWorkplaceDto } from './dto/update-workplace.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Sedes y Lugares de Trabajo')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('workplaces')
export class WorkplacesController {
  constructor(private readonly workplacesService: WorkplacesService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear nueva sede de trabajo' })
  @ApiResponse({ status: 201, description: 'Sede creada exitosamente' })
  create(@Body() createWorkplaceDto: CreateWorkplaceDto) {
    return this.workplacesService.create(createWorkplaceDto);
  }

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Listar todas las sedes de trabajo' })
  findAll() {
    return this.workplacesService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Listar sedes activas (para selección en formularios)' })
  findActive() {
    return this.workplacesService.findActive();
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Obtener detalle de una sede' })
  findOne(@Param('id') id: string) {
    return this.workplacesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar sede de trabajo' })
  update(@Param('id') id: string, @Body() updateWorkplaceDto: UpdateWorkplaceDto) {
    return this.workplacesService.update(id, updateWorkplaceDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar sede de trabajo' })
  remove(@Param('id') id: string) {
    return this.workplacesService.remove(id);
  }
}
