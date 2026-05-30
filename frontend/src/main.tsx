import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Instagram,
  LogIn,
  MapPin,
  MessageCircle,
  X,
} from 'lucide-react';
import './styles.css';

const servicos = [
  {
    id: 1,
    nome: 'Design Personalizado',
    descricao: 'Design de sobrancelhas exclusivo para realcar sua beleza natural.',
    duracao: '40 min',
  },
  {
    id: 2,
    nome: 'Design com Henna',
    descricao: 'Sobrancelhas com aplicacao de henna para um efeito marcante.',
    duracao: '50 min',
  },
  {
    id: 3,
    nome: 'Progressiva',
    descricao: 'Tratamento para alisar e reduzir o volume dos fios.',
    duracao: '2h',
  },
  {
    id: 4,
    nome: 'Botox Capilar',
    descricao: 'Tratamento intensivo para recuperacao dos fios danificados.',
    duracao: '1h30',
  },
  {
    id: 5,
    nome: 'Hidratacao + Escova',
    descricao: 'Hidratacao profunda seguida de escova modeladora.',
    duracao: '1h30',
  },
];

const horarios = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];
const hoje = obterHoje();

type Agendamento = {
  id: number;
  data: string;
  horario: string;
  cliente: string;
  telefone: string;
  servico: string;
  servicoId: number;
  status: 'Confirmado' | 'Pendente';
};

const clientesAgendadasIniciais: Agendamento[] = [];
const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

type ApiAgendamento = {
  id: number;
  servico_id: number;
  nome_cliente: string;
  telefone_cliente: string;
  inicio_em: string;
  status: 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO' | 'CONCLUIDO';
  servico: {
    id: number;
    nome: string;
    duracao_minutos: number;
  };
};

