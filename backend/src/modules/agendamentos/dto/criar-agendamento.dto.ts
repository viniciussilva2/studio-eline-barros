import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CriarAgendamentoDto {
  @IsInt()
  @Min(1)
  servico_id!: number;

  @IsString()
  @IsNotEmpty()
  nome_cliente!: string;

  @IsString()
  @IsNotEmpty()
  telefone_cliente!: string;

  @IsString()
  @IsOptional()
  observacoes_cliente?: string;

  @IsDateString()
  inicio_em!: string;
}

