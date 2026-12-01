// Tipos que espelham o contrato da API (docs/api/contrato.md).

export type TipoMovimentacao = 'receita' | 'despesa';

export const ROTULOS_TIPO: Record<TipoMovimentacao, string> = {
  receita: 'Receita',
  despesa: 'Despesa',
};

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  criadoEm: string;
}

/** Resposta do login. */
export interface Sessao {
  token: string;
  usuario: Usuario;
}

export interface Categoria {
  id: number;
  nome: string;
  tipo: TipoMovimentacao;
}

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

/** Corpo enviado para criar ou atualizar uma movimentação. */
export interface DadosMovimentacao {
  descricao: string;
  valor: number;
  tipo: TipoMovimentacao;
  categoriaId: number;
  data: string;
}

/** Filtros opcionais do histórico (datas no formato AAAA-MM-DD). */
export interface FiltrosMovimentacao {
  dataInicio?: string;
  dataFim?: string;
  categoriaId?: number;
}

export interface ResumoFinanceiro {
  receitas: number;
  despesas: number;
  saldo: number;
}

/** Formato padrão de erro devolvido pela API. */
export interface RespostaErro {
  erro: {
    codigo: string;
    mensagem: string;
    detalhes?: { campo: string; mensagem: string }[];
  };
}
