# Controle de Despesas Pessoais

Aplicação web full stack para registrar receitas e despesas, organizá-las por
categoria e acompanhar o saldo. A versão inicial é voltada ao controle
financeiro pessoal e não realiza movimentações financeiras reais.

```
Front-end React  →  API REST (JSON)  →  Back-end Node.js  →  MySQL
```

O front-end cuida da interface e da interação com o usuário. Regras de negócio,
validações definitivas, cálculos financeiros, autenticação e acesso ao banco
ficam no back-end.

## Funcionalidades

- Cadastro de usuário e login, com senha armazenada em hash (bcrypt) e sessão por token (JWT)
- Sessão mantida ao fechar e reabrir o navegador, páginas protegidas e retorno automático ao login quando o token expira
- Botão **Sair** para encerrar a sessão
- Cadastro, listagem e exclusão de categorias de receita e de despesa (categorias com movimentações não podem ser excluídas)
- Registro de receitas e despesas, com validação de valor, data e categoria
- Edição e exclusão de movimentações (com confirmação)
- Página inicial com total de receitas, total de despesas, saldo e as cinco movimentações mais recentes
- Histórico com filtros por período e por categoria
- Dados persistidos em MySQL e isolados por usuário
- Layout responsivo para computadores e celulares

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | React 19, TypeScript, Vite, React Router, CSS (variáveis globais e CSS Modules) |
| Back-end | Node.js 22+, TypeScript, Express 5, `mysql2`, `zod`, `bcryptjs`, `jsonwebtoken` |
| Banco de dados | MySQL 8 |
| Testes e qualidade | Vitest e Supertest (back-end), Vitest e Testing Library (front-end), ESLint (back-end), oxlint (front-end), Prettier |

## Estrutura de pastas

```
controle-despesas/
├── backend/                 API REST (Node.js + TypeScript + Express)
│   ├── scripts/             script de criação das tabelas
│   └── src/
│       ├── config/          variáveis de ambiente e conexão com o MySQL
│       ├── routes/          definição das rotas
│       ├── controllers/     recebem a requisição e montam a resposta HTTP
│       ├── services/        regras de negócio
│       ├── repositories/    consultas SQL
│       ├── validators/      validação dos dados de entrada
│       ├── middlewares/     autenticação e tratamento de erros
│       ├── models/          tipos compartilhados
│       ├── errors/          erros da aplicação
│       ├── utils/           valores monetários, datas e token
│       └── tests/           testes automatizados
├── frontend/                interface web (React + TypeScript + Vite)
│   ├── public/              ícone da aplicação
│   └── src/
│       ├── pages/           páginas (login, cadastro, página inicial, histórico...)
│       ├── components/      componentes reutilizáveis (layout, alertas, formulários...)
│       ├── services/        comunicação com a API e armazenamento da sessão
│       ├── contexts/        estado global (sessão e notificações)
│       ├── hooks/           hooks personalizados
│       ├── routes/          endereços, rotas e proteção das páginas
│       ├── types/           tipos que espelham o contrato da API
│       ├── utils/           formatação e validações
│       ├── styles/          estilos globais e paleta de cores
│       └── tests/           testes automatizados
├── database/                schema.sql e setup.sql
└── docs/                    contrato da API, casos de teste e organização da equipe
```

## Pré-requisitos

- Node.js 22 ou superior e npm
- MySQL 8
- Um navegador atualizado (Chrome, Edge ou Firefox)

## Instalação e execução

> No Windows, se o PowerShell bloquear o `npm` com a mensagem "a execução de scripts foi
> desabilitada neste sistema", use `npm.cmd` no lugar de `npm` (por exemplo, `npm.cmd run dev`).

### 1. Banco de dados

### 1. Banco de dados

1. Faça uma cópia de `database/setup.sql` com o nome `database/setup-local.sql`.
2. Abra a cópia e troque `TROQUE_ESTA_SENHA` por uma senha forte (nas duas ocorrências).
3. Execute o script com um usuário administrador do MySQL:

```powershell
mysql -u root -p -e "source database/setup-local.sql"
```

Se o `mysql` não estiver no PATH, use o caminho completo do executável.

Após executar, mantenha o `setup.sql` original no projeto e não envie o `setup-local.sql` ao GitHub, pois ele contém sua senha.
### 2. Variáveis de ambiente do back-end

Copie o modelo e preencha os valores:

```powershell
cd backend
Copy-Item .env.example .env
```

| Variável | Descrição |
|---|---|
| `NODE_ENV` | `development`, `test` ou `production` |
| `PORT` | Porta da API (padrão `3000`) |
| `DB_HOST`, `DB_PORT` | Endereço do MySQL (padrão `127.0.0.1` e `3306`) |
| `DB_USER`, `DB_PASSWORD` | Usuário e senha definidos no `setup.sql` |
| `DB_NAME` | Banco da aplicação (`controle_despesas`) |
| `DB_NAME_TEST` | Banco usado pelos testes (`controle_despesas_test`) |
| `JWT_SECRET` | Chave dos tokens, com no mínimo 32 caracteres. Gere com `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `JWT_EXPIRES_IN` | Validade da sessão (padrão `8h`) |
| `CORS_ORIGIN` | Origem do front-end autorizada a chamar a API (padrão `http://localhost:5000`) |

O arquivo `.env` está no `.gitignore` e nunca deve ser enviado ao repositório.

### 3. Back-end

```powershell
cd backend
npm install
npm run db:schema   # cria as tabelas nos bancos da aplicação e de testes
npm run dev         # API em http://localhost:3000/api
```

Para produção: `npm run build` e `npm start`.

### 4. Front-end

Em outro terminal:

```powershell
cd frontend
npm install
npm run dev         # aplicação em http://localhost:5000
```

