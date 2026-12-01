import { describe, expect, it, vi } from 'vitest';
import { apiClient, definirAoExpirarSessao, definirToken } from '../services/apiClient';
import { ApiError } from '../services/apiError';
import { filtrosParaQuery, movimentacaoService } from '../services/movimentacaoService';
import { ApiFalsa, respostaJson } from './apiFalsa';

describe('cliente HTTP', () => {
  it('envia token, parâmetros de consulta e corpo em JSON', async () => {
    const api = new ApiFalsa();
    api.responder('POST', '/categorias', { id: 1 }, 201);
    api.responder('GET', '/movimentacoes', []);
    definirToken('abc');

    await apiClient.post('/categorias', { nome: 'Alimentação' });
    await apiClient.get('/movimentacoes', { categoriaId: '3' });

    const [criacao, consulta] = api.requisicoes;
    expect(criacao.cabecalhos.Authorization).toBe('Bearer abc');
    expect(criacao.cabecalhos['Content-Type']).toBe('application/json');
    expect(criacao.corpo).toEqual({ nome: 'Alimentação' });
    expect(consulta.query).toEqual({ categoriaId: '3' });
  });

  it('não envia o cabeçalho Authorization sem sessão', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/health', { status: 'ok' });

    await apiClient.get('/health');

    expect(api.requisicoes[0].cabecalhos.Authorization).toBeUndefined();
  });

  it('converte o erro padrão da API em ApiError', async () => {
    const api = new ApiFalsa();
    api.responder(
      'POST',
      '/movimentacoes',
      {
        erro: {
          codigo: 'DADOS_INVALIDOS',
          mensagem: 'Dados inválidos. Revise os campos informados.',
          detalhes: [{ campo: 'valor', mensagem: 'O valor deve ser maior que zero.' }],
        },
      },
      400,
    );

    const erro = await apiClient.post('/movimentacoes', {}).catch((falha: unknown) => falha);

    expect(erro).toBeInstanceOf(ApiError);
    expect(erro).toMatchObject({
      status: 400,
      codigo: 'DADOS_INVALIDOS',
      message: 'Dados inválidos. Revise os campos informados.',
      detalhes: ['O valor deve ser maior que zero.'],
    });
  });

  it('usa mensagem genérica quando o servidor não envia o formato padrão', async () => {
    const api = new ApiFalsa();
    api.responderCom(
      'GET',
      '/resumo',
      () => new Response('Internal Server Error', { status: 500 }),
    );

    await expect(apiClient.get('/resumo')).rejects.toThrow(
      'O servidor encontrou um erro. Tente novamente mais tarde.',
    );
  });

  it('informa falha de conexão', async () => {
    const api = new ApiFalsa();
    api.falharConexao('GET', '/resumo');

    await expect(apiClient.get('/resumo')).rejects.toMatchObject({ codigo: 'SEM_CONEXAO' });
  });

  it('avisa que a sessão expirou quando o token enviado é recusado', async () => {
    const api = new ApiFalsa();
    api.responderErro('GET', '/resumo', 401, 'SESSAO_INVALIDA', 'Sessão inválida ou expirada.');
    const aoExpirar = vi.fn();
    definirToken('expirado');
    definirAoExpirarSessao(aoExpirar);

    await expect(apiClient.get('/resumo')).rejects.toBeInstanceOf(ApiError);
    expect(aoExpirar).toHaveBeenCalledTimes(1);
  });

  it('não trata credenciais inválidas no login como sessão expirada', async () => {
    const api = new ApiFalsa();
    api.responderErro(
      'POST',
      '/auth/login',
      401,
      'CREDENCIAIS_INVALIDAS',
      'E-mail ou senha inválidos.',
    );
    const aoExpirar = vi.fn();
    definirAoExpirarSessao(aoExpirar);

    await expect(apiClient.post('/auth/login', {})).rejects.toThrow('E-mail ou senha inválidos.');
    expect(aoExpirar).not.toHaveBeenCalled();
  });

  it('aceita resposta 204 sem corpo', async () => {
    const api = new ApiFalsa();
    api.responderCom('DELETE', '/movimentacoes/1', () => respostaJson(null, 204));

    await expect(apiClient.delete('/movimentacoes/1')).resolves.toBeNull();
  });
});

describe('serviço de movimentações', () => {
  it('inclui na consulta apenas os filtros preenchidos', () => {
    expect(filtrosParaQuery({})).toEqual({});
    expect(filtrosParaQuery({ dataInicio: '2026-10-01', categoriaId: 3 })).toEqual({
      dataInicio: '2026-10-01',
      categoriaId: '3',
    });
  });

  it('envia exatamente o corpo esperado pela API', async () => {
    const api = new ApiFalsa();
    api.responder('POST', '/movimentacoes', {}, 201);

    await movimentacaoService.criar({
      descricao: '  Energia elétrica ',
      valor: 150.004,
      tipo: 'despesa',
      categoriaId: 3,
      data: '2026-10-09',
    });

    expect(api.requisicoes[0].corpo).toEqual({
      descricao: 'Energia elétrica',
      valor: 150,
      tipo: 'despesa',
      categoriaId: 3,
      data: '2026-10-09',
    });
  });
});
