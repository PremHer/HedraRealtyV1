import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsNotEmpty, IsNumber, Min, IsDateString } from 'class-validator';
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

  @ApiProperty({ example: 'Proyecto de lotizacion en zona norte', required: false })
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

  @ApiProperty({ example: 'Lima', required: false })
  @IsString()
  @IsOptional()
  ciudad?: string;

  @ApiProperty({ example: 'Lima', required: false })
  @IsString()
  @IsOptional()
  provincia?: string;

  @ApiProperty({ example: 'Lima', required: false })
  @IsString()
  @IsOptional()
  departamento?: string;

  @ApiProperty({ example: '15001', required: false })
  @IsString()
  @IsOptional()
  codigoPostal?: string;

  @ApiProperty({ example: 5000.50, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  areaTotal?: number;

  @ApiProperty({ example: '2024-01-15', required: false })
  @IsDateString()
  @IsOptional()
  fechaInicio?: string;

  @ApiProperty({ example: '2024-12-31', required: false })
  @IsDateString()
  @IsOptional()
  fechaFinalizacion?: string;
}

