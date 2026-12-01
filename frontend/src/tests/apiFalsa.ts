import { vi } from 'vitest';
import { API_URL } from '../config';

export interface RequisicaoRegistrada {
  metodo: string;
  caminho: string;
  query: Record<string, string>;
  corpo: unknown;
  cabecalhos: Record<string, string>;
}

type Responder = (requisicao: RequisicaoRegistrada) => Response | Promise<Response>;

export function respostaJson(corpo: unknown, status = 200): Response {
  if (corpo === null) return new Response(null, { status });
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * API simulada para os testes: substitui o `fetch`, registra as requisições e
 * devolve respostas configuradas por método e caminho (sem o prefixo da API).
 */
export class ApiFalsa {
  readonly requisicoes: RequisicaoRegistrada[] = [];
  private readonly respostas = new Map<string, Responder>();

  constructor() {
    vi.stubGlobal('fetch', async (entrada: string, opcoes: RequestInit = {}) => {
      const url = new URL(entrada);
      const requisicao: RequisicaoRegistrada = {
        metodo: opcoes.method ?? 'GET',
        caminho: url.href.slice(API_URL.length).split('?')[0],
        query: Object.fromEntries(url.searchParams),
        corpo: typeof opcoes.body === 'string' ? JSON.parse(opcoes.body) : undefined,
        cabecalhos: (opcoes.headers ?? {}) as Record<string, string>,
      };
      this.requisicoes.push(requisicao);

      const responder = this.respostas.get(`${requisicao.metodo} ${requisicao.caminho}`);
      if (!responder) {
        return respostaJson(
          { erro: { codigo: 'ROTA_NAO_ENCONTRADA', mensagem: 'Rota não encontrada.' } },
          404,
        );
      }
      return responder(requisicao);
    });
  }

  responder(metodo: string, caminho: string, corpo: unknown, status = 200): void {
    this.respostas.set(`${metodo} ${caminho}`, () => respostaJson(corpo, status));
  }

  responderCom(metodo: string, caminho: string, responder: Responder): void {
    this.respostas.set(`${metodo} ${caminho}`, responder);
  }

  responderErro(
    metodo: string,
    caminho: string,
    status: number,
    codigo: string,
    mensagem: string,
  ): void {
    this.responder(metodo, caminho, { erro: { codigo, mensagem } }, status);
  }

  /** Simula servidor fora do ar (falha de rede). */
  falharConexao(metodo: string, caminho: string): void {
    this.respostas.set(`${metodo} ${caminho}`, () => {
      throw new TypeError('Failed to fetch');
    });
  }

  feitas(metodo: string, caminho: string): RequisicaoRegistrada[] {
    return this.requisicoes.filter(
      (requisicao) => requisicao.metodo === metodo && requisicao.caminho === caminho,
    );
  }
}
