import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

const servicosIniciais = [
  {
    id: 1,
    nome: 'Design Personalizado',
    descricao: 'Design de sobrancelhas exclusivo para realcar sua beleza natural.',
    duracao_minutos: 40,
    ativo: true,
  },
  {
    id: 2,
    nome: 'Design com Henna',
    descricao: 'Design de sobrancelhas com aplicacao de henna.',
    duracao_minutos: 50,
    ativo: true,
  },
  {
    id: 3,
    nome: 'Progressiva',
    descricao: 'Tratamento para alisar e reduzir o volume dos fios.',
    duracao_minutos: 120,
    ativo: true,
  },
  {
    id: 4,
    nome: 'Botox Capilar',
    descricao: 'Tratamento intensivo para recuperacao dos fios danificados.',
    duracao_minutos: 90,
    ativo: true,
  },
  {
    id: 5,
    nome: 'Hidratacao + Escova',
    descricao: 'Hidratacao profunda seguida de escova modeladora.',
    duracao_minutos: 90,
    ativo: true,
  },
];

@Injectable()
export class ServicosService {
  constructor(private readonly prisma: PrismaService) {}

  async listarAtivos() {
    await this.garantirServicosIniciais();

    return this.prisma.servico.findMany({
      where: { ativo: true },
      orderBy: { id: 'asc' },
    });
  }

  async buscarPorId(id: number) {
    await this.garantirServicosIniciais();

    return this.prisma.servico.findFirst({
      where: { id, ativo: true },
    });
  }

  private async garantirServicosIniciais() {
    const total = await this.prisma.servico.count();

    if (total > 0) {
      return;
    }

    for (const servico of servicosIniciais) {
      await this.prisma.servico.upsert({
        where: { id: servico.id },
        create: servico,
        update: servico,
      });
    }
  }
}

