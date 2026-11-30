import { z } from 'zod';
import { TIPOS_MOVIMENTACAO } from '../models/tipo-movimentacao.js';
import { ehDataValida } from '../utils/date.js';

// Regras de validação reutilizadas pelos validadores de cada recurso.
// Os rótulos são escritos com artigo ("o nome", "a descrição") para formar
// mensagens naturais: "Informe o nome.", "A descrição deve ter...".

const VALOR_MAXIMO = 9_999_999_999.99;

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function ausente(input: unknown): boolean {
  return input === undefined || input === null;
}

export function textoObrigatorio(rotulo: string, tamanhoMaximo: number) {
  return z
    .string({
      error: (issue) =>
        ausente(issue.input) ? `Informe ${rotulo}.` : `${capitalizar(rotulo)} deve ser um texto.`,
    })
    .trim()
    .min(1, `Informe ${rotulo}.`)
    .max(tamanhoMaximo, `${capitalizar(rotulo)} deve ter no máximo ${tamanhoMaximo} caracteres.`);
}

export function emailObrigatorio() {
  return textoObrigatorio('o e-mail', 255)
    .toLowerCase()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Informe um e-mail válido.');
}

export const tipoMovimentacao = z.enum(TIPOS_MOVIMENTACAO, {
  error: (issue) =>
    ausente(issue.input) ? 'Informe o tipo.' : 'O tipo deve ser "receita" ou "despesa".',
});

export const valorMonetario = z
  .number({
    error: (issue) => (ausente(issue.input) ? 'Informe o valor.' : 'O valor deve ser um número.'),
  })
  .positive('O valor deve ser maior que zero.')
  .max(VALOR_MAXIMO, 'O valor excede o máximo permitido.')
  .refine(
    (valor) => Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-6,
    'O valor deve ter no máximo duas casas decimais.',
  );

export function dataObrigatoria(rotulo: string) {
  return z
    .string({
      error: (issue) =>
        ausente(issue.input) ? `Informe ${rotulo}.` : `${capitalizar(rotulo)} deve ser um texto.`,
    })
    .refine(ehDataValida, `${capitalizar(rotulo)} deve ser uma data válida no formato AAAA-MM-DD.`);
}

/** Identificador numérico vindo do corpo JSON (já é número). */
export function idObrigatorio(rotulo: string) {
  return z
    .number({
      error: (issue) =>
        ausente(issue.input) ? `Informe ${rotulo}.` : `${capitalizar(rotulo)} deve ser um número.`,
    })
    .int(`${capitalizar(rotulo)} deve ser um número inteiro.`)
    .positive(`${capitalizar(rotulo)} deve ser um número positivo.`);
}

/** Identificador vindo da URL ou da query string (chega como texto). */
export function idDeTexto(rotulo: string) {
  return z
    .string({ error: `${capitalizar(rotulo)} deve ser um número inteiro positivo.` })
    .regex(/^[1-9]\d{0,9}$/, `${capitalizar(rotulo)} deve ser um número inteiro positivo.`)
    .transform(Number);
}
