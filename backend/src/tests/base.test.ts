import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { autenticar, usuarioAutenticado } from '../middlewares/authenticate.js';
import { errorHandler } from '../middlewares/error-handler.js';
import { gerarToken } from '../utils/token.js';
import { api, autorizacao } from './helpers/http.js';

describe('estrutura da API', () => {
  it('responde na rota de verificação', async () => {
    const resposta = await api().get('/api/health');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ status: 'ok' });
  });

  it('devolve 404 no formato padrão para rotas inexistentes', async () => {
    const resposta = await api().get('/api/rota-que-nao-existe');

    expect(resposta.status).toBe(404);
    expect(resposta.body).toEqual({
      erro: { codigo: 'ROTA_NAO_ENCONTRADA', mensagem: 'Rota não encontrada.' },
    });
  });

  it('devolve 400 quando o corpo não é um JSON válido', async () => {
    const resposta = await api()
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"nome":');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.codigo).toBe('JSON_INVALIDO');
  });

  it('não expõe o cabeçalho X-Powered-By', async () => {
    const resposta = await api().get('/api/health');

    expect(resposta.headers['x-powered-by']).toBeUndefined();
  });
});

describe('middleware de autenticação', () => {
  // Aplicação mínima com uma rota protegida, independente dos demais módulos.
  const appProtegido = express();
  appProtegido.get('/protegida', autenticar, (req, res) => {
    res.json({ usuarioId: usuarioAutenticado(req) });
  });
  appProtegido.use(errorHandler);

  function acessarRotaProtegida() {
    return request(appProtegido).get('/protegida');
  }

  it('libera o acesso com token válido e identifica o usuário', async () => {
    const resposta = await acessarRotaProtegida().set(autorizacao(gerarToken(42)));

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ usuarioId: 42 });
  });

  it('recusa requisição sem token', async () => {
    const resposta = await acessarRotaProtegida();

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro.codigo).toBe('NAO_AUTENTICADO');
  });

  it('recusa token malformado', async () => {
    const resposta = await acessarRotaProtegida().set(autorizacao('token-invalido'));

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro.codigo).toBe('SESSAO_INVALIDA');
  });

  it('recusa token com assinatura adulterada', async () => {
    const [cabecalho, corpo] = gerarToken(1).split('.');
    const tokenAdulterado = `${cabecalho}.${corpo}.assinatura-falsa`;

    const resposta = await acessarRotaProtegida().set(autorizacao(tokenAdulterado));

    expect(resposta.status).toBe(401);
  });
});
