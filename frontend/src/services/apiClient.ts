import { API_URL, TEMPO_LIMITE_REQUISICAO_MS } from '../config';
import type { RespostaErro } from '../types/api';
import { ApiError } from './apiError';

// Cliente HTTP único da aplicação: envia o token, converte JSON e padroniza
// o tratamento de erros. Os serviços de cada recurso usam apenas estas funções.

let tokenAtual: string | null = null;
let aoExpirarSessao: (() => void) | null = null;

/** Define o token enviado no cabeçalho Authorization (ou `null` para nenhum). */
export function definirToken(token: string | null): void {
  tokenAtual = token;
}

/** Define o que fazer quando a API recusa o token enviado (sessão expirada ou inválida). */
export function definirAoExpirarSessao(callback: (() => void) | null): void {
  aoExpirarSessao = callback;
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface OpcoesRequisicao {
  query?: Record<string, string>;
  corpo?: unknown;
}

function montarUrl(caminho: string, query?: Record<string, string>): string {
  const parametros = new URLSearchParams(query);
  const sufixo = parametros.size > 0 ? `?${parametros.toString()}` : '';
  return `${API_URL}${caminho}${sufixo}`;
}

function ehRespostaErro(dados: unknown): dados is RespostaErro {
  return (
    typeof dados === 'object' &&
    dados !== null &&
    'erro' in dados &&
    typeof (dados as RespostaErro).erro?.mensagem === 'string'
  );
}

function erroDaResposta(status: number, dados: unknown): ApiError {
  if (ehRespostaErro(dados)) {
    const { codigo, mensagem, detalhes = [] } = dados.erro;
    return new ApiError(
      mensagem,
      status,
      codigo,
      detalhes.map((detalhe) => detalhe.mensagem),
    );
  }
  const mensagem =
    status >= 500
      ? 'O servidor encontrou um erro. Tente novamente mais tarde.'
      : 'Não foi possível concluir a operação.';
  return new ApiError(mensagem, status, null);
}

async function lerCorpo(resposta: Response): Promise<unknown> {
  const texto = await resposta.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

async function requisitar<T>(
  metodo: Metodo,
  caminho: string,
  { query, corpo }: OpcoesRequisicao = {},
): Promise<T> {
  const cabecalhos: Record<string, string> = { Accept: 'application/json' };
  const tokenEnviado = tokenAtual;
  if (tokenEnviado) cabecalhos.Authorization = `Bearer ${tokenEnviado}`;
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';

  const controle = new AbortController();
  const temporizador = setTimeout(() => controle.abort(), TEMPO_LIMITE_REQUISICAO_MS);

  let resposta: Response;
  try {
    resposta = await fetch(montarUrl(caminho, query), {
      method: metodo,
      headers: cabecalhos,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: controle.signal,
    });
  } catch {
    // Falha de rede, servidor desligado ou tempo limite esgotado.
    throw ApiError.semConexao();
  } finally {
    clearTimeout(temporizador);
  }

  const dados = await lerCorpo(resposta);

  if (resposta.ok) {
    return dados as T;
  }

  if (resposta.status === 401 && tokenEnviado) {
    aoExpirarSessao?.();
  }
  throw erroDaResposta(resposta.status, dados);
}

export const apiClient = {
  get: <T>(caminho: string, query?: Record<string, string>) =>
    requisitar<T>('GET', caminho, { query }),
  post: <T>(caminho: string, corpo: unknown) => requisitar<T>('POST', caminho, { corpo }),
  put: <T>(caminho: string, corpo: unknown) => requisitar<T>('PUT', caminho, { corpo }),
  delete: (caminho: string) => requisitar<void>('DELETE', caminho),
};
