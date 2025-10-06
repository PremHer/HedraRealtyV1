import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateServicioDto {
  @ApiProperty({ example: 'Parque Central' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  nombre: string;

  @ApiProperty({ example: '??rea verde de 2000m2 con juegos infantiles', required: false })
  @IsString()
  @IsOptional()
  descripcion?: string;
}

