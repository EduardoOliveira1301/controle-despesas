import type { RequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';

export const rotaNaoEncontrada: RequestHandler = () => {
  throw AppError.naoEncontrado('Rota não encontrada.', 'ROTA_NAO_ENCONTRADA');
};
