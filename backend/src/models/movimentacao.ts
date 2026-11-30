import type { TipoMovimentacao } from './tipo-movimentacao.js';

export interface Movimentacao {
  id: number;
  descricao: string;
  /** Valor em reais, sempre positivo. O tipo indica se é entrada ou saída. */
  valor: number;
  tipo: TipoMovimentacao;
  /** Data no formato AAAA-MM-DD. */
  data: string;
  categoriaId: number;
  categoriaNome: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface FiltrosMovimentacao {
  dataInicio?: string;
  dataFim?: string;
  categoriaId?: number;
}
