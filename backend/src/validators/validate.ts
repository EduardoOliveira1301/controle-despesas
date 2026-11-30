import type { z } from 'zod';
import { AppError } from '../errors/app-error.js';

/** Valida os dados com o schema e lança 400 com a lista de campos inválidos. */
export function validar<T extends z.ZodType>(schema: T, dados: unknown): z.output<T> {
  const resultado = schema.safeParse(dados ?? {});

  if (!resultado.success) {
    const detalhes = resultado.error.issues.map((issue) => ({
      campo: issue.path.join('.') || 'corpo',
      mensagem: issue.message,
    }));
    throw AppError.dadosInvalidos(detalhes);
  }

  return resultado.data;
}
