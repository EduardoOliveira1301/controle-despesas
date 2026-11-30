import type { Request, RequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import { obterUsuarioIdDoToken } from '../utils/token.js';

const PREFIXO_BEARER = 'Bearer ';

/** Exige o cabeçalho "Authorization: Bearer <token>" e identifica o usuário. */
export const autenticar: RequestHandler = (req, _res, next) => {
  const cabecalho = req.headers.authorization;

  if (!cabecalho?.startsWith(PREFIXO_BEARER)) {
    throw AppError.naoAutenticado('Autenticação necessária.');
  }

  req.usuarioId = obterUsuarioIdDoToken(cabecalho.slice(PREFIXO_BEARER.length).trim());
  next();
};

/** Retorna o id do usuário autenticado. Use apenas em rotas protegidas por `autenticar`. */
export function usuarioAutenticado(req: Request): number {
  if (req.usuarioId === undefined) {
    throw AppError.naoAutenticado('Autenticação necessária.');
  }
  return req.usuarioId;
}
