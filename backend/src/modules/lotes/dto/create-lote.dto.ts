import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional, Min } from 'class-validator';
import { UnitStatus } from '@prisma/client';

export class CreateLoteDto {
  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID de la manzana' })
  @IsString()
  manzanaId: string;

  @ApiProperty({ example: '01', required: false, description: 'Número del lote (auto-generado si no se proporciona)' })
  @IsString()
  @IsOptional()
  numero?: string;

  @ApiProperty({ example: 120.5, required: false, description: 'Área del lote en m2 (calculada automáticamente desde dimensiones)' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  area?: number;

  @ApiProperty({ example: 50000, description: 'Precio del lote' })
  @IsNumber()
  @Min(0)
  precio: number;

  @ApiProperty({
    enum: UnitStatus,
    default: UnitStatus.DISPONIBLE,
    description: 'Estado del lote',
  })
  @IsEnum(UnitStatus)
  @IsOptional()
  status?: UnitStatus;

  @ApiProperty({
    example: '{"type":"Point","coordinates":[-77.0428,-12.0464]}',
    required: false,
    description: 'Ubicación GeoJSON del lote',
  })
  @IsString()
  @IsOptional()
  ubicacion?: string;

  @ApiProperty({
    example: '12°02\'42.4"S 77°02\'34.1"W',
    required: false,
    description: 'Coordenadas en formato texto',
  })
  @IsString()
  @IsOptional()
  coordenadas?: string;

  // Dimensiones
  @ApiProperty({ example: 10.5, required: false, description: 'Dimensión del frente en metros' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  dimensionFrente?: number;

  @ApiProperty({ example: 20.0, required: false, description: 'Dimensión del fondo en metros' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  dimensionFondo?: number;

  @ApiProperty({ example: 15.5, required: false, description: 'Dimensión izquierda en metros' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  dimensionIzquierda?: number;

  @ApiProperty({ example: 15.5, required: false, description: 'Dimensión derecha en metros' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  dimensionDerecha?: number;

  // Linderos
  @ApiProperty({ example: 'Calle Principal', required: false, description: 'Lindero del frente' })
  @IsString()
  @IsOptional()
  linderoFrente?: string;

  @ApiProperty({ example: 'Lote 5', required: false, description: 'Lindero del fondo' })
  @IsString()
  @IsOptional()
  linderoFondo?: string;

  @ApiProperty({ example: 'Lote 3', required: false, description: 'Lindero izquierdo' })
  @IsString()
  @IsOptional()
  linderoIzquierda?: string;

  @ApiProperty({ example: 'Pasaje', required: false, description: 'Lindero derecho' })
  @IsString()
  @IsOptional()
  linderoDerecha?: string;
}
