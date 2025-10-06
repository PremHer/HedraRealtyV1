import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';
import { ProjectType, ProjectStatus } from '@prisma/client';

export class CreateProyectoDto {
  @ApiProperty({ example: 'cmgel02vt0001w3bru7ixb9o1' })
  @IsString()
  @IsNotEmpty({ message: 'La empresa es requerida' })
  empresaId: string;

  @ApiProperty({ example: 'Proyecto Las Lomas' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  nombre: string;

  @ApiProperty({ example: 'Proyecto de lotización en zona norte', required: false })
  @IsString()
  @IsOptional()
  descripcion?: string;

  @ApiProperty({ enum: ProjectType, example: ProjectType.LOTIZACION })
  @IsEnum(ProjectType)
  tipo: ProjectType;

  @ApiProperty({ enum: ProjectStatus, example: ProjectStatus.PLANIFICACION, required: false })
  @IsEnum(ProjectStatus)
  @IsOptional()
  status?: ProjectStatus;

  @ApiProperty({ example: 'Av. Los Alamos 456, Carabayllo', required: false })
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiProperty({ example: '{"type":"Point","coordinates":[-77.0428,-11.8765]}', required: false })
  @IsString()
  @IsOptional()
  ubicacion?: string;

  @ApiProperty({ example: 0, description: 'Porcentaje de avance en documentación (0-100)', required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  avanceDocumentacion?: number;

  @ApiProperty({ example: 0, description: 'Porcentaje de avance en ejecución (0-100)', required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  avanceEjecucion?: number;
}
