import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/prisma/prisma.module';
import { AgendamentosModule } from './modules/agendamentos/agendamentos.module';
import { ServicosModule } from './modules/servicos/servicos.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    ServicosModule,
    AgendamentosModule,
  ],
})
export class AppModule {}
