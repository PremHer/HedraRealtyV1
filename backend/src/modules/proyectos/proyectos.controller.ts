import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ProyectosService } from './proyectos.service';
import { CreateProyectoDto } from './dto/create-proyecto.dto';
import { UpdateProyectoDto } from './dto/update-proyecto.dto';
import { CreateServicioDto } from './dto/create-servicio.dto';
import { CreateCuentaBancariaDto } from './dto/create-cuenta-bancaria.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Proyectos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('proyectos')
export class ProyectosController {
  constructor(private readonly proyectosService: ProyectosService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo proyecto (requiere ser representante legal)' })
  @ApiResponse({ status: 201, description: 'Proyecto creado exitosamente' })
  @ApiResponse({ status: 404, description: 'Empresa no encontrada' })
  @ApiResponse({ status: 400, description: 'No es representante legal' })
  create(@Body() createProyectoDto: CreateProyectoDto, @CurrentUser() user: any) {
    return this.proyectosService.create(createProyectoDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Listar proyectos' })
  @ApiQuery({ name: 'empresaId', required: false, description: 'Filtrar por empresa' })
  @ApiResponse({ status: 200, description: 'Lista de proyectos' })
  findAll(@Query('empresaId') empresaId?: string) {
    return this.proyectosService.findAll(empresaId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener proyecto por ID' })
  @ApiResponse({ status: 200, description: 'Proyecto encontrado' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  findOne(@Param('id') id: string) {
    return this.proyectosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar proyecto (requiere ser representante legal)' })
  @ApiResponse({ status: 200, description: 'Proyecto actualizado' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  @ApiResponse({ status: 400, description: 'No es representante legal' })
  update(
    @Param('id') id: string,
    @Body() updateProyectoDto: UpdateProyectoDto,
    @CurrentUser() user: any,
  ) {
    return this.proyectosService.update(id, updateProyectoDto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar proyecto (requiere ser representante legal de la empresa)' })
  @ApiResponse({ status: 200, description: 'Proyecto eliminado' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  @ApiResponse({ status: 403, description: 'No tienes permisos para eliminar este proyecto' })
  @ApiResponse({ status: 400, description: 'Proyecto tiene ventas' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.proyectosService.remove(id, user.id);
  }

  // ============================================
  // SERVICIOS
  // ============================================

  @Post(':proyectoId/servicios')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.GERENTE)
  @ApiOperation({ summary: 'Agregar servicio al proyecto' })
  @ApiResponse({ status: 201, description: 'Servicio agregado' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  addServicio(
    @Param('proyectoId') proyectoId: string,
    @Body() createServicioDto: CreateServicioDto,
  ) {
    return this.proyectosService.addServicio(proyectoId, createServicioDto);
  }

  @Delete(':proyectoId/servicios/:servicioId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.GERENTE)
  @ApiOperation({ summary: 'Eliminar servicio del proyecto' })
  @ApiResponse({ status: 200, description: 'Servicio eliminado' })
  @ApiResponse({ status: 404, description: 'Servicio no encontrado' })
  removeServicio(
    @Param('proyectoId') proyectoId: string,
    @Param('servicioId') servicioId: string,
  ) {
    return this.proyectosService.removeServicio(proyectoId, servicioId);
  }

  // ============================================
  // CUENTAS BANCARIAS
  // ============================================

  @Post(':proyectoId/cuentas-bancarias')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.GERENTE)
  @ApiOperation({ summary: 'Agregar cuenta bancaria al proyecto' })
  @ApiResponse({ status: 201, description: 'Cuenta bancaria agregada' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  addCuentaBancaria(
    @Param('proyectoId') proyectoId: string,
    @Body() createCuentaDto: CreateCuentaBancariaDto,
  ) {
    return this.proyectosService.addCuentaBancaria(proyectoId, createCuentaDto);
  }

  @Delete(':proyectoId/cuentas-bancarias/:cuentaId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.GERENTE)
  @ApiOperation({ summary: 'Eliminar cuenta bancaria del proyecto' })
  @ApiResponse({ status: 200, description: 'Cuenta bancaria eliminada' })
  @ApiResponse({ status: 404, description: 'Cuenta no encontrada' })
  removeCuentaBancaria(
    @Param('proyectoId') proyectoId: string,
    @Param('cuentaId') cuentaId: string,
  ) {
    return this.proyectosService.removeCuentaBancaria(proyectoId, cuentaId);
  }
}
