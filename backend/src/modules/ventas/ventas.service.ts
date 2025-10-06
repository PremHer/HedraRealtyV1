import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { UpdateVentaDto } from './dto/update-venta.dto';
import { UnitStatus } from '@prisma/client';

@Injectable()
export class VentasService {
  constructor(private prisma: PrismaService) {}

  async create(createVentaDto: CreateVentaDto, userId: string) {
    // Verificar que el lote existe y está disponible
    const lote = await this.prisma.lote.findUnique({
      where: { id: createVentaDto.loteId },
      include: {
        manzana: {
          include: {
            proyecto: {
              include: {
                empresa: true,
              },
            },
          },
        },
        ventas: {
          where: { activo: true },
        },
      },
    });

    if (!lote) {
      throw new NotFoundException('Lote no encontrado');
    }

    // Verificar que el lote esté disponible
    if (lote.status !== UnitStatus.DISPONIBLE) {
      throw new BadRequestException('El lote no está disponible para venta');
    }

    // Verificar que no tenga ventas activas
    if (lote.ventas && lote.ventas.length > 0) {
      throw new BadRequestException('El lote ya tiene una venta activa');
    }

    // Verificar que el cliente existe
    const cliente = await this.prisma.cliente.findUnique({
      where: { id: createVentaDto.clienteId },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Convertir fechas a Date si existen
    const data: any = { ...createVentaDto };
    if (createVentaDto.fechaVenta) {
      data.fechaVenta = new Date(createVentaDto.fechaVenta);
    }
    if (createVentaDto.fechaContrato) {
      data.fechaContrato = new Date(createVentaDto.fechaContrato);
    }

    // Crear la venta
    const venta = await this.prisma.venta.create({
      data,
      include: {
        proyecto: true,
        lote: {
          include: {
            manzana: true,
          },
        },
        cliente: true,
      },
    });

    // Actualizar el estado del lote según el tipo de venta
    const nuevoEstado =
      createVentaDto.tipo === 'CONTADO'
        ? UnitStatus.VENDIDO
        : UnitStatus.RESERVADO;

    await this.prisma.lote.update({
      where: { id: createVentaDto.loteId },
      data: { status: nuevoEstado },
    });

    // Si es financiado y tiene cuotas, generar el cronograma
    if (
      createVentaDto.tipo === 'FINANCIADO' &&
      createVentaDto.numeroCuotas &&
      createVentaDto.saldo
    ) {
      await this.generarCronogramaPagos(
        venta.id,
        createVentaDto.saldo,
        createVentaDto.numeroCuotas,
        createVentaDto.frecuenciaPago,
        createVentaDto.conInteres,
        createVentaDto.tasaInteres,
        createVentaDto.tipoInteres,
      );
    }

    return venta;
  }

  private async generarCronogramaPagos(
    ventaId: string,
    saldo: number,
    numeroCuotas: number,
    frecuencia: any,
    conInteres: boolean = false,
    tasaInteres: number = 0,
    tipoInteres: any = 'SIMPLE',
  ) {
    const cuotas: any[] = [];
    const fechaBase = new Date();

    // Calcular monto de cuota
    let montoCuota = saldo / numeroCuotas;

    // Si tiene interés, calcular con interés
    if (conInteres && tasaInteres > 0) {
      if (tipoInteres === 'SIMPLE') {
        const interes = (saldo * tasaInteres * numeroCuotas) / 100 / 12;
        montoCuota = (saldo + interes) / numeroCuotas;
      } else {
        // Interés compuesto (fórmula de amortización)
        const tasaMensual = tasaInteres / 100 / 12;
        montoCuota =
          (saldo * tasaMensual * Math.pow(1 + tasaMensual, numeroCuotas)) /
          (Math.pow(1 + tasaMensual, numeroCuotas) - 1);
      }
    }

    // Generar cuotas
    for (let i = 1; i <= numeroCuotas; i++) {
      const fechaVencimiento = new Date(fechaBase);

      // Calcular fecha según frecuencia
      switch (frecuencia) {
        case 'MENSUAL':
          fechaVencimiento.setMonth(fechaBase.getMonth() + i);
          break;
        case 'BIMESTRAL':
          fechaVencimiento.setMonth(fechaBase.getMonth() + i * 2);
          break;
        case 'TRIMESTRAL':
          fechaVencimiento.setMonth(fechaBase.getMonth() + i * 3);
          break;
        case 'SEMESTRAL':
          fechaVencimiento.setMonth(fechaBase.getMonth() + i * 6);
          break;
        case 'ANUAL':
          fechaVencimiento.setFullYear(fechaBase.getFullYear() + i);
          break;
        default:
          fechaVencimiento.setMonth(fechaBase.getMonth() + i);
      }

      cuotas.push({
        ventaId,
        numeroCuota: i,
        monto: Math.round(montoCuota * 100) / 100,
        fechaVencimiento,
        status: 'PENDIENTE',
      });
    }

    // Crear cuotas en batch
    await this.prisma.cuota.createMany({
      data: cuotas,
    });
  }

  async findAll(proyectoId?: string, activo?: boolean) {
    const where: any = {};

    if (proyectoId) {
      where.proyectoId = proyectoId;
    }

    if (activo !== undefined) {
      where.activo = activo;
    }

    return this.prisma.venta.findMany({
      where,
      include: {
        proyecto: true,
        lote: {
          include: {
            manzana: true,
          },
        },
        cliente: true,
        _count: {
          select: {
            cuotas: true,
            pagos: true,
          },
        },
      },
      orderBy: {
        fechaVenta: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const venta = await this.prisma.venta.findUnique({
      where: { id },
      include: {
        proyecto: true,
        lote: {
          include: {
            manzana: true,
          },
        },
        cliente: true,
        cuotas: {
          orderBy: { numeroCuota: 'asc' },
        },
        pagos: {
          orderBy: { fechaPago: 'desc' },
        },
      },
    });

    if (!venta) {
      throw new NotFoundException(`Venta con ID ${id} no encontrada`);
    }

    return venta;
  }

  async update(id: string, updateVentaDto: UpdateVentaDto) {
    await this.findOne(id);

    // Convertir fechas a Date si existen
    const data: any = { ...updateVentaDto };
    if (updateVentaDto.fechaVenta) {
      data.fechaVenta = new Date(updateVentaDto.fechaVenta);
    }
    if (updateVentaDto.fechaContrato) {
      data.fechaContrato = new Date(updateVentaDto.fechaContrato);
    }

    return this.prisma.venta.update({
      where: { id },
      data,
      include: {
        proyecto: true,
        lote: {
          include: {
            manzana: true,
          },
        },
        cliente: true,
      },
    });
  }

  async revertir(id: string, userId: string) {
    const venta = await this.findOne(id);

    if (!venta.activo) {
      throw new BadRequestException('La venta ya está revertida');
    }

    // Verificar que no tenga pagos realizados
    const pagosCount = await this.prisma.pago.count({
      where: { ventaId: id },
    });

    if (pagosCount > 0) {
      throw new BadRequestException(
        'No se puede revertir una venta con pagos realizados',
      );
    }

    // Revertir venta
    await this.prisma.venta.update({
      where: { id },
      data: { activo: false },
    });

    // Actualizar estado del lote a disponible
    await this.prisma.lote.update({
      where: { id: venta.loteId },
      data: { status: UnitStatus.DISPONIBLE },
    });

    return { message: 'Venta revertida exitosamente' };
  }
}
