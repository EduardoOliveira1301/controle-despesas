import { beforeAll, describe, expect, it } from 'vitest';
import { limparBanco } from './helpers/database.js';
import { api, autorizacao } from './helpers/http.js';

// Teste de sistema (seção 18.3 do planejamento): percorre o fluxo completo
// usando somente a API pública, como o front-end faz.
describe('fluxo completo pela API', () => {
  let token: string;
  let categoriaSalario: number;
  let categoriaMoradia: number;
  let despesaId: number;

  beforeAll(async () => {
    await limparBanco();
  });

  it('cadastra e autentica o usuário', async () => {
    const cadastro = await api()
      .post('/api/auth/register')
      .send({ nome: 'Maria Silva', email: 'maria@email.com', senha: 'senha-segura' });
    expect(cadastro.status).toBe(201);

    const login = await api()
      .post('/api/auth/login')
      .send({ email: 'maria@email.com', senha: 'senha-segura' });
    expect(login.status).toBe(200);
    token = login.body.token;
  });

  it('cria categorias de receita e de despesa', async () => {
    const salario = await api()
      .post('/api/categorias')
      .set(autorizacao(token))
      .send({ nome: 'Salário', tipo: 'receita' });
    const moradia = await api()
      .post('/api/categorias')
      .set(autorizacao(token))
      .send({ nome: 'Moradia', tipo: 'despesa' });

    expect(salario.status).toBe(201);
    expect(moradia.status).toBe(201);
    categoriaSalario = salario.body.id;
    categoriaMoradia = moradia.body.id;
  });

  it('registra receita e despesa e atualiza o resumo', async () => {
    await api().post('/api/movimentacoes').set(autorizacao(token)).send({
      descricao: 'Salário',
      valor: 5000,
      tipo: 'receita',
      categoriaId: categoriaSalario,
      data: '2026-10-05',
    });
    const despesa = await api().post('/api/movimentacoes').set(autorizacao(token)).send({
      descricao: 'Aluguel',
      valor: 1800,
      tipo: 'despesa',
      categoriaId: categoriaMoradia,
      data: '2026-10-09',
    });
    despesaId = despesa.body.id;

    const resumo = await api().get('/api/resumo').set(autorizacao(token));
    expect(resumo.body).toEqual({ receitas: 5000, despesas: 1800, saldo: 3200 });
  });

  it('consulta o histórico e filtra por categoria', async () => {
    const historico = await api().get('/api/movimentacoes').set(autorizacao(token));
    const filtrado = await api()
      .get(`/api/movimentacoes?categoriaId=${categoriaMoradia}`)
      .set(autorizacao(token));

    expect(historico.body).toHaveLength(2);
    expect(filtrado.body).toHaveLength(1);
    expect(filtrado.body[0].descricao).toBe('Aluguel');
  });

  it('edita e exclui a despesa, recalculando o saldo', async () => {
    await api().put(`/api/movimentacoes/${despesaId}`).set(autorizacao(token)).send({
      descricao: 'Aluguel',
      valor: 2000,
      tipo: 'despesa',
      categoriaId: categoriaMoradia,
      data: '2026-10-09',
    });
    expect((await api().get('/api/resumo').set(autorizacao(token))).body.saldo).toBe(3000);

    await api().delete(`/api/movimentacoes/${despesaId}`).set(autorizacao(token));
    expect((await api().get('/api/resumo').set(autorizacao(token))).body.saldo).toBe(5000);
  });
});
