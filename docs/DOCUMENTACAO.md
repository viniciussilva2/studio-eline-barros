# Studio Eline Barros - Documentacao Inicial do Produto

## 1. Visao geral

O Studio Eline Barros e uma aplicacao real para apresentacao dos servicos do studio e agendamento de horarios online.

O objetivo inicial e criar uma experiencia simples, bonita e confiavel para clientes escolherem um servico, selecionarem um horario disponivel e enviarem uma solicitacao de agendamento. A Eline tera uma area autenticada para visualizar e gerenciar os agendamentos.

Nome do produto: Studio Eline Barros  
Publico principal: clientes do studio de beleza  
Usuario administrativo: Eline  
Local: Salvador - Vila Canaria  
Identidade visual inicial: feminina, elegante, acolhedora, com tons inspirados no Instagram do studio, principalmente rosa claro, branco, preto suave e detalhes delicados.

## 2. Objetivos do MVP

- Pagina inicial com identidade do Studio Eline Barros.
- Listagem de servicos oferecidos.
- Fluxo de agendamento para clientes.
- Bloqueio de horarios ja ocupados.
- Regra de atendimento de segunda a sabado.
- Autenticacao para acesso administrativo.
- Painel administrativo para Eline visualizar agendamentos.
- Estrutura de banco de dados em SQL Server.

## 3. Servicos iniciais

- Design Personalizado - 40 min.
- Design com Henna - 50 min.
- Progressiva - 2h.
- Botox Capilar - 1h30.
- Hidratacao + Escova - 1h30.

## 4. Convencao obrigatoria do banco

As tabelas e campos do banco de dados devem ser criados em portugues.

Essa regra vale para:

- SQL Server.
- Prisma.
- Migrations.
- Seeds.
- Documentacao tecnica.

O codigo da aplicacao pode usar nomes em ingles quando fizer sentido para manter padroes tecnicos, mas a camada persistida no banco deve ficar em portugues.

## 5. Modelo de dados inicial

### Tabela: usuarios

- id.
- nome.
- email.
- senha_hash.
- perfil.
- criado_em.
- atualizado_em.

### Tabela: servicos

- id.
- nome.
- descricao.
- duracao_minutos.
- preco.
- ativo.
- criado_em.
- atualizado_em.

### Tabela: agendamentos

- id.
- servico_id.
- nome_cliente.
- telefone_cliente.
- observacoes_cliente.
- inicio_em.
- fim_em.
- status.
- criado_em.
- atualizado_em.

### Tabela: horarios_funcionamento

- id.
- dia_semana.
- abre_as.
- fecha_as.
- aberto.

### Tabela: periodos_bloqueados

- id.
- inicio_em.
- fim_em.
- motivo.
- criado_em.
- atualizado_em.

## 6. Regras de negocio

- O studio atende de terca a sabado.
- Domingo nao pode receber agendamento.
- Segunda-feira nao pode receber agendamento.
- Datas passadas nao podem receber agendamento.
- Horarios fora do expediente nao podem receber agendamento.
- Nao pode existir mais de um agendamento ocupando o mesmo intervalo.
- Agendamentos `PENDENTE` e `CONFIRMADO` bloqueiam horario.
- Agendamentos `CANCELADO` nao bloqueiam horario.

Horario definido para o MVP:

- Terca a sabado: 08:00 as 18:00.

## 7. Stack tecnica

- Front-end: React.js, TypeScript, Vite e Tailwind CSS.
- Back-end: NestJS, TypeScript e Prisma.
- Banco: SQL Server.
- Autenticacao: JWT.
- Repositorio: GitHub.

## 8. Hospedagem recomendada

- Front-end: Vercel.
- Back-end: Render, Railway ou Azure App Service.
- Banco: Azure SQL Database.

Recomendacao pratica para o primeiro produto:

1. Front-end na Vercel.
2. Back-end no Render ou Railway.
3. Banco no Azure SQL Database.

## 9. Docker e Kubernetes como melhoria futura

Docker fica no roadmap para padronizar o ambiente de desenvolvimento e facilitar deploys.

Kubernetes deve entrar apenas quando fizer sentido operacionalmente, por exemplo para escalar a API, padronizar deploy e gerenciar configuracoes com mais controle.

Arquivos futuros:

```text
docker-compose.yml
frontend/Dockerfile
backend/Dockerfile
k8s/
```

## 10. Proximos passos

1. Criar a base React.
2. Criar a base NestJS.
3. Criar schema Prisma com tabelas em portugues.
4. Implementar listagem de servicos.
5. Implementar fluxo de agendamento.
6. Implementar login e painel da Eline.
