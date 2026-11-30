# Contrato da API

API REST do Aplicativo de Controle de Despesas Pessoais.

## Convenções

| Item | Definição |
|---|---|
| Endereço base | `http://localhost:3000/api` |
| Formato | JSON (`Content-Type: application/json`) em requisições e respostas |
| Autenticação | Cabeçalho `Authorization: Bearer <token>` em todas as rotas, exceto `/health`, `/auth/register` e `/auth/login` |
| Datas | Texto no formato `AAAA-MM-DD` (ex.: `2026-10-09`) |
| Horários | ISO 8601 em UTC (ex.: `2026-10-09T17:18:08Z`) |
| Valores | Número em reais com até duas casas decimais (ex.: `150.5`). Sempre positivo; o campo `tipo` indica se é receita ou despesa |
| Isolamento | Cada usuário acessa somente os próprios registros. Registros de outros usuários são tratados como inexistentes (404) |

## Formato de erro

Todas as respostas de erro seguem o mesmo formato:

```json
{
  "erro": {
    "codigo": "DADOS_INVALIDOS",
    "mensagem": "Dados inválidos. Revise os campos informados.",
    "detalhes": [
      { "campo": "valor", "mensagem": "O valor deve ser maior que zero." }
    ]
  }
}
```

`detalhes` aparece apenas em erros de validação.

## Códigos HTTP

| Código | Uso |
|---|---|
| 200 | Consulta ou alteração concluída |
| 201 | Recurso criado |
| 204 | Exclusão concluída (sem corpo) |
| 400 | Dados inválidos (`DADOS_INVALIDOS`, `JSON_INVALIDO`, `CATEGORIA_INVALIDA`, `CATEGORIA_INCOMPATIVEL`) |
| 401 | Autenticação ausente ou inválida (`NAO_AUTENTICADO`, `SESSAO_INVALIDA`, `CREDENCIAIS_INVALIDAS`) |
| 404 | Recurso ou rota inexistente (`MOVIMENTACAO_NAO_ENCONTRADA`, `CATEGORIA_NAO_ENCONTRADA`, `ROTA_NAO_ENCONTRADA`) |
| 409 | Conflito de dados (`EMAIL_JA_CADASTRADO`, `CATEGORIA_DUPLICADA`, `CATEGORIA_EM_USO`) |
| 500 | Erro interno não previsto (`ERRO_INTERNO`), sem detalhes técnicos |

---

## Verificação

### `GET /api/health`

Confirma que a API está no ar.

**200**
```json
{ "status": "ok" }
```

---

## Autenticação

### `POST /api/auth/register`

Cria uma conta.

| Campo | Tipo | Regras |
|---|---|---|
| `nome` | texto | obrigatório, até 100 caracteres |
| `email` | texto | obrigatório, e-mail válido, único (convertido para minúsculas) |
| `senha` | texto | obrigatória, de 8 a 72 caracteres |

```json
{ "nome": "Maria Silva", "email": "maria@email.com", "senha": "senha-segura" }
```

**201**
```json
{ "id": 1, "nome": "Maria Silva", "email": "maria@email.com", "criadoEm": "2026-10-09T17:18:08Z" }
```

Erros: **400** dados inválidos · **409** `EMAIL_JA_CADASTRADO`.

### `POST /api/auth/login`

Autentica e devolve o token de sessão (validade definida em `JWT_EXPIRES_IN`, padrão de 8 horas).

```json
{ "email": "maria@email.com", "senha": "senha-segura" }
```

