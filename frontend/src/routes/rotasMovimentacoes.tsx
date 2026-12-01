import { CategoriasPage } from '../pages/CategoriasPage';
import { EditarMovimentacaoPage } from '../pages/EditarMovimentacaoPage';
import { MovimentacaoFormPage } from '../pages/MovimentacaoFormPage';
import { CAMINHOS } from './caminhos';
import type { DefinicaoRota } from './tipos';

/** Cadastro e edição de movimentações e de categorias. */
export const rotasMovimentacoes: DefinicaoRota[] = [
  { caminho: CAMINHOS.novaReceita, elemento: <MovimentacaoFormPage tipo="receita" /> },
  { caminho: CAMINHOS.novaDespesa, elemento: <MovimentacaoFormPage tipo="despesa" /> },
  { caminho: CAMINHOS.editarMovimentacao, elemento: <EditarMovimentacaoPage /> },
  { caminho: CAMINHOS.categorias, elemento: <CategoriasPage /> },
];
