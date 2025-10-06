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
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { UpdateVentaDto } from './dto/update-venta.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Ventas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  @Post()
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.REPRESENTANTE_LEGAL,
    UserRole.GERENTE,
    UserRole.VENDEDOR,
  )
  @ApiOperation({ summary: 'Registrar nueva venta' })
  create(@Body() createVentaDto: CreateVentaDto, @Request() req: any) {
    return this.ventasService.create(createVentaDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las ventas' })
  @ApiQuery({ name: 'proyectoId', required: false })
  @ApiQuery({ name: 'activo', required: false })
  findAll(
    @Query('proyectoId') proyectoId?: string,
    @Query('activo') activo?: string,
  ) {
    const activoBool =
      activo !== undefined ? activo === 'true' : undefined;
    return this.ventasService.findAll(proyectoId, activoBool);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener venta por ID' })
  findOne(@Param('id') id: string) {
    return this.ventasService.findOne(id);
  }

  @Patch(':id')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.REPRESENTANTE_LEGAL,
    UserRole.GERENTE,
  )
  @ApiOperation({ summary: 'Actualizar venta' })
  update(@Param('id') id: string, @Body() updateVentaDto: UpdateVentaDto) {
    return this.ventasService.update(id, updateVentaDto);
  }

  @Post(':id/revertir')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL)
  @ApiOperation({ summary: 'Revertir venta' })
  revertir(@Param('id') id: string, @Request() req: any) {
    return this.ventasService.revertir(id, req.user.id);
  }
}
