# Casos de teste e rastreabilidade

Relação entre os casos de teste do planejamento (seção 19), os requisitos e os
testes automatizados que os cobrem.

## Como executar

```powershell
cd backend
npm test                  # unidade e integração (API + MySQL de teste)
npm run test:e2e          # fluxo completo pela API
cd ../frontend
npm test                  # páginas, componentes, sessão e cliente HTTP (API simulada)
npm run test:integracao   # serviços do front-end contra a API real (back-end com NODE_ENV=test)
```

Os testes do front-end ficam em `frontend/src/tests`. Os do back-end, em `backend/src/tests`.

## Casos do planejamento

| Caso | Cenário | Back-end | Front-end |
|---|---|---|---|
| CT01 | Login válido | `auth.test.ts` | `auth.test.tsx` |
| CT02 | Senha incorreta | `auth.test.ts` | `auth.test.tsx` |
| CT03 | Campos vazios no login | `auth.test.ts` | `auth.test.tsx` |
| CT04 | Receita válida | `movimentacoes.test.ts` | `api.integracao.test.ts` |
| CT05 | Receita sem valor | `movimentacoes.test.ts` | `movimentacoes.test.tsx`, `utils.test.ts` |
| CT06 | Receita com valor zero | `movimentacoes.test.ts` | `utils.test.ts`, `api.integracao.test.ts` |
| CT07 | Receita com centavos | `movimentacoes.test.ts` | `utils.test.ts`, `movimentacoes.test.tsx` |
| CT08 | Despesa válida | `movimentacoes.test.ts` | `movimentacoes.test.tsx` |
| CT09 | Despesa sem descrição | `movimentacoes.test.ts` | `movimentacoes.test.tsx` |
| CT10 | Valor negativo | `movimentacoes.test.ts` | `utils.test.ts` |
| CT11 | Duas despesas consecutivas | `movimentacoes.test.ts` | — |
| CT12 | Saldo com apenas receita | `resumo.test.ts` | — |
| CT13 | Receita e despesa | `resumo.test.ts` | `dashboardHistorico.test.tsx`, `api.integracao.test.ts` |
| CT14 | Múltiplas movimentações | `resumo.test.ts` | — |
| CT15 | Despesas maiores que receitas | `resumo.test.ts` | `dashboardHistorico.test.tsx` |
| CT16 | Editar valor | `movimentacoes.test.ts`, `fluxo-completo.e2e.test.ts` | `movimentacoes.test.tsx`, `api.integracao.test.ts` |
| CT17 | Editar categoria | `movimentacoes.test.ts` | — |
| CT18 | Excluir despesa | `movimentacoes.test.ts`, `fluxo-completo.e2e.test.ts` | `movimentacoes.test.tsx`, `api.integracao.test.ts` |
| CT19 | Cancelar exclusão | — (ação apenas da interface) | `movimentacoes.test.tsx` |
| CT20 | Exibir histórico | `movimentacoes.test.ts` | `dashboardHistorico.test.tsx` |
| CT21 | Filtrar por categoria | `movimentacoes.test.ts` | `dashboardHistorico.test.tsx`, `api.integracao.test.ts` |
| CT22 | Filtrar por período | `movimentacoes.test.ts` | `dashboardHistorico.test.tsx`, `api.integracao.test.ts` |
| CT23 | Filtro sem resultado | `movimentacoes.test.ts` | `dashboardHistorico.test.tsx` |
| CT24–CT26 | Persistência após reabrir | Verificação manual: registrar, editar e excluir, reiniciar a API e conferir os dados | `auth.test.tsx` (sessão restaurada ao reabrir) |

## Requisitos sem caso no planejamento

O planejamento não previa casos de teste para estes requisitos. Eles foram cobertos assim:

| Requisito | Testes |
|---|---|
| RF01 / US01 — cadastro de usuário | `auth.test.ts` (cadastro, hash da senha, e-mail duplicado, validações), `auth.test.tsx` |
| RF04 / US03 — categorias | `categorias.test.ts`, `categorias.test.tsx`, `api.integracao.test.ts` |
| Seção 12.6 — exclusão de categorias (bloqueada quando há movimentações) | `categorias.test.ts`, `categorias.test.tsx`, `api.integracao.test.ts` |
| RF14 — atualização dos totais | `resumo.test.ts`, `fluxo-completo.e2e.test.ts`, `api.integracao.test.ts` |
| RF16 — mensagens de validação | testes de validação de todos os módulos (mensagens verificadas no texto exato) |
| Segurança — isolamento entre usuários | `categorias.test.ts`, `movimentacoes.test.ts`, `resumo.test.ts`, `api.integracao.test.ts` |
| Segurança — rotas protegidas | `base.test.ts`, testes de cada módulo (requisições sem token) e `auth.test.tsx` (páginas protegidas, sessão expirada) |
