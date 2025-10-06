import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, Max, IsNotEmpty } from 'class-validator';

export class CreateSocioDto {
  @ApiProperty({ example: 'Juan' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  nombre: string;

  @ApiProperty({ example: 'Perez Garcia' })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es requerido' })
  apellido: string;

  @ApiProperty({ example: '12345678' })
  @IsString()
  @IsNotEmpty({ message: 'El DNI es requerido' })
  dni: string;

  @ApiProperty({ example: 50, description: 'Porcentaje de participacion (0-100)' })
  @IsNumber()
  @Min(0, { message: 'El porcentaje minimo es 0' })
  @Max(100, { message: 'El porcentaje maximo es 100' })
  porcentaje: number;
}