**200**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": { "id": 1, "nome": "Maria Silva", "email": "maria@email.com", "criadoEm": "2026-10-09T17:18:08Z" }
}
```

Erros: **400** campos vazios · **401** `CREDENCIAIS_INVALIDAS` (mesma mensagem para e-mail inexistente e senha incorreta).

---

## Categorias

### `GET /api/categorias`

Lista as categorias do usuário, ordenadas por tipo e nome.

**200**
```json
[
  { "id": 1, "nome": "Salário", "tipo": "receita" },
  { "id": 3, "nome": "Moradia", "tipo": "despesa" }
]
```

### `POST /api/categorias`

| Campo | Tipo | Regras |
|---|---|---|
| `nome` | texto | obrigatório, até 60 caracteres |
| `tipo` | texto | `"receita"` ou `"despesa"` |

```json
{ "nome": "Moradia", "tipo": "despesa" }
```

**201**
```json
{ "id": 3, "nome": "Moradia", "tipo": "despesa" }
```

Erros: **400** dados inválidos · **409** `CATEGORIA_DUPLICADA` (mesmo nome e tipo para o mesmo usuário).

### `DELETE /api/categorias/:id`

Exclui uma categoria do usuário. Categorias usadas por movimentações não podem ser
excluídas, para que o histórico não perca a classificação dos registros.

**204** sem corpo.
Erros: **400** identificador inválido · **404** `CATEGORIA_NAO_ENCONTRADA` (inexistente ou de outro usuário) · **409** `CATEGORIA_EM_USO` (possui movimentações).

---

## Movimentações

Formato de uma movimentação nas respostas:

```json
{
  "id": 10,
  "descricao": "Energia elétrica",
  "valor": 150,
  "tipo": "despesa",
  "data": "2026-10-09",
  "categoriaId": 3,
  "categoriaNome": "Moradia",
  "criadoEm": "2026-10-09T17:18:08Z",
  "atualizadoEm": "2026-10-09T17:18:08Z"
}
```

### `GET /api/movimentacoes`

Lista as movimentações do usuário, da data mais recente para a mais antiga.

| Parâmetro (opcional) | Formato | Efeito |
|---|---|---|
| `dataInicio` | `AAAA-MM-DD` | movimentações a partir desta data (inclusive) |
| `dataFim` | `AAAA-MM-DD` | movimentações até esta data (inclusive); não pode ser anterior a `dataInicio` |
| `categoriaId` | inteiro | movimentações da categoria informada |

Exemplo: `GET /api/movimentacoes?dataInicio=2026-10-01&dataFim=2026-10-31&categoriaId=3`

**200** lista de movimentações (lista vazia quando nenhum registro atende aos filtros).
Erros: **400** filtros em formato inválido ou período invertido.

### `POST /api/movimentacoes`

| Campo | Tipo | Regras |
|---|---|---|
| `descricao` | texto | obrigatória, até 120 caracteres |
| `valor` | número | maior que zero, até duas casas decimais, máximo 9.999.999.999,99 |
| `tipo` | texto | `"receita"` ou `"despesa"` |
| `categoriaId` | inteiro | categoria existente, do próprio usuário e do mesmo tipo da movimentação |
| `data` | texto | data válida no formato `AAAA-MM-DD` |

```json
{ "descricao": "Energia elétrica", "valor": 150.00, "tipo": "despesa", "categoriaId": 3, "data": "2026-10-09" }
```

**201** movimentação criada.
Erros: **400** dados inválidos, `CATEGORIA_INVALIDA` (inexistente ou de outro usuário), `CATEGORIA_INCOMPATIVEL` (tipo diferente).

### `PUT /api/movimentacoes/:id`

Atualiza todos os campos da movimentação. Corpo e validações iguais aos do `POST`.

**200** movimentação atualizada.
Erros: **400** dados ou identificador inválidos · **404** `MOVIMENTACAO_NAO_ENCONTRADA`.

### `DELETE /api/movimentacoes/:id`

**204** sem corpo.
Erros: **400** identificador inválido · **404** `MOVIMENTACAO_NAO_ENCONTRADA`.

---

## Resumo financeiro

### `GET /api/resumo`

Totais calculados a partir das movimentações do usuário. `saldo = receitas − despesas` (pode ser negativo).

**200**
```json
{ "receitas": 5000.00, "despesas": 1800.00, "saldo": 3200.00 }
```
