export interface DetalheErro {
  campo: string;
  mensagem: string;
}

/**
 * Erro previsto pela aplicação. É convertido pelo middleware de erros no
 * formato padrão de resposta: { erro: { codigo, mensagem, detalhes? } }.
 */
export class AppError extends Error {
  constructor(
    readonly statusCode: number,
    readonly codigo: string,
    mensagem: string,
    readonly detalhes?: DetalheErro[],
  ) {
    super(mensagem);
    this.name = 'AppError';
  }

  static dadosInvalidos(
    detalhes: DetalheErro[],
    mensagem = 'Dados inválidos. Revise os campos informados.',
    codigo = 'DADOS_INVALIDOS',
  ): AppError {
    return new AppError(400, codigo, mensagem, detalhes);
  }

  static naoAutenticado(mensagem: string, codigo = 'NAO_AUTENTICADO'): AppError {
    return new AppError(401, codigo, mensagem);
  }

  static naoEncontrado(mensagem: string, codigo = 'NAO_ENCONTRADO'): AppError {
    return new AppError(404, codigo, mensagem);
  }

  static conflito(mensagem: string, codigo = 'CONFLITO'): AppError {
    return new AppError(409, codigo, mensagem);
  }
}
