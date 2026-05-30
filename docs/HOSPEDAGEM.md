# Hospedagem e banco de dados

## Estado atual

A aplicacao ja esta preparada para persistir dados no SQL Server via Prisma.

O front-end consome a API usando:

```env
VITE_API_URL=https://url-da-api
```

Em desenvolvimento, se `VITE_API_URL` nao estiver definido, ele usa:

```text
http://localhost:3000
```

## Banco de dados

Banco recomendado:

- Azure SQL Database.

Variavel obrigatoria no back-end:

```env
DATABASE_URL="sqlserver://..."
```

Depois de configurar o banco, rode:

```bash
npm run prisma:generate --workspace backend
npm run prisma:migrate --workspace backend
npm run prisma:seed --workspace backend
```

Em producao, o ideal e usar migration deploy:

```bash
npx prisma migrate deploy --schema backend/prisma/schema.prisma
```

## Agendamentos passados

O back-end possui limpeza de agendamentos passados.

Ela roda:

- Quando o modulo de agendamentos inicia.
- Antes de listar agendamentos.
- Pelo endpoint manual:

```http
DELETE /agendamentos/passados
```

## Deploy sugerido

Front-end:

- Vercel.
- O projeto possui `vercel.json` na raiz. Na Vercel, use o repositorio inteiro.

Back-end:

- Render, Railway ou Azure App Service.
- O projeto possui `render.yaml` para criar o web service da API no Render.

Banco:

- Azure SQL Database.

Variaveis no front:

```env
VITE_API_URL=https://sua-api-publicada
```

Variaveis no back:

```env
DATABASE_URL="sqlserver://..."
JWT_SECRET="valor-seguro"
JWT_EXPIRES_IN="1d"
FRONTEND_URL="https://seu-front-publicado"
PORT=3000
```
