import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateEmpresaDto {
  @ApiProperty({ example: 'Inmobiliaria Hedra SAC' })
  @IsString()
  @IsNotEmpty({ message: 'La razon social es requerida' })
  razonSocial: string;

  @ApiProperty({ example: '20123456789' })
  @IsString()
  @IsNotEmpty({ message: 'El RUC es requerido' })
  ruc: string;

  @ApiProperty({ example: 'Av. Principal 123, Lima', required: false })
  @IsString()
  @IsOptional()
  direccion?: string;

  @ApiProperty({ example: '01-2345678', required: false })
  @IsString()
  @IsOptional()
  telefono?: string;

  @ApiProperty({ example: 'contacto@hedra.com', required: false })
  @IsEmail({}, { message: 'Email invalido' })
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'cmgejlqbs0000j9uai77ixpno', description: 'ID del representante legal' })
  @IsString()
  @IsNotEmpty({ message: 'El representante legal es requerido' })
  representanteLegalId: string;
}
