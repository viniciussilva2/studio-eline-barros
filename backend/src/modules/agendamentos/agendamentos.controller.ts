import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { AgendamentosService } from './agendamentos.service';
import { AtualizarAgendamentoDto } from './dto/atualizar-agendamento.dto';
import { CriarAgendamentoDto } from './dto/criar-agendamento.dto';

@Controller('agendamentos')
export class AgendamentosController {
  constructor(private readonly agendamentosService: AgendamentosService) {}

  @Get()
  listar() {
    return this.agendamentosService.listar();
  }

  @Get('disponibilidade')
  consultarDisponibilidade(@Query('servico_id') servicoId: string, @Query('data') data: string) {
    return this.agendamentosService.consultarDisponibilidade(Number(servicoId), data);
  }

  @Delete('passados')
  excluirPassados() {
    return this.agendamentosService.excluirAgendamentosPassados();
  }

  @Post()
  criar(@Body() dto: CriarAgendamentoDto) {
    return this.agendamentosService.criar(dto);
  }

  @Patch(':id')
  atualizar(@Param('id') id: string, @Body() dto: AtualizarAgendamentoDto) {
    return this.agendamentosService.atualizar(Number(id), dto);
  }

  @Delete(':id')
  excluir(@Param('id') id: string) {
    return this.agendamentosService.excluir(Number(id));
  }
}
