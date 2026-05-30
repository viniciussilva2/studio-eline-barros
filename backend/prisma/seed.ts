import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const servicos = [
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

  for (const servico of servicos) {
    await prisma.servico.upsert({
      where: { id: servico.id },
      create: servico,
      update: servico,
    });
  }

  await prisma.horarioFuncionamento.createMany({
    data: [
      { dia_semana: 1, abre_as: '00:00', fecha_as: '00:00', aberto: false },
      { dia_semana: 2, abre_as: '08:00', fecha_as: '18:00', aberto: true },
      { dia_semana: 3, abre_as: '08:00', fecha_as: '18:00', aberto: true },
      { dia_semana: 4, abre_as: '08:00', fecha_as: '18:00', aberto: true },
      { dia_semana: 5, abre_as: '08:00', fecha_as: '18:00', aberto: true },
      { dia_semana: 6, abre_as: '08:00', fecha_as: '18:00', aberto: true },
      { dia_semana: 0, abre_as: '00:00', fecha_as: '00:00', aberto: false },
    ],
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
