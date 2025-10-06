import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  IsDateString,
} from 'class-validator';
import {
  SaleType,
  Currency,
  InterestType,
  PaymentFrequency,
} from '@prisma/client';

export class CreateVentaDto {
  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del proyecto' })
  @IsString()
  proyectoId: string;

  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del lote' })
  @IsString()
  loteId: string;

  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del cliente' })
  @IsString()
  clienteId: string;

  @ApiProperty({
    enum: SaleType,
    default: SaleType.FINANCIADO,
    description: 'Tipo de venta',
  })
  @IsEnum(SaleType)
  tipo: SaleType;

  @ApiProperty({ example: 50000, description: 'Precio de venta' })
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
  @ApiProperty({
    example: 10000,
    required: false,
    description: 'Monto inicial',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  inicial?: number;

  @ApiProperty({
    example: 40000,
    required: false,
    description: 'Saldo a financiar',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  saldo?: number;

  @ApiProperty({
    example: true,
    required: false,
    description: 'Si lleva interés',
  })
  @IsBoolean()
  @IsOptional()
  conInteres?: boolean;

  @ApiProperty({
    example: 12.5,
    required: false,
    description: 'Tasa de interés anual (%)',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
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
    example: 24,
    required: false,
    description: 'Número de cuotas',
  })
  @IsInt()
  @IsOptional()
  @Min(1)
  numeroCuotas?: number;

  // Mora
  @ApiProperty({
    example: 2.5,
    required: false,
    description: 'Tasa de interés por mora (%)',
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  tasaInteresMora?: number;

  // Fechas y contrato
  @ApiProperty({
    example: '2024-01-15',
    required: false,
    description: 'Fecha de venta',
  })
  @IsDateString()
  @IsOptional()
  fechaVenta?: string;

  @ApiProperty({
    example: '2024-01-20',
    required: false,
    description: 'Fecha de contrato',
  })
  @IsDateString()
  @IsOptional()
  fechaContrato?: string;

  @ApiProperty({
    example: 'CONT-2024-001',
    required: false,
    description: 'Número de contrato',
  })
  @IsString()
  @IsOptional()
  numeroContrato?: string;
}
