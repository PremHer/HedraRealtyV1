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
import { LotesService } from './lotes.service';
import { CreateLoteDto } from './dto/create-lote.dto';
import { UpdateLoteDto } from './dto/update-lote.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Lotes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('lotes')
export class LotesController {
  constructor(private readonly lotesService: LotesService) {}

  @Post()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Crear nuevo lote' })
  create(@Body() createLoteDto: CreateLoteDto) {
    return this.lotesService.create(createLoteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los lotes' })
  @ApiQuery({ name: 'proyectoId', required: false })
  @ApiQuery({ name: 'manzanaId', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(
    @Query('proyectoId') proyectoId?: string,
    @Query('manzanaId') manzanaId?: string,
    @Query('status') status?: string,
  ) {
    return this.lotesService.findAll(proyectoId, manzanaId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener lote por ID' })
  findOne(@Param('id') id: string) {
    return this.lotesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.REPRESENTANTE_LEGAL, UserRole.GERENTE)
  @ApiOperation({ summary: 'Actualizar lote' })
  update(@Param('id') id: string, @Body() updateLoteDto: UpdateLoteDto) {
    return this.lotesService.update(id, updateLoteDto);
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Eliminar lote' })
  remove(@Param('id') id: string) {
    return this.lotesService.remove(id);
  }
}
