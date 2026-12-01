import type { ResumoFinanceiro } from '../models/resumo-financeiro.js';
import * as resumoRepository from '../repositories/resumo.repository.js';
import type { TotaisEmCentavos } from '../repositories/resumo.repository.js';
import { centavosParaReais } from '../utils/money.js';

/** Regra do saldo (RF08): soma das receitas menos soma das despesas. Pode ser negativo. */
export function calcularResumo(totais: TotaisEmCentavos): ResumoFinanceiro {
  return {
    receitas: centavosParaReais(totais.receitas),
    despesas: centavosParaReais(totais.despesas),
    saldo: centavosParaReais(totais.receitas - totais.despesas),
  };
}

export async function obterResumo(usuarioId: number): Promise<ResumoFinanceiro> {
  const totais = await resumoRepository.somarTotaisDoUsuario(usuarioId);
  return calcularResumo(totais);
}
