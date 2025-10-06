import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateProyectoDto } from './dto/create-proyecto.dto';
import { UpdateProyectoDto } from './dto/update-proyecto.dto';
import { CreateServicioDto } from './dto/create-servicio.dto';
import { CreateCuentaBancariaDto } from './dto/create-cuenta-bancaria.dto';

@Injectable()
export class ProyectosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProyectoDto: CreateProyectoDto, userId: string) {
    // Verificar que la empresa existe
    const empresa = await this.prisma.empresa.findUnique({
      where: { id: createProyectoDto.empresaId },
      include: { representanteLegal: true },
    });

    if (!empresa) {
      throw new NotFoundException('Empresa no encontrada');
    }

    // Verificar que el usuario es el representante legal
    if (empresa.representanteLegalId !== userId) {
      throw new ForbiddenException(
        'No tienes permisos para crear proyectos en esta empresa. Solo el representante legal puede hacerlo.',
      );
    }

    // Convertir fechas a Date objects si existen
    const data: any = { ...createProyectoDto };
    if (createProyectoDto.fechaInicio) {
      data.fechaInicio = new Date(createProyectoDto.fechaInicio);
    }
    if (createProyectoDto.fechaFinalizacion) {
      data.fechaFinalizacion = new Date(createProyectoDto.fechaFinalizacion);
    }

    return this.prisma.proyecto.create({
      data,
      include: {
        empresa: {
          include: {
            representanteLegal: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        servicios: true,
        cuentasBancarias: true,
        _count: {
          select: {
            manzanas: true,
            ventas: true,
          },
        },
      },
    });
  }

  async findAll(empresaId?: string) {
    return this.prisma.proyecto.findMany({
      where: empresaId ? { empresaId } : undefined,
      include: {
        empresa: {
          select: {
            id: true,
            razonSocial: true,
            ruc: true,
            representanteLegalId: true,
          },
        },
        servicios: true,
        _count: {
          select: {
            manzanas: true,
            ventas: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id },
      include: {
        empresa: {
          include: {
            representanteLegal: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            socios: true,
          },
        },
        servicios: true,
        cuentasBancarias: true,
        activosAsignados: true,
        capitalHumano: true,
        manzanas: {
          include: {
            _count: {
              select: {
                lotes: true,
              },
            },
          },
        },
        _count: {
          select: {
            ventas: true,
            flujoCaja: true,
          },
        },
      },
    });

    if (!proyecto) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    return proyecto;
  }

  async update(id: string, updateProyectoDto: UpdateProyectoDto, userId: string) {
    const proyecto = await this.findOne(id);

    // Verificar que el usuario es el representante legal
    if (proyecto.empresa.representanteLegalId !== userId) {
      throw new ForbiddenException(
        'No tienes permisos para editar este proyecto. Solo el representante legal de la empresa puede editarlo.',
      );
    }

    // Convertir fechas a Date objects si existen
    const data: any = { ...updateProyectoDto };
    if (updateProyectoDto.fechaInicio) {
      data.fechaInicio = new Date(updateProyectoDto.fechaInicio);
    }
    if (updateProyectoDto.fechaFinalizacion) {
      data.fechaFinalizacion = new Date(updateProyectoDto.fechaFinalizacion);
    }

    return this.prisma.proyecto.update({
      where: { id },
      data,
      include: {
        empresa: true,
        servicios: true,
        cuentasBancarias: true,
      },
    });
  }

  async remove(id: string, userId: string) {
    const proyecto = await this.findOne(id);

    // Verificar que el usuario es el representante legal
    if (proyecto.empresa.representanteLegalId !== userId) {
      throw new ForbiddenException(
        'No tienes permisos para eliminar este proyecto. Solo el representante legal de la empresa puede eliminarlo.',
      );
    }

    // Verificar que no tenga ventas
    if (proyecto._count.ventas > 0) {
      throw new BadRequestException(
        'No se puede eliminar el proyecto porque tiene ventas registradas',
      );
    }

    return this.prisma.proyecto.delete({
      where: { id },
    });
  }

  // ============================================
  // SERVICIOS
  // ============================================

  async addServicio(proyectoId: string, createServicioDto: CreateServicioDto) {
    await this.findOne(proyectoId);

    return this.prisma.servicioProyecto.create({
      data: {
        ...createServicioDto,
        proyectoId,
      },
    });
  }

  async removeServicio(proyectoId: string, servicioId: string) {
    const servicio = await this.prisma.servicioProyecto.findFirst({
      where: {
        id: servicioId,
        proyectoId,
      },
    });

    if (!servicio) {
      throw new NotFoundException('Servicio no encontrado');
    }

    return this.prisma.servicioProyecto.delete({
      where: { id: servicioId },
    });
  }

  // ============================================
  // CUENTAS BANCARIAS
  // ============================================

  async addCuentaBancaria(proyectoId: string, createCuentaDto: CreateCuentaBancariaDto) {
    await this.findOne(proyectoId);

    return this.prisma.cuentaBancaria.create({
      data: {
        ...createCuentaDto,
        proyectoId,
      },
    });
  }

  async removeCuentaBancaria(proyectoId: string, cuentaId: string) {
    const cuenta = await this.prisma.cuentaBancaria.findFirst({
      where: {
        id: cuentaId,
        proyectoId,
      },
    });

    if (!cuenta) {
      throw new NotFoundException('Cuenta bancaria no encontrada');
    }

    return this.prisma.cuentaBancaria.delete({
      where: { id: cuentaId },
    });
  }
}
