import type { FiltrosMovimentacao } from '../types/api';
import { converterTextoEmValor } from './formatadores';

// Validações dos formulários. Seguem as mesmas regras e mensagens da API,
// que continua sendo a responsável final pela validação dos dados.
// Cada função retorna a mensagem de erro ou `null` quando o valor é válido.

export const TAMANHO_MINIMO_SENHA = 8;

const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarObrigatorio(valor: string, rotulo: string): string | null {
  return valor.trim() ? null : `Informe ${rotulo}.`;
}

export function validarEmail(valor: string): string | null {
  if (!valor.trim()) return 'Informe o e-mail.';
  return PADRAO_EMAIL.test(valor.trim()) ? null : 'Informe um e-mail válido.';
}

export function validarNovaSenha(valor: string): string | null {
  if (!valor) return 'Informe a senha.';
  return valor.length >= TAMANHO_MINIMO_SENHA
    ? null
    : `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
}

export function validarValor(texto: string): string | null {
  if (!texto.trim()) return 'Informe o valor.';
  const valor = converterTextoEmValor(texto);
  if (valor === null) {
    return 'Informe um valor válido, com até duas casas decimais (ex.: 150,00).';
  }
  return valor > 0 ? null : 'O valor deve ser maior que zero.';
}

/** Indica se algum filtro do histórico está preenchido. */
export function possuiFiltros({ dataInicio, dataFim, categoriaId }: FiltrosMovimentacao): boolean {
  return Boolean(dataInicio || dataFim || categoriaId);
}

/** O período é válido quando a data final não é anterior à inicial. */
export function periodoValido({ dataInicio, dataFim }: FiltrosMovimentacao): boolean {
  // Datas AAAA-MM-DD podem ser comparadas como texto.
  return !dataInicio || !dataFim || dataInicio <= dataFim;
}

/** Indica se algum campo do formulário tem mensagem de erro. */
export function possuiErros(erros: Record<string, string | null>): boolean {
  return Object.values(erros).some((mensagem) => mensagem !== null);
}
