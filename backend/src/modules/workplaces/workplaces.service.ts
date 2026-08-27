import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateWorkplaceDto } from './dto/create-workplace.dto';
import { UpdateWorkplaceDto } from './dto/update-workplace.dto';

@Injectable()
export class WorkplacesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateWorkplaceDto) {
    if (data.codigo) {
      const existing = await this.prisma.workplace.findUnique({
        where: { codigo: data.codigo },
      });
      if (existing) {
        throw new ConflictException(`El código de sede ${data.codigo} ya está registrado`);
      }
    }

    return this.prisma.workplace.create({
      data: {
        nombre: data.nombre,
        codigo: data.codigo,
        direccion: data.direccion,
        referencia: data.referencia,
        latitud: data.latitud,
        longitud: data.longitud,
        radioMetros: data.radioMetros ?? 150,
        ipsAutorizadas: data.ipsAutorizadas,
        esActivo: data.esActivo ?? true,
        empresaId: data.empresaId,
        proyectoId: data.proyectoId,
      },
    });
  }

  async findAll() {
    return this.prisma.workplace.findMany({
      include: {
        _count: {
          select: {
            users: true,
            loginAudits: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findActive() {
    return this.prisma.workplace.findMany({
      where: { esActivo: true },
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string) {
    const workplace = await this.prisma.workplace.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            status: true,
          },
        },
        _count: {
          select: {
            loginAudits: true,
          },
        },
      },
    });

    if (!workplace) {
      throw new NotFoundException(`Sede de trabajo con ID ${id} no encontrada`);
    }

    return workplace;
  }

  async update(id: string, data: UpdateWorkplaceDto) {
    await this.findOne(id);

    if (data.codigo) {
      const existing = await this.prisma.workplace.findUnique({
        where: { codigo: data.codigo },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`El código de sede ${data.codigo} ya está en uso`);
      }
    }

    return this.prisma.workplace.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    // Desvincular usuarios asignados antes de eliminar
    await this.prisma.user.updateMany({
      where: { defaultWorkplaceId: id },
      data: { defaultWorkplaceId: null },
    });

    return this.prisma.workplace.delete({
      where: { id },
    });
  }
}
