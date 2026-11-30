import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/app-error.js';

const ALGORITMO = 'HS256';

/** Gera o token de sessão do usuário. O id do usuário fica no campo "sub". */
export function gerarToken(usuarioId: number): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: String(usuarioId),
    algorithm: ALGORITMO,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

/** Valida o token e devolve o id do usuário. Lança 401 se for inválido ou expirado. */
export function obterUsuarioIdDoToken(token: string): number {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITMO] });
    const usuarioId = typeof payload === 'object' ? Number(payload.sub) : Number.NaN;

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      throw new Error('Token sem identificação de usuário.');
    }

    return usuarioId;
  } catch {
    throw AppError.naoAutenticado(
      'Sessão inválida ou expirada. Entre novamente.',
      'SESSAO_INVALIDA',
    );
  }
}
