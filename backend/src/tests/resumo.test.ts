import { beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../config/database.js';
import { calcularResumo } from '../services/resumo.service.js';
import {
  criarCategoriaDeTeste,
  criarMovimentacaoDeTeste,
  criarUsuarioDeTeste,
  limparBanco,
  type UsuarioDeTeste,
} from './helpers/database.js';
import { api, autorizacao } from './helpers/http.js';

describe('calcularResumo (regra do saldo)', () => {
  it('calcula receitas menos despesas', () => {
    expect(calcularResumo({ receitas: 500000, despesas: 180000 })).toEqual({
      receitas: 5000,
      despesas: 1800,
      saldo: 3200,
    });
  });

  it('permite saldo negativo', () => {
    expect(calcularResumo({ receitas: 100000, despesas: 150000 }).saldo).toBe(-500);
  });

  it('não acumula erro de arredondamento', () => {
    expect(calcularResumo({ receitas: 30, despesas: 10 }).saldo).toBe(0.2);
  });
});

describe('GET /api/resumo (US06)', () => {
  let usuario: UsuarioDeTeste;
  let categoriaReceita: number;
  let categoriaDespesa: number;

  function obterResumo(token = usuario.token) {
    return api().get('/api/resumo').set(autorizacao(token));
  }

  function registrar(tipo: 'receita' | 'despesa', valor: string) {
    return criarMovimentacaoDeTeste(usuario.id, {
      valor,
      tipo,
      categoriaId: tipo === 'receita' ? categoriaReceita : categoriaDespesa,
    });
  }

  beforeEach(async () => {
    await limparBanco();
    usuario = await criarUsuarioDeTeste();
    categoriaReceita = await criarCategoriaDeTeste(usuario.id, 'receita');
    categoriaDespesa = await criarCategoriaDeTeste(usuario.id, 'despesa');
  });

  it('exige autenticação', async () => {
    const resposta = await api().get('/api/resumo');

    expect(resposta.status).toBe(401);
  });

  it('devolve zeros quando não há movimentações', async () => {
    const resposta = await obterResumo();

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ receitas: 0, despesas: 0, saldo: 0 });
  });

  it('CT12: apenas receita', async () => {
    await registrar('receita', '5000.00');

    expect((await obterResumo()).body).toEqual({ receitas: 5000, despesas: 0, saldo: 5000 });
  });

  it('CT13: receita e despesa', async () => {
    await registrar('receita', '5000.00');
    await registrar('despesa', '1800.00');

    expect((await obterResumo()).body).toEqual({ receitas: 5000, despesas: 1800, saldo: 3200 });
  });

  it('CT14: múltiplas movimentações, com centavos', async () => {
    await registrar('receita', '5000.00');
    await registrar('receita', '750.00');
    await registrar('despesa', '1800.00');
    await registrar('despesa', '320.50');

    expect((await obterResumo()).body).toEqual({
      receitas: 5750,
      despesas: 2120.5,
      saldo: 3629.5,
    });
  });

  it('CT15: despesas superiores às receitas geram saldo negativo', async () => {
    await registrar('receita', '1000.00');
    await registrar('despesa', '1500.00');

    expect((await obterResumo()).body.saldo).toBe(-500);
  });

  it('considera apenas os valores do usuário autenticado', async () => {
    await registrar('receita', '5000.00');
    const outroUsuario = await criarUsuarioDeTeste();

    expect((await obterResumo(outroUsuario.token)).body).toEqual({
      receitas: 0,
      despesas: 0,
      saldo: 0,
    });
  });

  it('RF14: reflete alterações e exclusões de movimentações', async () => {
    await registrar('receita', '5000.00');
    const despesaId = await registrar('despesa', '1800.00');

    await pool.execute('UPDATE movimentacoes SET valor = ? WHERE id = ?', ['2000.00', despesaId]);
    expect((await obterResumo()).body.saldo).toBe(3000);

    await pool.execute('DELETE FROM movimentacoes WHERE id = ?', [despesaId]);
    expect((await obterResumo()).body.saldo).toBe(5000);
  });
});
