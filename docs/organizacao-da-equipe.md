# Organização da equipe

O desenvolvimento está dividido em cinco partes, uma por integrante. As partes são
entregues em sequência (1 → 5): cada uma parte do que as anteriores já colocaram
na `main`. A estrutura comum de cada camada entra junto da primeira parte que a
utiliza: a do back-end com a parte 1 e a do front-end com a parte 3.

Alguns arquivos são entregues primeiro em uma **versão inicial** (uma lista de
rotas vazia, por exemplo), para que o projeto funcione a cada etapa, e depois são
completados pela parte responsável. Eles estão indicados abaixo.

## Integrante 1 — Estrutura do back-end, banco de dados e autenticação

Branch: `feature/banco-autenticacao`

- Raiz: `.gitattributes`, `.gitignore`, `README.md`
- Documentação: `docs/api/contrato.md`, `docs/organizacao-da-equipe.md`
- Banco: `database/schema.sql`, `database/setup.sql`
- Configuração do back-end: `backend/package.json`, `package-lock.json`, `.env.example`, `tsconfig.json`, `tsconfig.build.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `vitest.config.ts`, `vitest.e2e.config.ts`, `scripts/apply-schema.ts`
- Aplicação: `src/app.ts`, `src/server.ts`, `src/config/*`, `src/errors/*`, `src/middlewares/*`, `src/models/*`, `src/types/express.d.ts`, `src/utils/*`
- Validações comuns: `src/validators/common.ts`, `src/validators/validate.ts`
- Rotas: `src/routes/index.ts`, `src/routes/health.routes.ts`
- Autenticação: `src/routes/auth.routes.ts`, `src/controllers/auth.controller.ts`, `src/services/auth.service.ts`, `src/repositories/usuario.repository.ts`, `src/validators/auth.validator.ts`
- Testes: `src/tests/setup.ts`, `src/tests/global-setup.ts`, `src/tests/helpers/*`, `src/tests/base.test.ts`, `src/tests/utils.test.ts`, `src/tests/auth.test.ts`
- Versão inicial (completada pelas partes 2 e 5): `src/routes/categoria.routes.ts`, `src/routes/movimentacao.routes.ts`, `src/routes/resumo.routes.ts`

Banco, conexão MySQL, tratamento de erros, autenticação por token JWT, cadastro com
senha em hash bcrypt e login com mensagem que não revela e-mails cadastrados.

## Integrante 2 — API de categorias e movimentações

Branch: `feature/api-movimentacoes`

- `backend/src/routes/categoria.routes.ts`, `movimentacao.routes.ts` (completam a versão inicial)
- `backend/src/controllers/categoria.controller.ts`, `movimentacao.controller.ts`
- `backend/src/services/categoria.service.ts`, `movimentacao.service.ts`
- `backend/src/repositories/categoria.repository.ts`, `movimentacao.repository.ts`
- `backend/src/validators/categoria.validator.ts`, `movimentacao.validator.ts`
- `backend/src/tests/categorias.test.ts`, `movimentacoes.test.ts`

Categorias (listagem, criação e exclusão de categorias sem movimentações), receitas
e despesas (cadastro, consulta com filtros, edição e exclusão) e as regras de
negócio: valor positivo, data válida, categoria do próprio usuário e compatível com o tipo.

## Integrante 3 — Estrutura do front-end e telas de autenticação

Branch: `feature/telas-autenticacao`

- Configuração: `frontend/package.json`, `package-lock.json`, `.env.example`, `index.html`, `public/favicon.svg`, `vite.config.ts`, `vitest.integracao.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.oxlintrc.json`, `.prettierrc.json`, `.prettierignore`
- Aplicação: `src/main.tsx`, `src/App.tsx`, `src/config.ts`, `src/types/api.ts`, `src/styles/global.css`
- Comunicação com a API: `src/services/apiClient.ts`, `apiError.ts`, `authService.ts`, `categoriaService.ts`, `movimentacaoService.ts`, `resumoService.ts`, `sessaoStorage.ts`
- Estado e hooks: `src/contexts/AuthContext.tsx`, `NotificacaoContext.tsx`, `src/hooks/useAuth.ts`, `useDadosApi.ts`, `useNotificacao.ts`, `useVoltar.ts`
- Rotas: `src/routes/AppRoutes.tsx`, `RotaProtegida.tsx`, `caminhos.ts`, `tipos.ts`, `rotasAutenticacao.tsx`
- Componentes: `Layout`, `BotaoSair`, `AuthCard`, `CampoSenha`, `CampoFormulario`, `CategoriaSelect`, `BotaoCarregando`, `Alerta`, `Carregando`, `ErroCarregamento`, `EstadoVazio`, `Icone` (com seus arquivos `.module.css`)
- Páginas: `src/pages/LoginPage.tsx`, `CadastroPage.tsx`, `PaginaNaoEncontrada.tsx`
- Testes: `src/tests/setup.ts`, `apiFalsa.ts`, `renderizar.tsx`, `ProvedoresDeTeste.tsx`, `utils.test.ts`, `apiClient.test.ts`, `auth.test.tsx`
- Versão inicial (completada pelas partes 4 e 5): `src/routes/rotasMovimentacoes.tsx`, `src/routes/rotasPainel.tsx`

Login, cadastro, sessão mantida no navegador, proteção das páginas, retorno ao login
quando o token expira e botão Sair.

## Integrante 4 — Telas de receitas, despesas e categorias

Branch: `feature/telas-movimentacoes`

- `frontend/src/routes/rotasMovimentacoes.tsx` (completa a versão inicial)
- `frontend/src/pages/MovimentacaoFormPage.tsx`, `EditarMovimentacaoPage.tsx`
- `frontend/src/pages/CategoriasPage.tsx`, `CategoriasPage.module.css`
- `frontend/src/components/FormularioMovimentacao.tsx`
- `frontend/src/components/DialogoConfirmacao.tsx`, `DialogoConfirmacao.module.css`
- `frontend/src/tests/movimentacoes.test.tsx`, `categorias.test.tsx`

Nova receita, nova despesa, edição e exclusão de movimentações com confirmação, e a
página de categorias com criação e exclusão.

## Integrante 5 — Dashboard, histórico e testes de integração

Branch: `feature/dashboard-historico`

- Back-end: `backend/src/routes/resumo.routes.ts` (completa a versão inicial), `controllers/resumo.controller.ts`, `services/resumo.service.ts`, `repositories/resumo.repository.ts`, `tests/resumo.test.ts`, `tests/fluxo-completo.e2e.test.ts`
- Front-end: `frontend/src/routes/rotasPainel.tsx` (completa a versão inicial), `pages/DashboardPage.tsx`, `pages/HistoricoPage.tsx`, `components/ResumoCards.tsx`, `components/ListaMovimentacoes.tsx`, `components/FiltroHistorico.tsx` (com seus arquivos `.module.css`), `tests/dashboardHistorico.test.tsx`, `tests/integracao/api.integracao.test.ts`
- Documentação: `docs/testes/casos-de-teste.md`

Resumo financeiro calculado no back-end, página inicial, histórico com filtros e os
testes de fluxo completo e de integração entre front-end e API.

## Dependências entre as partes

| Parte | Depende de | Observação |
|---|---|---|
| 2 | 1 | Usa a conexão com o banco, o tratamento de erros e o middleware de autenticação |
| 3 | 1 e 2 | Consome a API de autenticação; os serviços de categorias e movimentações seguem o contrato da API |
| 4 | 3 | Usa o layout, os serviços HTTP e os componentes de formulário |
| 5 | 1 a 4 | O resumo usa as tabelas de movimentações; o histórico abre a edição pelo endereço (`CAMINHOS.editarMovimentacao`), sem importar a página da parte 4 |

Cada parte altera apenas os próprios arquivos e as versões iniciais indicadas acima,
por isso as entregas em sequência não geram conflitos.
