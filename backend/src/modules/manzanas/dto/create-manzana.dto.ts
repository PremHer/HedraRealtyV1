import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateManzanaDto {
  @ApiProperty({ example: 'cmXXXXXXXXXX', description: 'ID del proyecto' })
  @IsString()
  proyectoId: string;

  @ApiProperty({ example: 'A', description: 'Código de la manzana' })
  @IsString()
  codigo: string;

  @ApiProperty({ example: 'Manzana A', description: 'Nombre de la manzana' })
  @IsString()
  nombre: string;
}
