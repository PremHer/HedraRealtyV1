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
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ManzanasService } from './manzanas.service';
import { CreateManzanaDto } from './dto/create-manzana.dto';
import { UpdateManzanaDto } from './dto/update-manzana.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Manzanas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('manzanas')
export class ManzanasController {
  constructor(private readonly manzanasService: ManzanasService) {}

  @Post()
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.REPRESENTANTE_LEGAL,
    UserRole.GERENTE,
  )
  @ApiOperation({ summary: 'Crear nueva manzana' })
  create(@Body() createManzanaDto: CreateManzanaDto) {
    return this.manzanasService.create(createManzanaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las manzanas' })
  @ApiQuery({ name: 'proyectoId', required: false })
  findAll(@Query('proyectoId') proyectoId?: string) {
    return this.manzanasService.findAll(proyectoId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener manzana por ID' })
  findOne(@Param('id') id: string) {
    return this.manzanasService.findOne(id);
  }

  @Patch(':id')
  @Roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.REPRESENTANTE_LEGAL,
    UserRole.GERENTE,
  )
  @ApiOperation({ summary: 'Actualizar manzana' })
  update(@Param('id') id: string, @Body() updateManzanaDto: UpdateManzanaDto) {
    return this.manzanasService.update(id, updateManzanaDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar manzana' })
  remove(@Param('id') id: string) {
    return this.manzanasService.remove(id);
  }
}