type Toast = {
  id: number;
  message: string;
  type: 'success' | 'error';
};

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
const meses = [
  'Janeiro',
  'Fevereiro',
  'Marco',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function obterHoje() {
  const data = new Date();
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function chaveData(data: Date) {
  return data.toISOString().slice(0, 10);
}

function dataEstaFechada(data: string) {
  if (!data) {
    return false;
  }

  const dia = new Date(`${data}T12:00:00`).getDay();
  return dia === 0 || dia === 1;
}

function dataJaPassou(data: string) {
  return data < hoje;
}

function buscarServico(nome: string) {
  return servicos.find((servico) => servico.nome === nome) ?? servicos[0];
}

function buscarServicoPorId(id: number) {
  return servicos.find((servico) => servico.id === id) ?? servicos[0];
}

function mapearAgendamento(apiAgendamento: ApiAgendamento): Agendamento {
  const inicio = new Date(apiAgendamento.inicio_em);

  return {
    id: apiAgendamento.id,
    data: chaveData(inicio),
    horario: inicio.toTimeString().slice(0, 5),
    cliente: apiAgendamento.nome_cliente,
    telefone: apiAgendamento.telefone_cliente,
    servico: apiAgendamento.servico.nome,
    servicoId: apiAgendamento.servico_id,
    status: apiAgendamento.status === 'CONFIRMADO' ? 'Confirmado' : 'Pendente',
  };
}

function statusParaApi(status: Agendamento['status']) {
  return status === 'Confirmado' ? 'CONFIRMADO' : 'PENDENTE';
}

function duracaoEmMinutos(duracao: string) {
  if (duracao.includes('h')) {
    const [horasTexto, minutosTexto] = duracao.split('h');
    const horas = Number(horasTexto || 0);
    const minutos = Number(minutosTexto || 0);
    return horas * 60 + minutos;
  }

  return Number(duracao.replace(/\D/g, '')) || 0;
}

function minutosDoHorario(horario: string) {
  const [horas, minutos] = horario.split(':').map(Number);
  return horas * 60 + minutos;
}

function horariosEntramEmConflito(inicioA: string, duracaoA: number, inicioB: string, duracaoB: number) {
  const inicioAMinutos = minutosDoHorario(inicioA);
  const fimAMinutos = inicioAMinutos + duracaoA;
  const inicioBMinutos = minutosDoHorario(inicioB);
  const fimBMinutos = inicioBMinutos + duracaoB;

  return inicioAMinutos < fimBMinutos && fimAMinutos > inicioBMinutos;
}

function horarioEstaOcupado(horario: string, servicoNome: string, agendamentos: Agendamento[], data: string, ignorarId?: number) {
  const duracaoSelecionada = duracaoEmMinutos(buscarServico(servicoNome).duracao);

  return agendamentos.some((agendamento) => {
    if (agendamento.data !== data || agendamento.id === ignorarId) {
      return false;
    }

    const duracaoAgendada = duracaoEmMinutos(buscarServico(agendamento.servico).duracao);
    return horariosEntramEmConflito(horario, duracaoSelecionada, agendamento.horario, duracaoAgendada);
  });
}

function formatarData(data: Date) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(data);
}

function criarDiasDoMes(dataReferencia: Date) {
  const ano = dataReferencia.getFullYear();
  const mes = dataReferencia.getMonth();
  const primeiroDia = new Date(ano, mes, 1);
  const ultimoDia = new Date(ano, mes + 1, 0);
  const dias = [];

  for (let i = 0; i < primeiroDia.getDay(); i += 1) {
    dias.push(null);
  }

  for (let dia = 1; dia <= ultimoDia.getDate(); dia += 1) {
    dias.push(new Date(ano, mes, dia));
  }

  return dias;
}

function App() {
  const [modalAgendamentoAberto, setModalAgendamentoAberto] = useState(false);
  const [modalLoginAberto, setModalLoginAberto] = useState(false);
  const [adminAutenticado, setAdminAutenticado] = useState(false);
  const [senha, setSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');
  const [mesAtual, setMesAtual] = useState(() => {
    const data = new Date(`${hoje}T12:00:00`);
    return new Date(data.getFullYear(), data.getMonth(), 1);
  });
  const [dataSelecionada, setDataSelecionada] = useState(() => new Date(`${hoje}T12:00:00`));
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>(clientesAgendadasIniciais);
  const [agendamentoEditando, setAgendamentoEditando] = useState<Agendamento | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    carregarAgendamentos();
  }, []);

  function mostrarToast(message: string, type: Toast['type'] = 'success') {
    const id = Date.now();
    setToasts((atuais) => [...atuais, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((atuais) => atuais.filter((toast) => toast.id !== id));
    }, 3600);
  }

  async function carregarAgendamentos() {
    try {
      const resposta = await fetch(`${apiUrl}/agendamentos`);

      if (!resposta.ok) {
        throw new Error('Nao foi possivel carregar os agendamentos.');
      }

      const dados = (await resposta.json()) as ApiAgendamento[];
      setAgendamentos(dados.map(mapearAgendamento));
    } catch {
      mostrarToast('Nao foi possivel carregar os agendamentos.', 'error');
    }
  }

  function autenticarEline() {
    if (senha === 'elinemeire2001') {
      setAdminAutenticado(true);
      setModalLoginAberto(false);
      setErroLogin('');
      setSenha('');
      return;
    }

    setErroLogin('Senha incorreta.');
  }

  async function criarAgendamento(agendamento: Omit<Agendamento, 'id' | 'status'>) {
    const novaDataSelecionada = new Date(`${agendamento.data}T12:00:00`);

    try {
      const resposta = await fetch(`${apiUrl}/agendamentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          servico_id: agendamento.servicoId,
          nome_cliente: agendamento.cliente,
          telefone_cliente: agendamento.telefone,
          inicio_em: `${agendamento.data}T${agendamento.horario}:00`,
        }),
      });

      if (!resposta.ok) {
        throw new Error('Nao foi possivel criar o agendamento.');
      }

      const novoAgendamento = mapearAgendamento((await resposta.json()) as ApiAgendamento);
      setAgendamentos((atuais) => [...atuais, novoAgendamento]);
      setDataSelecionada(novaDataSelecionada);
      setMesAtual(new Date(novaDataSelecionada.getFullYear(), novaDataSelecionada.getMonth(), 1));
      setModalAgendamentoAberto(false);
      mostrarToast('Agendamento realizado com sucesso.');
    } catch {
      mostrarToast('Nao foi possivel realizar o agendamento.', 'error');
    }
  }

  if (adminAutenticado) {
    const diasDoMes = criarDiasDoMes(mesAtual);
    const chaveSelecionada = chaveData(dataSelecionada);
    const agendamentosDoDia = agendamentos
      .filter((agendamento) => agendamento.data === chaveSelecionada)
      .sort((a, b) => a.horario.localeCompare(b.horario));

    async function atualizarAgendamento(agendamentoAtualizado: Agendamento) {
      try {
        const resposta = await fetch(`${apiUrl}/agendamentos/${agendamentoAtualizado.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            servico_id: agendamentoAtualizado.servicoId,
            horario: agendamentoAtualizado.horario,
            status: statusParaApi(agendamentoAtualizado.status),
          }),
        });

        if (!resposta.ok) {
          throw new Error('Nao foi possivel atualizar o agendamento.');
        }

        const atualizado = mapearAgendamento((await resposta.json()) as ApiAgendamento);
        setAgendamentos((atuais) => atuais.map((agendamento) => (agendamento.id === atualizado.id ? atualizado : agendamento)));
        setAgendamentoEditando(null);
        mostrarToast('Agendamento alterado com sucesso.');
      } catch {
        mostrarToast('Nao foi possivel alterar o agendamento.', 'error');
      }
    }

    async function excluirAgendamento(id: number) {
      try {
        const resposta = await fetch(`${apiUrl}/agendamentos/${id}`, {
          method: 'DELETE',
        });

        if (!resposta.ok) {
          throw new Error('Nao foi possivel excluir o agendamento.');
        }

        setAgendamentos((atuais) => atuais.filter((agendamento) => agendamento.id !== id));
        setAgendamentoEditando(null);
        mostrarToast('Agendamento excluido com sucesso.');
      } catch {
        mostrarToast('Nao foi possivel excluir o agendamento.', 'error');
      }
    }

    return (
      <main className="admin-page">
        <ToastList toasts={toasts} />
        <header className="admin-header">
          <div>
            <p className="eyebrow">Area da Eline</p>
            <h1>Agenda do studio</h1>
            <p>Visualize os dias do mes e acompanhe os horarios das clientes.</p>
          </div>
          <button className="button button--ghost" type="button" onClick={() => setAdminAutenticado(false)}>
            Sair
          </button>
        </header>

        <section className="calendar-board" aria-label="Calendario administrativo">
          <div className="calendar-board__header">
            <div>
              <span>Terça a sábado, das 08:00 até às 18:00</span>
              <strong>
                {meses[mesAtual.getMonth()]} de {mesAtual.getFullYear()}
              </strong>
            </div>
            <div className="calendar-actions">
              <button
                className="icon-button icon-button--static"
                type="button"
                aria-label="Mes anterior"
                onClick={() => setMesAtual(new Date(mesAtual.getFullYear(), mesAtual.getMonth() - 1, 1))}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="icon-button icon-button--static"
                type="button"
                aria-label="Proximo mes"
                onClick={() => setMesAtual(new Date(mesAtual.getFullYear(), mesAtual.getMonth() + 1, 1))}
              >
                <ChevronRight size={18} />
              </button>
              <button className="button button--primary" type="button" onClick={() => setModalAgendamentoAberto(true)}>
                <CalendarDays size={18} />
                Novo horario
              </button>
            </div>
          </div>

          <div className="calendar-layout">
            <div className="month-calendar">
              {diasSemana.map((dia) => (
                <span className="weekday" key={dia}>
                  {dia}
                </span>
              ))}

              {diasDoMes.map((dia, index) => {
                if (!dia) {
                  return <span className="day-cell day-cell--empty" key={`empty-${index}`} />;
                }

                const chave = chaveData(dia);
                const quantidade = agendamentos.filter((agendamento) => agendamento.data === chave).length;
                const fechado = dia.getDay() === 0 || dia.getDay() === 1;
                const passado = dataJaPassou(chave);
                const selecionado = chave === chaveSelecionada;

                return (
                  <button
                    className={`day-cell ${selecionado ? 'is-selected' : ''} ${fechado ? 'is-closed' : ''} ${
                      passado ? 'is-past' : ''
                    }`}
                    type="button"
                    key={chave}
                    disabled={passado}
                    onClick={() => setDataSelecionada(dia)}
                  >
                    <span>{dia.getDate()}</span>
                    {passado ? (
                      <small>Passou</small>
                    ) : fechado ? (
                      <small>Fechado</small>
                    ) : (
                      <small>{quantidade ? `${quantidade} agenda` : 'Livre'}</small>
                    )}
                  </button>
                );
              })}
            </div>

            <aside className="day-schedule">
              <div className="day-schedule__header">
                <span>Dia selecionado</span>
                <strong>{formatarData(dataSelecionada)}</strong>
              </div>

              {agendamentosDoDia.length ? (
                agendamentosDoDia.map((agendamento) => (
                  <article className="calendar-item" key={`${agendamento.data}-${agendamento.horario}-${agendamento.cliente}`}>
                    <time>{agendamento.horario}</time>
                    <div>
                      <h2>{agendamento.cliente}</h2>
                      <p>{agendamento.servico}</p>
                    </div>
                    <span className={`status status--${agendamento.status.toLowerCase()}`}>{agendamento.status}</span>
                    <div className="calendar-item__actions">
                      <button className="text-button" type="button" onClick={() => setAgendamentoEditando(agendamento)}>
                        Editar
                      </button>
                      <button className="text-button text-button--danger" type="button" onClick={() => excluirAgendamento(agendamento.id)}>
                        Excluir
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-day">
                  <CalendarDays size={22} />
                  <p>Nenhuma cliente agendada neste dia.</p>
                </div>
              )}
            </aside>
          </div>
        </section>

        {modalAgendamentoAberto && (
          <AgendamentoModal
            agendamentos={agendamentos}
            dataInicial={chaveSelecionada}
            onClose={() => setModalAgendamentoAberto(false)}
            onCreate={criarAgendamento}
          />
        )}
        {agendamentoEditando && (
          <EditarAgendamentoModal
            agendamento={agendamentoEditando}
            agendamentos={agendamentos}
            onClose={() => setAgendamentoEditando(null)}
            onSave={atualizarAgendamento}
          />
        )}
      </main>
    );
  }

  return (
    <main>
      <ToastList toasts={toasts} />
      <section className="hero">
        <nav className="topbar" aria-label="Navegacao principal">
          <span>Studio Eline Barros</span>
          <button className="button button--ghost button--small" type="button" onClick={() => setModalLoginAberto(true)}>
            <LogIn size={17} />
            Area da Eline
          </button>
        </nav>

        <div className="hero__content">
          <p className="eyebrow">Salvador - Vila Canaria</p>
          <h1>Studio Eline Barros</h1>
          <p className="hero__text">
            Seu momento de beleza, cuidado e autoestima com agenda online para cabelo,
            maquiagem e sobrancelhas.
          </p>
          <div className="hero__actions">
            <button className="button button--primary" type="button" onClick={() => setModalAgendamentoAberto(true)}>
              <CalendarDays size={18} />
              Agendar horario
            </button>
            <a href="#servicos" className="button button--ghost">
              <span aria-hidden="true">🦋</span>
              Ver serviços
            </a>
          </div>
        </div>

        <div className="hero__panel" aria-label="Horario do studio">
          <strong>Agenda aberta</strong>
          <span>Terça a sábado, das 08:00 até às 18:00</span>
        </div>
      </section>

      <section className="section" id="servicos">
        <div className="section__heading">
          <p className="eyebrow">Serviços</p>
          <div className="section-title-row">
            <h2>Escolha seu cuidado</h2>
            <span className="title-heart" aria-hidden="true" />
          </div>
        </div>
        <div className="services-grid">
          {servicos.map((servico) => (
            <article className="service-card" key={servico.nome}>
              <h3>{servico.nome}</h3>
              <p>{servico.descricao}</p>
              <span>
                <Clock size={15} />
                {servico.duracao}
              </span>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div>
          <h2>Studio Eline Barros</h2>
          <p>Seu momento de beleza, cuidado e autoestima em Salvador.</p>
        </div>

        <div className="footer-links" aria-label="Contatos do studio">
          <a href="https://www.instagram.com/studioelinebarros/">
            <Instagram size={20} />
            Instagram
          </a>
          <a href="https://wa.me/message/GYCOJ2FIM2B5D1">
            <MessageCircle size={20} />
            WhatsApp
          </a>
          <span>
            <MapPin size={20} />
            Salvador - Vila Canaria
          </span>
        </div>
      </footer>

      {modalAgendamentoAberto && (
        <AgendamentoModal
          agendamentos={agendamentos}
          dataInicial={chaveData(dataSelecionada)}
          onClose={() => setModalAgendamentoAberto(false)}
          onCreate={criarAgendamento}
        />
      )}

      {modalLoginAberto && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal modal--small" role="dialog" aria-modal="true" aria-label="Acesso da Eline">
            <button className="icon-button" type="button" aria-label="Fechar" onClick={() => setModalLoginAberto(false)}>
              <X size={18} />
            </button>
            <p className="eyebrow">Area da Eline</p>
            <h2>Acessar agenda</h2>
            <label>
              Senha
              <input
                type="password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    autenticarEline();
                  }
                }}
                placeholder="Digite a senha"
              />
            </label>
            {erroLogin && <p className="form-error">{erroLogin}</p>}
            <button className="button button--primary button--full" type="button" onClick={autenticarEline}>
              Entrar
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

function AgendamentoModal({
  agendamentos,
  dataInicial,
  onClose,
  onCreate,
}: {
  agendamentos: Agendamento[];
  dataInicial: string;
  onClose: () => void;
  onCreate: (agendamento: Omit<Agendamento, 'id' | 'status'>) => void;
}) {
  const [servico, setServico] = useState(servicos[0].nome);
  const [data, setData] = useState(dataInicial);
  const [horarioSelecionado, setHorarioSelecionado] = useState('08:00');
  const [cliente, setCliente] = useState('');
  const [telefone, setTelefone] = useState('');
  const [erro, setErro] = useState('');

  const horariosDisponiveis = horarios.filter((horario) => !horarioEstaOcupado(horario, servico, agendamentos, data));
  const fechado = dataEstaFechada(data);
  const passado = dataJaPassou(data);

  useEffect(() => {
    if (fechado || passado) {
      setHorarioSelecionado('');
      return;
    }

    if (!horarioSelecionado || horarioEstaOcupado(horarioSelecionado, servico, agendamentos, data)) {
      setHorarioSelecionado(horariosDisponiveis[0] ?? '');
    }
  }, [data, fechado, passado, servico, horarioSelecionado, horariosDisponiveis, agendamentos]);

  function agendar() {
    if (!cliente.trim() || !telefone.trim()) {
      setErro('Informe nome e WhatsApp para agendar.');
      return;
    }

    if (fechado) {
      setErro('O studio atende de terça a sábado.');
      return;
    }

    if (passado) {
      setErro('Esta data ja passou. Escolha uma data futura.');
      return;
    }

    if (!horarioSelecionado || horarioEstaOcupado(horarioSelecionado, servico, agendamentos, data)) {
      setErro('Escolha um horario disponivel.');
      return;
    }

    onCreate({
      data,
      horario: horarioSelecionado,
      cliente: cliente.trim(),
      telefone: telefone.trim(),
      servico,
      servicoId: buscarServico(servico).id,
    });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal" role="dialog" aria-modal="true" aria-label="Reservar horario">
        <button className="icon-button" type="button" aria-label="Fechar" onClick={onClose}>
          <X size={18} />
        </button>
        <p className="eyebrow">Agendamento</p>
        <h2>Reserve seu horario</h2>
        <p className="modal__text">Atendimento de terça a sábado, das 08:00 até às 18:00.</p>

        <form className="booking-form">
          <label>
            Servico
            <select value={servico} onChange={(event) => setServico(event.target.value)}>
              {servicos.map((servico) => (
                <option key={servico.nome}>{servico.nome}</option>
              ))}
            </select>
          </label>

          <label>
            Data
            <input type="date" min={hoje} value={data} onChange={(event) => setData(event.target.value)} />
          </label>

          <div className="time-picker" aria-label="Horarios disponiveis">
            {horarios.map((horario) => (
              <button
                className={horarioSelecionado === horario ? 'is-selected' : ''}
                disabled={fechado || passado || horarioEstaOcupado(horario, servico, agendamentos, data)}
                type="button"
                key={horario}
                onClick={() => setHorarioSelecionado(horario)}
              >
                {horario}
              </button>
            ))}
          </div>
          {passado && <p className="form-error">Esta data ja passou. Escolha uma data futura.</p>}
          {fechado && <p className="form-error">O studio atende de terça a sábado.</p>}
          {!fechado && !horariosDisponiveis.length && <p className="form-error">Nao ha horarios disponiveis nesta data.</p>}

          <label>
            Nome
            <input type="text" value={cliente} onChange={(event) => setCliente(event.target.value)} placeholder="Seu nome" />
          </label>

          <label>
            WhatsApp
            <input type="tel" value={telefone} onChange={(event) => setTelefone(event.target.value)} placeholder="(71) 99999-9999" />
          </label>

          {erro && <p className="form-error">{erro}</p>}

          <button className="button button--primary button--full" type="button" onClick={agendar}>
            <CalendarDays size={18} />
            Agendar horario
          </button>
        </form>
      </section>
    </div>
  );
}

function EditarAgendamentoModal({
  agendamento,
  agendamentos,
  onClose,
  onSave,
}: {
  agendamento: Agendamento;
  agendamentos: Agendamento[];
  onClose: () => void;
  onSave: (agendamento: Agendamento) => void;
}) {
  const [servico, setServico] = useState(agendamento.servico);
  const [horario, setHorario] = useState(agendamento.horario);
  const [status, setStatus] = useState<Agendamento['status']>(agendamento.status);

  const horariosDisponiveis = horarios.filter(
    (item) => item === agendamento.horario || !horarioEstaOcupado(item, servico, agendamentos, agendamento.data, agendamento.id),
  );

  function salvar() {
    onSave({
      ...agendamento,
      servico,
      servicoId: buscarServico(servico).id,
      horario,
      status,
    });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal modal--small" role="dialog" aria-modal="true" aria-label="Editar agendamento">
        <button className="icon-button" type="button" aria-label="Fechar" onClick={onClose}>
          <X size={18} />
        </button>
        <p className="eyebrow">Agenda</p>
        <h2>Editar agendamento</h2>
        <p className="modal__text">{agendamento.cliente}</p>

        <form className="booking-form">
          <label>
            Servico
            <select value={servico} onChange={(event) => setServico(event.target.value)}>
              {servicos.map((item) => (
                <option key={item.nome}>{item.nome}</option>
              ))}
            </select>
          </label>

          <label>
            Horario disponivel
            <select value={horario} onChange={(event) => setHorario(event.target.value)}>
              {horariosDisponiveis.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value as Agendamento['status'])}>
              <option>Confirmado</option>
              <option>Pendente</option>
            </select>
          </label>

          <div className="modal-actions">
            <button className="button button--primary" type="button" onClick={salvar}>
              Salvar alteracoes
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ToastList({ toasts }: { toasts: Toast[] }) {
  if (!toasts.length) {
    return null;
  }

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div className={`toast toast--${toast.type}`} key={toast.id}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
