import type { DadosMovimentacao, FiltrosMovimentacao, Movimentacao } from '../types/api';
import { apiClient } from './apiClient';

/** Converte os filtros preenchidos em parâmetros de consulta. */
export function filtrosParaQuery(filtros: FiltrosMovimentacao): Record<string, string> {
  const query: Record<string, string> = {};
  if (filtros.dataInicio) query.dataInicio = filtros.dataInicio;
  if (filtros.dataFim) query.dataFim = filtros.dataFim;
  if (filtros.categoriaId) query.categoriaId = String(filtros.categoriaId);
  return query;
}

/** Normaliza o corpo enviado: descrição sem espaços extras e valor arredondado em centavos. */
function prepararCorpo(dados: DadosMovimentacao): DadosMovimentacao {
  return {
    ...dados,
    descricao: dados.descricao.trim(),
    valor: Math.round(dados.valor * 100) / 100,
  };
}

export const movimentacaoService = {
  listar(filtros: FiltrosMovimentacao = {}): Promise<Movimentacao[]> {
    return apiClient.get<Movimentacao[]>('/movimentacoes', filtrosParaQuery(filtros));
  },

  criar(dados: DadosMovimentacao): Promise<Movimentacao> {
    return apiClient.post<Movimentacao>('/movimentacoes', prepararCorpo(dados));
  },

  atualizar(id: number, dados: DadosMovimentacao): Promise<Movimentacao> {
    return apiClient.put<Movimentacao>(`/movimentacoes/${id}`, prepararCorpo(dados));
  },

  excluir(id: number): Promise<void> {
    return apiClient.delete(`/movimentacoes/${id}`);
  },
};
