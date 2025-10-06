import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateLoteDto } from './dto/create-lote.dto';
import { UpdateLoteDto } from './dto/update-lote.dto';

@Injectable()
export class LotesService {
  constructor(private prisma: PrismaService) {}

  async create(createLoteDto: CreateLoteDto) {
    // Verificar que la manzana existe
    const manzana = await this.prisma.manzana.findUnique({
      where: { id: createLoteDto.manzanaId },
      include: { proyecto: true, lotes: true },
    });

    if (!manzana) {
      throw new NotFoundException('Manzana no encontrada');
    }

    // Si no se proporciona número, generar el siguiente secuencial
    let numero = createLoteDto.numero;
    if (!numero) {
      // Obtener el último número de lote en la manzana
      const lastLote = await this.prisma.lote.findFirst({
        where: { manzanaId: createLoteDto.manzanaId },
        orderBy: { numero: 'desc' },
      });

      if (lastLote) {
        // Incrementar el número
        const lastNum = parseInt(lastLote.numero);
        numero = String(lastNum + 1).padStart(lastLote.numero.length, '0');
      } else {
        // Primer lote de la manzana
        numero = '01';
      }
    }

    // Verificar que no exista un lote con el mismo número en la manzana
    const existingLote = await this.prisma.lote.findUnique({
      where: {
        manzanaId_numero: {
          manzanaId: createLoteDto.manzanaId,
          numero: numero,
        },
      },
    });

    if (existingLote) {
      throw new BadRequestException(
        `Ya existe un lote con el número ${numero} en esta manzana`,
      );
    }

    return this.prisma.lote.create({
      data: {
        ...createLoteDto,
        numero,
      },
      include: {
        manzana: {
          include: {
            proyecto: true,
          },
        },
      },
    });
  }

  async findAll(proyectoId?: string, manzanaId?: string, status?: string) {
    const where: any = {};

    if (manzanaId) {
      where.manzanaId = manzanaId;
    } else if (proyectoId) {
      where.manzana = {
        proyectoId,
      };
    }

    if (status) {
      where.status = status;
    }

    return this.prisma.lote.findMany({
      where,
      include: {
        manzana: {
          include: {
            proyecto: true,
          },
        },
        _count: {
          select: {
            ventas: true,
          },
        },
      },
      orderBy: [
        { manzana: { codigo: 'asc' } },
        { numero: 'asc' },
      ],
    });
  }

  async findOne(id: string) {
    const lote = await this.prisma.lote.findUnique({
      where: { id },
      include: {
        manzana: {
          include: {
            proyecto: true,
          },
        },
        ventas: {
          where: { activo: true },
          include: {
            cliente: true,
          },
        },
      },
    });

    if (!lote) {
      throw new NotFoundException(`Lote con ID ${id} no encontrado`);
    }

    return lote;
  }

  async update(id: string, updateLoteDto: UpdateLoteDto) {
    const currentLote = await this.findOne(id);

    // Si se está cambiando el número, verificar que no exista duplicado
    if (updateLoteDto.numero) {
      const existingLote = await this.prisma.lote.findUnique({
        where: {
          manzanaId_numero: {
            manzanaId: updateLoteDto.manzanaId || currentLote.manzanaId,
            numero: updateLoteDto.numero,
          },
        },
      });

      if (existingLote && existingLote.id !== id) {
        throw new BadRequestException(
          `Ya existe un lote con el número ${updateLoteDto.numero} en esta manzana`,
        );
      }
    }

    return this.prisma.lote.update({
      where: { id },
      data: updateLoteDto,
      include: {
        manzana: {
          include: {
            proyecto: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    // Verificar que el lote no tenga ventas activas
    const ventasActivas = await this.prisma.venta.count({
      where: {
        loteId: id,
        activo: true,
      },
    });

    if (ventasActivas > 0) {
      throw new BadRequestException(
        'No se puede eliminar un lote con ventas activas',
      );
    }

    return this.prisma.lote.delete({
      where: { id },
    });
  }
}
