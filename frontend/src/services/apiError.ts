/** Erro devolvido pela API ou falha de comunicação com o servidor. */
export class ApiError extends Error {
  /** Código HTTP da resposta; `null` quando o servidor não respondeu. */
  readonly status: number | null;
  /** Código do erro definido pela API (ex.: `DADOS_INVALIDOS`). */
  readonly codigo: string | null;
  /** Mensagens de validação por campo, quando a API as informa. */
  readonly detalhes: string[];

  constructor(
    mensagem: string,
    status: number | null,
    codigo: string | null,
    detalhes: string[] = [],
  ) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }

  static semConexao(): ApiError {
    return new ApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      null,
      'SEM_CONEXAO',
    );
  }
}

/** Converte qualquer erro capturado em ApiError, pronto para exibição. */
export function paraApiError(erro: unknown): ApiError {
  return erro instanceof ApiError
    ? erro
    : new ApiError('Ocorreu um erro inesperado. Tente novamente.', null, null);
}

/** Mensagem pronta para exibição a partir de qualquer erro capturado. */
export function mensagemDoErro(erro: unknown): string {
  return paraApiError(erro).message;
}
