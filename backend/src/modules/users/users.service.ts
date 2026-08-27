import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        dni: true,
        phone: true,
        birthDate: true,
        gender: true,
        status: true,
        defaultWorkplaceId: true,
        workplace: {
          select: {
            id: true,
            nombre: true,
            direccion: true,
            radioMetros: true,
          },
        },
        lastLoginAt: true,
        lastLoginIp: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        dni: true,
        phone: true,
        birthDate: true,
        gender: true,
        status: true,
        defaultWorkplaceId: true,
        workplace: {
          select: {
            id: true,
            nombre: true,
            direccion: true,
            radioMetros: true,
          },
        },
        lastLoginAt: true,
        lastLoginIp: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: any;
    dni?: string;
    phone?: string;
    birthDate?: string;
    gender?: any;
    defaultWorkplaceId?: string;
  }) {
    // Verificar si el email ya existe
    const existingUser = await this.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('El email ya esta registrado');
    }

    // Hash de la contrasena
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        dni: true,
        phone: true,
        birthDate: true,
        gender: true,
        status: true,
        defaultWorkplaceId: true,
        workplace: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async update(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      password?: string;
      role?: any;
      dni?: string;
      phone?: string;
      birthDate?: string;
      gender?: any;
      status?: any;
      defaultWorkplaceId?: string | null;
    },
  ) {
    // Verificar que el usuario existe
    await this.findOne(id);

    // Si se proporciona email, verificar que no este en uso por otro usuario
    if (data.email) {
      const existingUser = await this.findByEmail(data.email);
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('El email ya esta registrado');
      }
    }

    // Si se proporciona password, hacer hash
    const updateData: any = { ...data };
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    } else {
      delete updateData.password;
    }

    // Convertir birthDate a Date si se proporciona
    if (data.birthDate) {
      updateData.birthDate = new Date(data.birthDate);
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        dni: true,
        phone: true,
        birthDate: true,
        gender: true,
        status: true,
        defaultWorkplaceId: true,
        workplace: true,
        lastLoginAt: true,
        lastLoginIp: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async remove(id: string) {
    // Verificar que el usuario existe
    await this.findOne(id);

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'Usuario eliminado exitosamente' };
  }
}
