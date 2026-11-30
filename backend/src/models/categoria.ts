import type { TipoMovimentacao } from './tipo-movimentacao.js';

export interface Categoria {
  id: number;
  nome: string;
  tipo: TipoMovimentacao;
}
