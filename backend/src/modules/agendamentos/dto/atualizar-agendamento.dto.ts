import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class AtualizarAgendamentoDto {
  @IsInt()
  @Min(1)
  @IsOptional()
  servico_id?: number;

  @IsString()
  @IsOptional()
  horario?: string;

  @IsIn(['PENDENTE', 'CONFIRMADO', 'CANCELADO', 'CONCLUIDO'])
  @IsOptional()
  status?: 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO' | 'CONCLUIDO';
}

