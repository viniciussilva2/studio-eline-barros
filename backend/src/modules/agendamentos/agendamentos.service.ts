import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ServicosService } from '../servicos/servicos.service';
import { AtualizarAgendamentoDto } from './dto/atualizar-agendamento.dto';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';

@Injectable()
export class AgendamentosService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly servicosService: ServicosService,
  ) {}

  async onModuleInit() {
    await this.excluirAgendamentosPassados();
  }

  async listar() {
    await this.excluirAgendamentosPassados();

    return this.prisma.agendamento.findMany({
      include: { servico: true },
      orderBy: { inicio_em: 'asc' },
    });
  }

  async consultarDisponibilidade(servicoId: number, data: string) {
    const servico = await this.servicosService.buscarPorId(servicoId);

    if (!servico) {
      throw new NotFoundException('Servico nao encontrado.');
    }

    const dataReferencia = new Date(`${data}T08:00:00`);
    this.validarDiaAtendimento(dataReferencia);

    const agendamentosDoDia = await this.buscarAgendamentosDoDia(data);

    return this.gerarHorariosDoDia(data).filter((horario) => {
      const inicio = new Date(`${data}T${horario}:00`);
      const fim = this.somarMinutos(inicio, servico.duracao_minutos);

      return !this.existeConflito(inicio, fim, agendamentosDoDia);
    });
  }

  async criar(dto: CriarAgendamentoDto) {
    const servico = await this.servicosService.buscarPorId(dto.servico_id);

    if (!servico) {
      throw new NotFoundException('Servico nao encontrado.');
    }

    const inicio = new Date(dto.inicio_em);
    const fim = this.somarMinutos(inicio, servico.duracao_minutos);

    this.validarDataFutura(inicio);
    this.validarDiaAtendimento(inicio);
    this.validarHorarioAtendimento(inicio, fim);
    await this.validarConflito(inicio, fim);

    return this.prisma.agendamento.create({
      data: {
        servico_id: dto.servico_id,
        nome_cliente: dto.nome_cliente,
        telefone_cliente: dto.telefone_cliente,
        observacoes_cliente: dto.observacoes_cliente,
        inicio_em: inicio,
        fim_em: fim,
        status: 'PENDENTE',
      },
      include: { servico: true },
    });
  }

  async atualizar(id: number, dto: AtualizarAgendamentoDto) {
    const agendamento = await this.prisma.agendamento.findUnique({
      where: { id },
      include: { servico: true },
    });

    if (!agendamento) {
      throw new NotFoundException('Agendamento nao encontrado.');
    }

    const servicoId = dto.servico_id ?? agendamento.servico_id;
    const servico = await this.servicosService.buscarPorId(servicoId);

    if (!servico) {
      throw new NotFoundException('Servico nao encontrado.');
    }

    const data = this.formatarData(agendamento.inicio_em);
    const horario = dto.horario ?? this.formatarHorario(agendamento.inicio_em);
    const inicio = new Date(`${data}T${horario}:00`);
    const fim = this.somarMinutos(inicio, servico.duracao_minutos);

    this.validarDataFutura(inicio);
    this.validarDiaAtendimento(inicio);
    this.validarHorarioAtendimento(inicio, fim);
    await this.validarConflito(inicio, fim, id);

    return this.prisma.agendamento.update({
      where: { id },
      data: {
        servico_id: servicoId,
        inicio_em: inicio,
        fim_em: fim,
        status: dto.status,
      },
      include: { servico: true },
    });
  }

  async excluir(id: number) {
    await this.prisma.agendamento.delete({
      where: { id },
    });

    return { ok: true };
  }

  async excluirAgendamentosPassados() {
    return this.prisma.agendamento.deleteMany({
      where: {
        fim_em: {
          lt: new Date(),
        },
      },
    });
  }

  private async buscarAgendamentosDoDia(data: string) {
    const inicioDia = new Date(`${data}T00:00:00`);
    const fimDia = new Date(`${data}T23:59:59`);

    return this.prisma.agendamento.findMany({
      where: {
        inicio_em: {
          gte: inicioDia,
          lte: fimDia,
        },
        status: {
          in: ['PENDENTE', 'CONFIRMADO'],
        },
      },
      include: { servico: true },
    });
  }

  private async validarConflito(inicio: Date, fim: Date, ignorarId?: number) {
    const agendamentosDoDia = await this.buscarAgendamentosDoDia(this.formatarData(inicio));

    if (this.existeConflito(inicio, fim, agendamentosDoDia, ignorarId)) {
      throw new BadRequestException('Este horario ja esta ocupado.');
    }
  }

  private existeConflito(
    inicio: Date,
    fim: Date,
    agendamentos: Array<{ id: number; inicio_em: Date; fim_em: Date }>,
    ignorarId?: number,
  ) {
    return agendamentos.some((agendamento) => {
      const sobrepoe = inicio < agendamento.fim_em && fim > agendamento.inicio_em;
      return agendamento.id !== ignorarId && sobrepoe;
    });
  }

  private gerarHorariosDoDia(data: string) {
    const horarios: string[] = [];
    const inicio = new Date(`${data}T08:00:00`);
    const fim = new Date(`${data}T18:00:00`);

    for (let cursor = inicio; cursor < fim; cursor = this.somarMinutos(cursor, 60)) {
      horarios.push(this.formatarHorario(cursor));
    }

    return horarios;
  }

  private validarDataFutura(data: Date) {
    if (data < new Date()) {
      throw new BadRequestException('Esta data ja passou.');
    }
  }

  private validarDiaAtendimento(data: Date) {
    const domingo = 0;
    const segunda = 1;

    if (data.getDay() === domingo || data.getDay() === segunda) {
      throw new BadRequestException('O studio atende de terca a sabado.');
    }
  }

  private validarHorarioAtendimento(inicio: Date, fim: Date) {
    const abreAs = new Date(inicio);
    abreAs.setHours(8, 0, 0, 0);

    const fechaAs = new Date(inicio);
    fechaAs.setHours(18, 0, 0, 0);

    if (inicio < abreAs || fim > fechaAs) {
      throw new BadRequestException('Horario fora do funcionamento do studio.');
    }
  }

  private somarMinutos(data: Date, minutos: number) {
    return new Date(data.getTime() + minutos * 60_000);
  }

  private formatarData(data: Date) {
    return data.toISOString().slice(0, 10);
  }

  private formatarHorario(data: Date) {
    return data.toTimeString().slice(0, 5);
  }
}
