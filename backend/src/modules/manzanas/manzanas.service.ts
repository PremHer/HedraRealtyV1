import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateManzanaDto } from './dto/create-manzana.dto';
import { UpdateManzanaDto } from './dto/update-manzana.dto';

@Injectable()
export class ManzanasService {
  constructor(private prisma: PrismaService) {}

  async create(createManzanaDto: CreateManzanaDto) {
    // Verificar que el proyecto existe
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: createManzanaDto.proyectoId },
    });

    if (!proyecto) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    // Verificar que no exista una manzana con el mismo código en el proyecto
    const existingManzana = await this.prisma.manzana.findUnique({
      where: {
        proyectoId_codigo: {
          proyectoId: createManzanaDto.proyectoId,
          codigo: createManzanaDto.codigo,
        },
      },
    });

    if (existingManzana) {
      throw new BadRequestException(
        `Ya existe una manzana con el código ${createManzanaDto.codigo} en este proyecto`,
      );
    }

    return this.prisma.manzana.create({
      data: createManzanaDto,
      include: {
        proyecto: true,
      },
    });
  }

  async findAll(proyectoId?: string) {
    const where: any = {};
    if (proyectoId) {
      where.proyectoId = proyectoId;
    }

    return this.prisma.manzana.findMany({
      where,
      include: {
        proyecto: true,
        _count: {
          select: {
            lotes: true,
          },
        },
      },
      orderBy: {
        codigo: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const manzana = await this.prisma.manzana.findUnique({
      where: { id },
      include: {
        proyecto: true,
        lotes: true,
      },
    });

    if (!manzana) {
      throw new NotFoundException(`Manzana con ID ${id} no encontrada`);
    }

    return manzana;
  }

  async update(id: string, updateManzanaDto: UpdateManzanaDto) {
    const currentManzana = await this.findOne(id);

    // Si se está cambiando el código, verificar que no exista duplicado
    if (updateManzanaDto.codigo) {
      const existingManzana = await this.prisma.manzana.findUnique({
        where: {
          proyectoId_codigo: {
            proyectoId: updateManzanaDto.proyectoId || currentManzana.proyectoId,
            codigo: updateManzanaDto.codigo,
          },
        },
      });

      if (existingManzana && existingManzana.id !== id) {
        throw new BadRequestException(
          `Ya existe una manzana con el código ${updateManzanaDto.codigo} en este proyecto`,
        );
      }
    }

    return this.prisma.manzana.update({
      where: { id },
      data: updateManzanaDto,
      include: {
        proyecto: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    // Verificar que la manzana no tenga lotes
    const lotesCount = await this.prisma.lote.count({
      where: { manzanaId: id },
    });

    if (lotesCount > 0) {
      throw new BadRequestException(
        'No se puede eliminar una manzana con lotes registrados',
      );
    }

    return this.prisma.manzana.delete({
      where: { id },
    });
  }
}
