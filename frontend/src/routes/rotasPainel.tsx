import { DashboardPage } from '../pages/DashboardPage';
import { HistoricoPage } from '../pages/HistoricoPage';
import { CAMINHOS } from './caminhos';
import type { DefinicaoRota } from './tipos';

/** Página inicial (resumo financeiro) e histórico de movimentações. */
export const rotasPainel: DefinicaoRota[] = [
  { caminho: CAMINHOS.inicio, elemento: <DashboardPage /> },
  { caminho: CAMINHOS.historico, elemento: <HistoricoPage /> },
];
