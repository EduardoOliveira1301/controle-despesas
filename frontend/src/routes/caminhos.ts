import type { Movimentacao } from '../types/api';

/** Endereços das páginas (mapa de navegação, seção 11 do planejamento). */
export const CAMINHOS = {
  login: '/login',
  cadastro: '/cadastro',
  inicio: '/',
  novaReceita: '/receitas/nova',
  novaDespesa: '/despesas/nova',
  editarMovimentacao: '/movimentacoes/editar',
  historico: '/historico',
  categorias: '/categorias',
} as const;

/**
 * Estado enviado ao abrir a edição. A movimentação vai junto da navegação,
 * pois a API não possui consulta de uma movimentação isolada.
 */
export interface EstadoEdicaoMovimentacao {
  movimentacao: Movimentacao;
}
