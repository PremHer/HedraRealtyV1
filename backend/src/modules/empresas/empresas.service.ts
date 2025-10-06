import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { CreateSocioDto } from './dto/create-socio.dto';

@Injectable()
export class EmpresasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createEmpresaDto: CreateEmpresaDto) {
    // Verificar si el RUC ya existe
    const existingRuc = await this.prisma.empresa.findUnique({
      where: { ruc: createEmpresaDto.ruc },
    });

    if (existingRuc) {
      throw new ConflictException('El RUC ya esta registrado');
    }

    // Verificar que el representante legal existe
    const representante = await this.prisma.user.findUnique({
      where: { id: createEmpresaDto.representanteLegalId },
    });

    if (!representante) {
      throw new NotFoundException('Representante legal no encontrado');
    }

    // Crear empresa
    return this.prisma.empresa.create({
      data: createEmpresaDto,
      include: {
        representanteLegal: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        socios: true,
        proyectos: true,
      },
    });
  }

  async findAll() {
    return this.prisma.empresa.findMany({
      include: {
        representanteLegal: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        socios: true,
        _count: {
          select: {
            proyectos: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const empresa = await this.prisma.empresa.findUnique({
      where: { id },
      include: {
        representanteLegal: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        socios: true,
        proyectos: {
          include: {
            _count: {
              select: {
                ventas: true,
                manzanas: true,
              },
            },
          },
        },
      },
    });

    if (!empresa) {
      throw new NotFoundException('Empresa no encontrada');
    }

    return empresa;
  }

  async update(id: string, updateEmpresaDto: UpdateEmpresaDto) {
    // Verificar que la empresa existe
    await this.findOne(id);

    // Si se esta actualizando el RUC, verificar que no exista
    if (updateEmpresaDto.ruc) {
      const existingRuc = await this.prisma.empresa.findFirst({
        where: {
          ruc: updateEmpresaDto.ruc,
          id: { not: id },
        },
      });

      if (existingRuc) {
        throw new ConflictException('El RUC ya esta registrado');
      }
    }

    // Si se esta actualizando el representante legal, verificar que existe
    if (updateEmpresaDto.representanteLegalId) {
      const representante = await this.prisma.user.findUnique({
        where: { id: updateEmpresaDto.representanteLegalId },
      });

      if (!representante) {
        throw new NotFoundException('Representante legal no encontrado');
      }
    }

    return this.prisma.empresa.update({
      where: { id },
      data: updateEmpresaDto,
      include: {
        representanteLegal: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        socios: true,
        proyectos: true,
      },
    });
  }

  async remove(id: string) {
    // Verificar que la empresa existe
    const empresa = await this.findOne(id);

    // Verificar que no tenga proyectos activos
    if (empresa.proyectos.length > 0) {
      throw new BadRequestException(
        'No se puede eliminar la empresa porque tiene proyectos asociados',
      );
    }

    return this.prisma.empresa.delete({
      where: { id },
    });
  }

  // ============================================
  // SOCIOS
  // ============================================

  async addSocio(empresaId: string, createSocioDto: CreateSocioDto) {
    // Verificar que la empresa existe
    await this.findOne(empresaId);

    // Verificar que el DNI no este duplicado en la misma empresa
    const existingSocio = await this.prisma.socio.findFirst({
      where: {
        empresaId,
        dni: createSocioDto.dni,
      },
    });

    if (existingSocio) {
      throw new ConflictException('El DNI ya esta registrado en esta empresa');
    }

    // Verificar que el total de porcentajes no supere 100%
    const socios = await this.prisma.socio.findMany({
      where: { empresaId },
    });

    const totalPorcentaje = socios.reduce((sum, socio) => sum + socio.porcentaje, 0);

    if (totalPorcentaje + createSocioDto.porcentaje > 100) {
      throw new BadRequestException(
        `El porcentaje total no puede superar 100%. Actualmente: ${totalPorcentaje}%`,
      );
    }

    return this.prisma.socio.create({
      data: {
        ...createSocioDto,
        empresaId,
      },
    });
  }

  async updateSocio(empresaId: string, socioId: string, updateSocioDto: Partial<CreateSocioDto>) {
    // Verificar que el socio existe y pertenece a la empresa
    const socio = await this.prisma.socio.findFirst({
      where: {
        id: socioId,
        empresaId,
      },
    });

    if (!socio) {
      throw new NotFoundException('Socio no encontrado');
    }

    // Si se actualiza el porcentaje, verificar que no supere 100%
    if (updateSocioDto.porcentaje !== undefined) {
      const socios = await this.prisma.socio.findMany({
        where: {
          empresaId,
          id: { not: socioId },
        },
      });

      const totalPorcentaje = socios.reduce((sum, s) => sum + s.porcentaje, 0);

      if (totalPorcentaje + updateSocioDto.porcentaje > 100) {
        throw new BadRequestException(
          `El porcentaje total no puede superar 100%. Actualmente: ${totalPorcentaje}%`,
        );
      }
    }

    return this.prisma.socio.update({
      where: { id: socioId },
      data: updateSocioDto,
    });
  }

  async removeSocio(empresaId: string, socioId: string) {
    // Verificar que el socio existe y pertenece a la empresa
    const socio = await this.prisma.socio.findFirst({
      where: {
        id: socioId,
        empresaId,
      },
    });

    if (!socio) {
      throw new NotFoundException('Socio no encontrado');
    }

    return this.prisma.socio.delete({
      where: { id: socioId },
    });
  }
}
