import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsNotEmpty } from 'class-validator';
import { Currency } from '@prisma/client';

export class CreateCuentaBancariaDto {
  @ApiProperty({ example: 'BCP' })
  @IsString()
  @IsNotEmpty({ message: 'El banco es requerido' })
  banco: string;

  @ApiProperty({ example: '191-2345678-0-99' })
  @IsString()
  @IsNotEmpty({ message: 'El numero de cuenta es requerido' })
  numeroCuenta: string;

  @ApiProperty({ example: '00219100234567809912', required: false })
  @IsString()
  @IsOptional()
  cci?: string;

  @ApiProperty({ enum: Currency, example: Currency.PEN })
  @IsEnum(Currency)
  moneda: Currency;

  @ApiProperty({ example: 'Inmobiliaria Hedra SAC' })
  @IsString()
  @IsNotEmpty({ message: 'El titular es requerido' })
  titular: string;
}