A porta `5000` é a mesma autorizada em `CORS_ORIGIN` no back-end. O front-end usa a API em
`http://localhost:3000/api`; para outro endereço, copie `frontend/.env.example` para
`frontend/.env` e ajuste `VITE_API_URL`.

Para gerar a versão de produção: `npm run build` (arquivos em `frontend/dist`) e
`npm run preview` para conferi-la localmente.

## Testes e verificações

| Comando (em `backend/`) | O que verifica |
|---|---|
| `npm test` | Testes de unidade e de integração da API com o banco de teste |
| `npm run test:e2e` | Fluxo completo pela API (cadastro → login → categorias → movimentações → resumo) |
| `npm run typecheck` | Erros de TypeScript |
| `npm run lint` | Regras do ESLint |
| `npm run format:check` | Formatação (Prettier) |

| Comando (em `frontend/`) | O que verifica |
|---|---|
| `npm test` | Componentes, páginas, sessão, proteção de rotas e cliente HTTP (com a API simulada) |
| `npm run test:integracao` | Serviços do front-end contra a API real (veja abaixo) |
| `npm run typecheck` | Erros de TypeScript |
| `npm run lint` | Regras do oxlint (inclui regras de hooks do React) |
| `npm run format:check` | Formatação (Prettier) |
| `npm run build` | Compilação de produção |

**Teste de integração do front-end com a API.** Exige o back-end em execução usando o banco
de testes, para não gravar dados no banco da aplicação:

```powershell
# terminal 1 (em backend/)
$env:NODE_ENV = 'test'; npm run dev

# terminal 2 (em frontend/)
npm run test:integracao
```

Os testes do back-end apagam e recriam os dados do banco `controle_despesas_test`.
Nunca aponte `DB_NAME_TEST` para o banco da aplicação.

A relação entre os casos de teste do planejamento e os testes automatizados está
em [`docs/testes/casos-de-teste.md`](docs/testes/casos-de-teste.md).

## API

Resumo dos endpoints. O contrato completo, com campos, regras e respostas, está em
[`docs/api/contrato.md`](docs/api/contrato.md).

| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/api/health` | Verificação da API | Não |
| POST | `/api/auth/register` | Cadastro de usuário | Não |
| POST | `/api/auth/login` | Login | Não |
| GET | `/api/categorias` | Lista as categorias | Sim |
| POST | `/api/categorias` | Cria uma categoria | Sim |
| DELETE | `/api/categorias/:id` | Exclui uma categoria sem movimentações | Sim |
| GET | `/api/movimentacoes` | Lista as movimentações (filtros `dataInicio`, `dataFim`, `categoriaId`) | Sim |
| POST | `/api/movimentacoes` | Registra uma receita ou despesa | Sim |
| PUT | `/api/movimentacoes/:id` | Edita uma movimentação | Sim |
| DELETE | `/api/movimentacoes/:id` | Exclui uma movimentação | Sim |
| GET | `/api/resumo` | Total de receitas, total de despesas e saldo | Sim |

## Segurança

- Senhas armazenadas apenas como hash bcrypt.
- Todas as consultas SQL são parametrizadas.
- Todos os dados recebidos são validados no back-end, inclusive os já validados na interface.
- Cada consulta filtra pelo usuário autenticado. O banco também garante que uma movimentação só use categorias do próprio usuário.
- Erros inesperados são registrados no servidor e o cliente recebe apenas uma mensagem genérica.
- Credenciais e chaves ficam no `.env`, fora do controle de versão. O front-end não guarda nenhuma credencial no código.
- O token de sessão fica no armazenamento local do navegador e expira conforme `JWT_EXPIRES_IN`; quando a API o recusa, a sessão é encerrada.

## Decisões em relação ao planejamento

- **Front-end em React**, com TypeScript e Vite, conforme orientação do professor.
- **Categorias:** além da listagem e da criação previstas no contrato da API, é possível excluir categorias. Atendendo ao item "tratamento de categorias associadas a movimentações" (seção 12.6), categorias que possuem movimentações não podem ser excluídas (409). Nomes repetidos do mesmo tipo são recusados (409) para evitar opções duplicadas nos formulários.
- **Configurações da sessão:** sem página própria, pois não há requisitos definidos. A sessão é encerrada pelo botão **Sair**.
- **Exclusão de movimentações:** feita na página de edição, que é aberta ao selecionar uma movimentação no histórico ou na página inicial.
- **Tipo na edição:** a página de edição mantém o tipo original (receita ou despesa). Para trocar o tipo, exclua a movimentação e registre-a novamente.
- **Edição pelo endereço:** a API não tem consulta de uma movimentação isolada, então a movimentação é enviada junto da navegação. Ao abrir `/movimentacoes/editar` diretamente, a página orienta a escolher uma no histórico.
- **Nova receita e nova despesa:** usam o mesmo formulário, já que o planejamento descreve a mesma estrutura para as duas (seção 12.4).

## Organização da equipe

O projeto está dividido em cinco partes, uma por integrante, entregues nesta ordem.
Os arquivos de cada parte e as dependências entre elas estão em
[`docs/organizacao-da-equipe.md`](docs/organizacao-da-equipe.md).

| Parte | Responsabilidade | Branch |
|---|---|---|
| 1 | Estrutura do back-end, banco de dados e autenticação | `feature/banco-autenticacao` |
| 2 | API de categorias e movimentações | `feature/api-movimentacoes` |
| 3 | Estrutura do front-end, telas de login e cadastro, sessão e botão Sair | `feature/telas-autenticacao` |
| 4 | Telas de receitas, despesas e categorias, edição e exclusão | `feature/telas-movimentacoes` |
| 5 | Resumo financeiro, página inicial, histórico, filtros e testes de integração | `feature/dashboard-historico` |
