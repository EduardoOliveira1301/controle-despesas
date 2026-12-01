import { beforeEach, describe, expect, it } from 'vitest';
import {
  criarCategoriaDeTeste,
  criarMovimentacaoDeTeste,
  criarUsuarioDeTeste,
  limparBanco,
  type UsuarioDeTeste,
} from './helpers/database.js';
import { api, autorizacao } from './helpers/http.js';

let usuario: UsuarioDeTeste;
let categoriaReceita: number;
let categoriaDespesa: number;

function criarMovimentacao(dados: object, token = usuario.token) {
  return api().post('/api/movimentacoes').set(autorizacao(token)).send(dados);
}

function listarMovimentacoes(query = '', token = usuario.token) {
  return api().get(`/api/movimentacoes${query}`).set(autorizacao(token));
}

function receita(dados: object = {}) {
  return {
    descricao: 'Salário',
    valor: 5000,
    tipo: 'receita',
    categoriaId: categoriaReceita,
    data: '2026-10-05',
    ...dados,
  };
}

function despesa(dados: object = {}) {
  return {
    descricao: 'Energia elétrica',
    valor: 150,
    tipo: 'despesa',
    categoriaId: categoriaDespesa,
    data: '2026-10-09',
    ...dados,
  };
}

beforeEach(async () => {
  await limparBanco();
  usuario = await criarUsuarioDeTeste();
  categoriaReceita = await criarCategoriaDeTeste(usuario.id, 'receita');
  categoriaDespesa = await criarCategoriaDeTeste(usuario.id, 'despesa');
});

