import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createClienteDto: CreateClienteDto) {
    // Verificar si ya existe un cliente con ese número de documento
    const existente = await this.prisma.cliente.findUnique({
      where: { numeroDocumento: createClienteDto.numeroDocumento },
    });

    if (existente) {
      throw new BadRequestException(
        `Ya existe un cliente con el número de documento ${createClienteDto.numeroDocumento}`,
      );
    }

    return this.prisma.cliente.create({
      data: createClienteDto,
    });
  }

  async findAll(esProspecto?: boolean) {
    return this.prisma.cliente.findMany({
      where: esProspecto !== undefined ? { esProspecto } : undefined,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            ventas: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const cliente = await this.prisma.cliente.findUnique({
      where: { id },
      include: {
        ventas: {
          include: {
            proyecto: {
              select: {
                id: true,
                nombre: true,
              },
            },
            lote: {
              include: {
                manzana: {
                  select: {
                    codigo: true,
                    nombre: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return cliente;
  }

  async update(id: string, updateClienteDto: UpdateClienteDto) {
    await this.findOne(id);

    // Si se está actualizando el número de documento, verificar que no exista
    if (updateClienteDto.numeroDocumento) {
      const existente = await this.prisma.cliente.findUnique({
        where: { numeroDocumento: updateClienteDto.numeroDocumento },
      });

      if (existente && existente.id !== id) {
        throw new BadRequestException(
          `Ya existe un cliente con el número de documento ${updateClienteDto.numeroDocumento}`,
        );
      }
    }

    return this.prisma.cliente.update({
      where: { id },
      data: updateClienteDto,
    });
  }

  async remove(id: string) {
    const cliente = await this.findOne(id);

    // Verificar que no tenga ventas activas
    const ventasActivas = await this.prisma.venta.count({
      where: {
        clienteId: id,
        activo: true,
      },
    });

    if (ventasActivas > 0) {
      throw new BadRequestException(
        'No se puede eliminar el cliente porque tiene ventas activas',
      );
    }

    return this.prisma.cliente.delete({
      where: { id },
    });
  }

  async convertirACliente(id: string) {
    await this.findOne(id);

    return this.prisma.cliente.update({
      where: { id },
      data: { esProspecto: false },
    });
  }
}
