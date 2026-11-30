export const TIPOS_MOVIMENTACAO = ['receita', 'despesa'] as const;

export type TipoMovimentacao = (typeof TIPOS_MOVIMENTACAO)[number];