describe('registro de receitas (US04)', () => {
  it('CT04: salva a receita e a exibe no histórico', async () => {
    const resposta = await criarMovimentacao(receita());

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({
      descricao: 'Salário',
      valor: 5000,
      tipo: 'receita',
      data: '2026-10-05',
      categoriaId: categoriaReceita,
      categoriaNome: 'Salário',
    });

    const historico = await listarMovimentacoes();
    expect(historico.body).toHaveLength(1);
    expect(historico.body[0].id).toBe(resposta.body.id);
  });

  it('CT05: recusa receita sem valor', async () => {
    const { valor: _valor, ...semValor } = receita();
    const resposta = await criarMovimentacao(semValor);

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toContainEqual({
      campo: 'valor',
      mensagem: 'Informe o valor.',
    });
  });

  it('CT06: recusa receita com valor zero', async () => {
    const resposta = await criarMovimentacao(receita({ valor: 0 }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toContainEqual({
      campo: 'valor',
      mensagem: 'O valor deve ser maior que zero.',
    });
  });

  it('CT07: preserva valores com centavos', async () => {
    const resposta = await criarMovimentacao(receita({ valor: 320.5 }));

    expect(resposta.status).toBe(201);
    expect(resposta.body.valor).toBe(320.5);
  });

  it('aceita o valor mínimo de R$ 0,01', async () => {
    const resposta = await criarMovimentacao(receita({ valor: 0.01 }));

    expect(resposta.status).toBe(201);
    expect(resposta.body.valor).toBe(0.01);
  });

  it('recusa valor com mais de duas casas decimais', async () => {
    const resposta = await criarMovimentacao(receita({ valor: 10.123 }));

    expect(resposta.status).toBe(400);
  });

  it('recusa valor em texto ("cem reais")', async () => {
    const resposta = await criarMovimentacao(receita({ valor: 'cem reais' }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toContainEqual({
      campo: 'valor',
      mensagem: 'O valor deve ser um número.',
    });
  });

  it('recusa categoria de despesa em uma receita', async () => {
    const resposta = await criarMovimentacao(receita({ categoriaId: categoriaDespesa }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.codigo).toBe('CATEGORIA_INCOMPATIVEL');
  });
});

describe('registro de despesas (US05 / UC02)', () => {
  it('CT08: registra a despesa', async () => {
    const resposta = await criarMovimentacao(despesa());

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({ tipo: 'despesa', valor: 150, categoriaNome: 'Moradia' });
  });

  it('CT09: impede despesa sem descrição', async () => {
    const resposta = await criarMovimentacao(despesa({ descricao: '   ' }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toContainEqual({
      campo: 'descricao',
      mensagem: 'Informe a descrição.',
    });
  });

  it('CT10: recusa valor negativo', async () => {
    const resposta = await criarMovimentacao(despesa({ valor: -100 }));

    expect(resposta.status).toBe(400);
  });

  it('CT11: dois cadastros consecutivos geram dois registros, sem duplicação', async () => {
    await criarMovimentacao(despesa({ descricao: 'Aluguel', valor: 1800 }));
    await criarMovimentacao(despesa({ descricao: 'Alimentação', valor: 320.5 }));

    const historico = await listarMovimentacoes();

    expect(historico.body).toHaveLength(2);
    expect(historico.body.map((item: { descricao: string }) => item.descricao).sort()).toEqual([
      'Alimentação',
      'Aluguel',
    ]);
  });

  it('recusa categoria inexistente', async () => {
    const resposta = await criarMovimentacao(despesa({ categoriaId: 999999 }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.codigo).toBe('CATEGORIA_INVALIDA');
  });

  it('recusa categoria de outro usuário', async () => {
    const outroUsuario = await criarUsuarioDeTeste();
    const categoriaAlheia = await criarCategoriaDeTeste(outroUsuario.id, 'despesa');

    const resposta = await criarMovimentacao(despesa({ categoriaId: categoriaAlheia }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.codigo).toBe('CATEGORIA_INVALIDA');
  });

  it('recusa data inválida', async () => {
    const resposta = await criarMovimentacao(despesa({ data: '2026-02-30' }));

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes[0].campo).toBe('data');
  });

  it('exige autenticação', async () => {
    const resposta = await api().post('/api/movimentacoes').send(despesa());

    expect(resposta.status).toBe(401);
  });
});

describe('edição e exclusão (US09 / US10)', () => {
  it('CT16: edita o valor e devolve o registro atualizado', async () => {
    const criada = await criarMovimentacao(despesa());

    const resposta = await api()
      .put(`/api/movimentacoes/${criada.body.id}`)
      .set(autorizacao(usuario.token))
      .send(despesa({ valor: 175.9 }));

    expect(resposta.status).toBe(200);
    expect(resposta.body.valor).toBe(175.9);
  });

  it('CT17: altera a categoria', async () => {
    const outraCategoria = await criarCategoriaDeTeste(usuario.id, 'despesa', 'Contas');
    const criada = await criarMovimentacao(despesa());

    const resposta = await api()
      .put(`/api/movimentacoes/${criada.body.id}`)
      .set(autorizacao(usuario.token))
      .send(despesa({ categoriaId: outraCategoria }));

    expect(resposta.status).toBe(200);
    expect(resposta.body.categoriaNome).toBe('Contas');
  });

  it('aplica na edição as mesmas validações do cadastro', async () => {
    const criada = await criarMovimentacao(despesa());

    const resposta = await api()
      .put(`/api/movimentacoes/${criada.body.id}`)
      .set(autorizacao(usuario.token))
      .send(despesa({ valor: 0 }));

    expect(resposta.status).toBe(400);
  });

  it('não permite editar movimentação de outro usuário', async () => {
    const outroUsuario = await criarUsuarioDeTeste();
    const categoriaAlheia = await criarCategoriaDeTeste(outroUsuario.id, 'despesa');
    const alheia = await criarMovimentacaoDeTeste(outroUsuario.id, {
      valor: '50.00',
      tipo: 'despesa',
      categoriaId: categoriaAlheia,
    });

    const resposta = await api()
      .put(`/api/movimentacoes/${alheia}`)
      .set(autorizacao(usuario.token))
      .send(despesa());

    expect(resposta.status).toBe(404);
  });

  it('CT18: exclui a movimentação e ela não reaparece', async () => {
    const criada = await criarMovimentacao(despesa());

    const exclusao = await api()
      .delete(`/api/movimentacoes/${criada.body.id}`)
      .set(autorizacao(usuario.token));
    const historico = await listarMovimentacoes();

    expect(exclusao.status).toBe(204);
    expect(exclusao.body).toEqual({});
    expect(historico.body).toHaveLength(0);
  });

  it('não permite excluir movimentação de outro usuário', async () => {
    const outroUsuario = await criarUsuarioDeTeste();
    const categoriaAlheia = await criarCategoriaDeTeste(outroUsuario.id, 'despesa');
    const alheia = await criarMovimentacaoDeTeste(outroUsuario.id, {
      valor: '50.00',
      tipo: 'despesa',
      categoriaId: categoriaAlheia,
    });

    const resposta = await api()
      .delete(`/api/movimentacoes/${alheia}`)
      .set(autorizacao(usuario.token));
    const listaDoDono = await listarMovimentacoes('', outroUsuario.token);

    expect(resposta.status).toBe(404);
    expect(listaDoDono.body).toHaveLength(1);
  });

  it('recusa identificador inválido', async () => {
    const resposta = await api().delete('/api/movimentacoes/abc').set(autorizacao(usuario.token));

    expect(resposta.status).toBe(400);
  });
});

describe('histórico e filtros (US07 / US08)', () => {
  beforeEach(async () => {
    const alimentacao = await criarCategoriaDeTeste(usuario.id, 'despesa', 'Alimentação');
    await criarMovimentacaoDeTeste(usuario.id, {
      descricao: 'Salário',
      valor: '5000.00',
      tipo: 'receita',
      categoriaId: categoriaReceita,
      data: '2026-09-30',
    });
    await criarMovimentacaoDeTeste(usuario.id, {
      descricao: 'Aluguel',
      valor: '1800.00',
      tipo: 'despesa',
      categoriaId: categoriaDespesa,
      data: '2026-10-05',
    });
    await criarMovimentacaoDeTeste(usuario.id, {
      descricao: 'Mercado',
      valor: '320.50',
      tipo: 'despesa',
      categoriaId: alimentacao,
      data: '2026-10-20',
    });
  });

  it('CT20: lista as movimentações da mais recente para a mais antiga', async () => {
    const resposta = await listarMovimentacoes();

    expect(resposta.status).toBe(200);
    expect(resposta.body.map((item: { descricao: string }) => item.descricao)).toEqual([
      'Mercado',
      'Aluguel',
      'Salário',
    ]);
    expect(resposta.body[0]).toEqual({
      id: expect.any(Number),
      descricao: 'Mercado',
      valor: 320.5,
      tipo: 'despesa',
      data: '2026-10-20',
      categoriaId: expect.any(Number),
      categoriaNome: 'Alimentação',
      criadoEm: expect.stringMatching(/Z$/),
      atualizadoEm: expect.stringMatching(/Z$/),
    });
  });

  it('CT21: filtra por categoria', async () => {
    const resposta = await listarMovimentacoes(`?categoriaId=${categoriaDespesa}`);

    expect(resposta.body.map((item: { descricao: string }) => item.descricao)).toEqual(['Aluguel']);
  });

  it('CT22: filtra por período, incluindo as datas-limite', async () => {
    const resposta = await listarMovimentacoes('?dataInicio=2026-10-01&dataFim=2026-10-20');

    expect(resposta.body.map((item: { descricao: string }) => item.descricao)).toEqual([
      'Mercado',
      'Aluguel',
    ]);
  });

  it('combina filtro de período e categoria', async () => {
    const resposta = await listarMovimentacoes(
      `?dataInicio=2026-10-01&dataFim=2026-10-31&categoriaId=${categoriaReceita}`,
    );

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual([]);
  });

  it('CT23: filtro sem resultado devolve lista vazia, sem erro', async () => {
    const resposta = await listarMovimentacoes('?dataInicio=2025-01-01&dataFim=2025-01-31');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual([]);
  });

  it('recusa período com data final anterior à inicial', async () => {
    const resposta = await listarMovimentacoes('?dataInicio=2026-10-31&dataFim=2026-10-01');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toContainEqual({
      campo: 'dataFim',
      mensagem: 'A data final deve ser igual ou posterior à data inicial.',
    });
  });

  it('recusa filtros com formato inválido', async () => {
    const resposta = await listarMovimentacoes('?dataInicio=01/10/2026&categoriaId=abc');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes.map((d: { campo: string }) => d.campo)).toEqual(
      expect.arrayContaining(['dataInicio', 'categoriaId']),
    );
  });

  it('não exibe movimentações de outros usuários', async () => {
    const outroUsuario = await criarUsuarioDeTeste();

    const resposta = await listarMovimentacoes('', outroUsuario.token);

    expect(resposta.body).toEqual([]);
  });
});
