import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsInt,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  SaleType,
  Currency,
  InterestType,
  PaymentFrequency,
} from '@prisma/client';

// DTO para clientes adicionales
export class ClienteAdicionalDto {
  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del cliente' })
  @IsString()
  clienteId: string;
}

// DTO para comisión del promotor
export class ComisionDto {
  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del promotor' })
  @IsString()
  promotorId: string;

  @ApiProperty({ example: 500, description: 'Monto de la comisión' })
  @IsNumber()
  @Min(0)
  monto: number;
}

// DTO para cuotas personalizadas
export class CuotaPersonalizadaDto {
  @ApiProperty({ example: 1, description: 'Número de cuota' })
  @IsInt()
  @Min(1)
  numeroCuota: number;

  @ApiProperty({ example: 500, description: 'Monto de la cuota' })
  @IsNumber()
  @Min(0)
  monto: number;

  @ApiProperty({
    example: '2025-01-15',
    description: 'Fecha de vencimiento de la cuota',
  })
  @IsDateString()
  fechaVencimiento: string;
}

// DTO para bauchers
export class BaucherDto {
  @ApiProperty({
    example: 'https://storage.example.com/bauchers/abc123.jpg',
    description: 'URL del baucher',
  })
  @IsString()
  url: string;

  @ApiProperty({
    example: 'inicial',
    description: 'Tipo de baucher: inicial, venta',
  })
  @IsString()
  tipo: string;
}

export class CreateVentaDto {
  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del proyecto' })
  @IsString()
  proyectoId: string;

  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del lote' })
  @IsString()
  loteId: string;

  @ApiProperty({
    example: 'cmXXXXXXXXXX',
    description: 'ID del cliente principal',
  })
  @IsString()
  clienteId: string;

  @ApiProperty({
    type: [ClienteAdicionalDto],
    required: false,
    description: 'Clientes adicionales (copropiedad)',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ClienteAdicionalDto)
  @IsOptional()
  clientesAdicionales?: ClienteAdicionalDto[];

  @ApiProperty({ enum: SaleType, description: 'Tipo de venta' })
  @IsEnum(SaleType)
  tipo: SaleType;

  // Precios
  @ApiProperty({
    example: 50000,
    description: 'Precio original del lote (se obtiene automáticamente del lote)',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  precioLote?: number;

  @ApiProperty({
    example: 5000,
    default: 0,
    description: 'Descuento aplicado al precio',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  descuento?: number;

  @ApiProperty({
    example: 45000,
    description: 'Precio final de venta (precioLote - descuento)',
  })
  @IsNumber()
  @Min(0)
  precioVenta: number;

  @ApiProperty({
    enum: Currency,
    default: Currency.PEN,
    description: 'Moneda',
  })
  @IsEnum(Currency)
  @IsOptional()
  moneda?: Currency;

  // Financiamiento
  @ApiProperty({ example: 10000, required: false, description: 'Monto inicial' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  inicial?: number;

  @ApiProperty({
    example: 35000,
    required: false,
    description: 'Saldo a financiar (precioVenta - inicial)',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  saldo?: number;

  @ApiProperty({
    default: false,
    description: 'Si la venta incluye intereses',
  })
  @IsBoolean()
  @IsOptional()
  conInteres?: boolean;

  @ApiProperty({
    example: 12,
    required: false,
    description: 'Tasa de interés anual (%)',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  tasaInteres?: number;

  @ApiProperty({
    enum: InterestType,
    required: false,
    description: 'Tipo de interés',
  })
  @IsEnum(InterestType)
  @IsOptional()
  tipoInteres?: InterestType;

  @ApiProperty({
    enum: PaymentFrequency,
    required: false,
    description: 'Frecuencia de pago',
  })
  @IsEnum(PaymentFrequency)
  @IsOptional()
  frecuenciaPago?: PaymentFrequency;

  @ApiProperty({
    example: 12,
    required: false,
    description: 'Número de cuotas',
  })
  @IsInt()
  @IsOptional()
  @Min(1)
  numeroCuotas?: number;

  @ApiProperty({
    default: true,
    description: 'Si las cuotas son fijas (iguales) o personalizadas',
  })
  @IsBoolean()
  @IsOptional()
  cuotasFijas?: boolean;

  @ApiProperty({
    type: [CuotaPersonalizadaDto],
    required: false,
    description: 'Cuotas personalizadas (solo si cuotasFijas = false)',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CuotaPersonalizadaDto)
  @IsOptional()
  cuotasPersonalizadas?: CuotaPersonalizadaDto[];

  // Mora
  @ApiProperty({
    example: 2,
    required: false,
    description: 'Tasa de interés por mora (%)',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  tasaInteresMora?: number;

  // Comisiones
  @ApiProperty({
    type: [ComisionDto],
    required: false,
    description: 'Comisiones de promotores',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ComisionDto)
  @IsOptional()
  comisiones?: ComisionDto[];

  // Bauchers
  @ApiProperty({
    type: [BaucherDto],
    required: false,
    description: 'Bauchers de pago (inicial, venta)',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BaucherDto)
  @IsOptional()
  bauchers?: BaucherDto[];

  // Observaciones
  @ApiProperty({
    example: 'Cliente preferencial, precio especial...',
    required: false,
    description: 'Observaciones sobre la venta',
  })
  @IsString()
  @IsOptional()
  observaciones?: string;

  // Fechas y contrato
  @ApiProperty({
    example: '2025-01-01',
    required: false,
    description: 'Fecha de venta',
  })
  @IsDateString()
  @IsOptional()
  fechaVenta?: string;

  @ApiProperty({
    example: '2025-01-01',
    required: false,
    description: 'Fecha del contrato',
  })
  @IsDateString()
  @IsOptional()
  fechaContrato?: string;

  @ApiProperty({
    example: 'CONT-2025-001',
    required: false,
    description: 'Número de contrato',
  })
  @IsString()
  @IsOptional()
  numeroContrato?: string;
}
