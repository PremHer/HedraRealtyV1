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
import { EmpresasService } from './empresas.service';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { CreateSocioDto } from './dto/create-socio.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Empresas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('empresas')
export class EmpresasController {
  constructor(private readonly empresasService: EmpresasService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Crear nueva empresa' })
  @ApiResponse({ status: 201, description: 'Empresa creada exitosamente' })
  @ApiResponse({ status: 409, description: 'RUC ya registrado' })
  create(@Body() createEmpresaDto: CreateEmpresaDto) {
    return this.empresasService.create(createEmpresaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las empresas' })
  @ApiResponse({ status: 200, description: 'Lista de empresas' })
  findAll() {
    return this.empresasService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener empresa por ID' })
  @ApiResponse({ status: 200, description: 'Empresa encontrada' })
  @ApiResponse({ status: 404, description: 'Empresa no encontrada' })
  findOne(@Param('id') id: string) {
    return this.empresasService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar empresa' })
  @ApiResponse({ status: 200, description: 'Empresa actualizada' })
  @ApiResponse({ status: 404, description: 'Empresa no encontrada' })
  update(@Param('id') id: string, @Body() updateEmpresaDto: UpdateEmpresaDto) {
    return this.empresasService.update(id, updateEmpresaDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar empresa' })
  @ApiResponse({ status: 200, description: 'Empresa eliminada' })
  @ApiResponse({ status: 404, description: 'Empresa no encontrada' })
  @ApiResponse({ status: 400, description: 'Empresa tiene proyectos asociados' })
  remove(@Param('id') id: string) {
    return this.empresasService.remove(id);
  }

  // ============================================
  // SOCIOS
  // ============================================

  @Post(':empresaId/socios')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Agregar socio a empresa' })
  @ApiResponse({ status: 201, description: 'Socio agregado exitosamente' })
  @ApiResponse({ status: 404, description: 'Empresa no encontrada' })
  @ApiResponse({ status: 409, description: 'DNI ya registrado' })
  @ApiResponse({ status: 400, description: 'Porcentaje supera 100%' })
  addSocio(
    @Param('empresaId') empresaId: string,
    @Body() createSocioDto: CreateSocioDto,
  ) {
    return this.empresasService.addSocio(empresaId, createSocioDto);
  }

  @Patch(':empresaId/socios/:socioId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar socio' })
  @ApiResponse({ status: 200, description: 'Socio actualizado' })
  @ApiResponse({ status: 404, description: 'Socio no encontrado' })
  updateSocio(
    @Param('empresaId') empresaId: string,
    @Param('socioId') socioId: string,
    @Body() updateSocioDto: Partial<CreateSocioDto>,
  ) {
    return this.empresasService.updateSocio(empresaId, socioId, updateSocioDto);
  }

  @Delete(':empresaId/socios/:socioId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar socio' })
  @ApiResponse({ status: 200, description: 'Socio eliminado' })
  @ApiResponse({ status: 404, description: 'Socio no encontrado' })
  removeSocio(
    @Param('empresaId') empresaId: string,
    @Param('socioId') socioId: string,
  ) {
    return this.empresasService.removeSocio(empresaId, socioId);
  }
}
