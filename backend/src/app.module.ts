import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { EmpresasModule } from './modules/empresas/empresas.module';
import { ProyectosModule } from './modules/proyectos/proyectos.module';
import { UsersModule } from './modules/users/users.module';
import { ClientesModule } from './modules/clientes/clientes.module';
import { LotesModule } from './modules/lotes/lotes.module';
import { ManzanasModule } from './modules/manzanas/manzanas.module';
import { VentasModule } from './modules/ventas/ventas.module';
import { WorkplacesModule } from './modules/workplaces/workplaces.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuditModule,
    AuthModule,
    WorkplacesModule,
    EmpresasModule,
    ProyectosModule,
    UsersModule,
    ClientesModule,
    LotesModule,
    ManzanasModule,
    VentasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
