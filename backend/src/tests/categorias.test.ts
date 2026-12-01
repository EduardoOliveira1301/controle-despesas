import { beforeEach, describe, expect, it } from 'vitest';
import {
  criarCategoriaDeTeste,
  criarMovimentacaoDeTeste,
  criarUsuarioDeTeste,
  limparBanco,
  type UsuarioDeTeste,
} from './helpers/database.js';
import { api, autorizacao } from './helpers/http.js';

describe('categorias (US03)', () => {
  let usuario: UsuarioDeTeste;

  beforeEach(async () => {
    await limparBanco();
    usuario = await criarUsuarioDeTeste();
  });

  it('exige autenticação', async () => {
    const listagem = await api().get('/api/categorias');
    const criacao = await api().post('/api/categorias').send({ nome: 'Moradia', tipo: 'despesa' });

    expect(listagem.status).toBe(401);
    expect(criacao.status).toBe(401);
  });

  it('cria uma categoria para o usuário autenticado', async () => {
    const resposta = await api()
      .post('/api/categorias')
      .set(autorizacao(usuario.token))
      .send({ nome: '  Moradia ', tipo: 'despesa' });

    expect(resposta.status).toBe(201);
    expect(resposta.body).toEqual({ id: expect.any(Number), nome: 'Moradia', tipo: 'despesa' });
  });

  it('exige nome e tipo válido', async () => {
    const resposta = await api()
      .post('/api/categorias')
      .set(autorizacao(usuario.token))
      .send({ nome: '', tipo: 'investimento' });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toEqual(
      expect.arrayContaining([
        { campo: 'nome', mensagem: 'Informe o nome da categoria.' },
        { campo: 'tipo', mensagem: 'O tipo deve ser "receita" ou "despesa".' },
      ]),
    );
  });

  it('recusa categoria duplicada do mesmo tipo com 409', async () => {
    await criarCategoriaDeTeste(usuario.id, 'despesa', 'Moradia');

    const resposta = await api()
      .post('/api/categorias')
      .set(autorizacao(usuario.token))
      .send({ nome: 'Moradia', tipo: 'despesa' });

    expect(resposta.status).toBe(409);
    expect(resposta.body.erro.codigo).toBe('CATEGORIA_DUPLICADA');
  });

  it('permite o mesmo nome em tipos diferentes', async () => {
    await criarCategoriaDeTeste(usuario.id, 'despesa', 'Outros');

    const resposta = await api()
      .post('/api/categorias')
      .set(autorizacao(usuario.token))
      .send({ nome: 'Outros', tipo: 'receita' });

    expect(resposta.status).toBe(201);
  });

  it('lista apenas as categorias do próprio usuário, ordenadas por tipo e nome', async () => {
    const outroUsuario = await criarUsuarioDeTeste();
    await criarCategoriaDeTeste(outroUsuario.id, 'despesa', 'Categoria alheia');
    await criarCategoriaDeTeste(usuario.id, 'receita', 'Salário');
    await criarCategoriaDeTeste(usuario.id, 'despesa', 'Moradia');
    await criarCategoriaDeTeste(usuario.id, 'despesa', 'Alimentação');

    const resposta = await api().get('/api/categorias').set(autorizacao(usuario.token));

    expect(resposta.status).toBe(200);
    expect(resposta.body.map((categoria: { nome: string }) => categoria.nome)).toEqual([
      'Salário',
      'Alimentação',
      'Moradia',
    ]);
  });
});

describe('exclusão de categorias', () => {
  let usuario: UsuarioDeTeste;

  function excluir(id: number | string, token = usuario.token) {
    return api().delete(`/api/categorias/${id}`).set(autorizacao(token));
  }

  beforeEach(async () => {
    await limparBanco();
    usuario = await criarUsuarioDeTeste();
  });

  it('exclui categoria sem movimentações', async () => {
    const categoria = await criarCategoriaDeTeste(usuario.id, 'despesa', 'Lazer');

    const resposta = await excluir(categoria);
    const lista = await api().get('/api/categorias').set(autorizacao(usuario.token));

    expect(resposta.status).toBe(204);
    expect(resposta.body).toEqual({});
    expect(lista.body).toEqual([]);
  });

  it('recusa excluir categoria usada por movimentações', async () => {
    const categoria = await criarCategoriaDeTeste(usuario.id, 'despesa', 'Moradia');
    await criarMovimentacaoDeTeste(usuario.id, {
      valor: '1800.00',
      tipo: 'despesa',
      categoriaId: categoria,
    });

    const resposta = await excluir(categoria);
    const lista = await api().get('/api/categorias').set(autorizacao(usuario.token));

    expect(resposta.status).toBe(409);
    expect(resposta.body.erro).toEqual({
      codigo: 'CATEGORIA_EM_USO',
      mensagem: 'Esta categoria possui movimentações e não pode ser excluída.',
    });
    expect(lista.body).toHaveLength(1);
  });

  it('não permite excluir categoria de outro usuário', async () => {
    const outroUsuario = await criarUsuarioDeTeste();
    const categoriaAlheia = await criarCategoriaDeTeste(outroUsuario.id, 'despesa');

    const resposta = await excluir(categoriaAlheia);
    const listaDoDono = await api().get('/api/categorias').set(autorizacao(outroUsuario.token));

    expect(resposta.status).toBe(404);
    expect(resposta.body.erro.codigo).toBe('CATEGORIA_NAO_ENCONTRADA');
    expect(listaDoDono.body).toHaveLength(1);
  });

  it('recusa identificador inválido', async () => {
    const resposta = await excluir('abc');

    expect(resposta.status).toBe(400);
  });

  it('exige autenticação', async () => {
    const resposta = await api().delete('/api/categorias/1');

    expect(resposta.status).toBe(401);
  });
});
