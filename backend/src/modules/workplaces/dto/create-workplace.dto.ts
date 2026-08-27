import { IsString, IsNotEmpty, IsOptional, IsNumber, IsBoolean, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWorkplaceDto {
  @ApiProperty({ description: 'Nombre de la sede u oficina', example: 'Oficina Central San Isidro' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiPropertyOptional({ description: 'Código identificador de la sede', example: 'OFIC-01' })
  @IsString()
  @IsOptional()
  codigo?: string;

  @ApiProperty({ description: 'Dirección física de la sede', example: 'Av. Rivera Navarrete 501, San Isidro, Lima' })
  @IsString()
  @IsNotEmpty()
  direccion: string;

  @ApiPropertyOptional({ description: 'Referencia de ubicación' })
  @IsString()
  @IsOptional()
  referencia?: string;

  @ApiProperty({ description: 'Latitud geográfica (GPS)', example: -12.0984 })
  @IsNumber()
  latitud: number;

  @ApiProperty({ description: 'Longitud geográfica (GPS)', example: -77.0345 })
  @IsNumber()
  longitud: number;

  @ApiPropertyOptional({ description: 'Radio de cobertura en metros (tolerancia de geocerca)', example: 150, default: 150 })
  @IsNumber()
  @Min(10)
  @Max(5000)
  @IsOptional()
  radioMetros?: number;

  @ApiPropertyOptional({ description: 'IPs públicas autorizadas de la oficina (separadas por coma)', example: '190.235.12.44, 200.48.55.10' })
  @IsString()
  @IsOptional()
  ipsAutorizadas?: string;

  @ApiPropertyOptional({ description: 'Estado activo de la sede', default: true })
  @IsBoolean()
  @IsOptional()
  esActivo?: boolean;

  @ApiPropertyOptional({ description: 'ID de la empresa asociada' })
  @IsString()
  @IsOptional()
  empresaId?: string;

  @ApiPropertyOptional({ description: 'ID del proyecto inmobiliario asociado' })
  @IsString()
  @IsOptional()
  proyectoId?: string;
}
