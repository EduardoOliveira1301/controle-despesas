import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import { env } from '../config/env.js';

interface ErroDoBodyParser {
  type?: string;
}

function tipoErroBodyParser(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null ? (error as ErroDoBodyParser).type : undefined;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      erro: {
        codigo: error.codigo,
        mensagem: error.message,
        ...(error.detalhes ? { detalhes: error.detalhes } : {}),
      },
    });
    return;
  }

  const tipoBodyParser = tipoErroBodyParser(error);

  if (tipoBodyParser === 'entity.parse.failed') {
    res.status(400).json({
      erro: { codigo: 'JSON_INVALIDO', mensagem: 'O corpo da requisição não é um JSON válido.' },
    });
    return;
  }

  if (tipoBodyParser === 'entity.too.large') {
    res.status(400).json({
      erro: {
        codigo: 'DADOS_INVALIDOS',
        mensagem: 'O corpo da requisição excede o tamanho permitido.',
      },
    });
    return;
  }

  // Erros não previstos são registrados no servidor, mas o cliente recebe
  // apenas uma mensagem genérica, sem detalhes internos.
  if (env.NODE_ENV !== 'test') {
    console.error(error);
  }

  res.status(500).json({
    erro: {
      codigo: 'ERRO_INTERNO',
      mensagem: 'Ocorreu um erro inesperado. Tente novamente mais tarde.',
    },
  });
};
