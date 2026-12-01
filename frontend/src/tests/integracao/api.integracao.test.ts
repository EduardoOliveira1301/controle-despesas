import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { definirAoExpirarSessao, definirToken } from '../../services/apiClient';
import { ApiError } from '../../services/apiError';
import { authService } from '../../services/authService';
import { categoriaService } from '../../services/categoriaService';
import { movimentacaoService } from '../../services/movimentacaoService';
import { resumoService } from '../../services/resumoService';
import type { Categoria, Movimentacao } from '../../types/api';

// Integração real entre os serviços do front-end e a API em execução.
// Pré-requisito: back-end rodando com o banco de testes (veja o README).
// Cada execução cria usuários novos, por isso pode ser repetida.

const sufixo = `${Date.now()}`;
const SENHA = 'senha-integracao';

async function criarUsuarioAutenticado(nome: string) {
  const email = `${nome.toLowerCase()}.${sufixo}@integracao.teste`;
  await authService.cadastrar({ nome, email, senha: SENHA });
  return authService.entrar(email, SENHA);
}

describe('integração front-end → API', () => {
  let salario: Categoria;
  let moradia: Categoria;
  let aluguel: Movimentacao;

  beforeAll(async () => {
    const sessao = await criarUsuarioAutenticado('Maria');
    definirToken(sessao.token);
  });

  afterAll(() => {
    definirToken(null);
    definirAoExpirarSessao(null);
  });

  it('cria e lista categorias do usuário', async () => {
    salario = await categoriaService.criar('Salário', 'receita');
    moradia = await categoriaService.criar('Moradia', 'despesa');

    const categorias = await categoriaService.listar();

    expect(categorias.map((categoria) => categoria.nome)).toEqual(['Salário', 'Moradia']);
  });

  it('recusa categoria duplicada com a mensagem da API', async () => {
    await expect(categoriaService.criar('Moradia', 'despesa')).rejects.toMatchObject({
      status: 409,
      message: 'Já existe uma categoria de despesa com este nome.',
    });
  });

  it('registra receita e despesa e calcula o resumo no back-end', async () => {
    await movimentacaoService.criar({
      descricao: 'Salário',
      valor: 5000,
      tipo: 'receita',
      categoriaId: salario.id,
      data: '2026-10-05',
    });
    aluguel = await movimentacaoService.criar({
      descricao: 'Aluguel',
      valor: 1800,
      tipo: 'despesa',
      categoriaId: moradia.id,
      data: '2026-10-09',
    });

    expect(await resumoService.obter()).toEqual({ receitas: 5000, despesas: 1800, saldo: 3200 });
  });

  it('recusa valor zero com a validação do servidor', async () => {
    const erro = await movimentacaoService
      .criar({
        descricao: 'Inválida',
        valor: 0,
        tipo: 'despesa',
        categoriaId: moradia.id,
        data: '2026-10-09',
      })
      .catch((falha: unknown) => falha);

    expect(erro).toBeInstanceOf(ApiError);
    expect((erro as ApiError).detalhes).toContain('O valor deve ser maior que zero.');
  });

  it('filtra o histórico por categoria e por período', async () => {
    const porCategoria = await movimentacaoService.listar({ categoriaId: moradia.id });
    const porPeriodo = await movimentacaoService.listar({
      dataInicio: '2026-10-06',
      dataFim: '2026-10-31',
    });

    expect(porCategoria.map((item) => item.descricao)).toEqual(['Aluguel']);
    expect(porPeriodo.map((item) => item.descricao)).toEqual(['Aluguel']);
  });

  it('edita e exclui, recalculando o saldo', async () => {
    await movimentacaoService.atualizar(aluguel.id, {
      descricao: 'Aluguel',
      valor: 2000,
      tipo: 'despesa',
      categoriaId: moradia.id,
      data: '2026-10-09',
    });
    expect((await resumoService.obter()).saldo).toBe(3000);

    await movimentacaoService.excluir(aluguel.id);
    expect((await resumoService.obter()).saldo).toBe(5000);
  });

  it('exclui apenas categorias sem movimentações', async () => {
    await expect(categoriaService.excluir(salario.id)).rejects.toMatchObject({
      status: 409,
      codigo: 'CATEGORIA_EM_USO',
    });

    // Após excluir o aluguel, a categoria Moradia não é mais usada.
    await categoriaService.excluir(moradia.id);

    expect((await categoriaService.listar()).map((categoria) => categoria.nome)).toEqual([
      'Salário',
    ]);
  });

  it('isola os dados entre usuários', async () => {
    const outraSessao = await criarUsuarioAutenticado('Joao');
    definirToken(outraSessao.token);

    expect(await movimentacaoService.listar()).toEqual([]);
    expect(await categoriaService.listar()).toEqual([]);
  });

  it('avisa a interface quando o token é recusado', async () => {
    const aoExpirar = vi.fn();
    definirAoExpirarSessao(aoExpirar);
    definirToken('token-invalido');

    await expect(resumoService.obter()).rejects.toMatchObject({ status: 401 });
    expect(aoExpirar).toHaveBeenCalledTimes(1);
  });
});
