import { Route, Routes } from 'react-router';
import { PaginaNaoEncontrada } from '../pages/PaginaNaoEncontrada';
import { RotaProtegida, RotaPublica } from './RotaProtegida';
import { rotasAutenticacao } from './rotasAutenticacao';
import { rotasMovimentacoes } from './rotasMovimentacoes';
import { rotasPainel } from './rotasPainel';
import type { DefinicaoRota } from './tipos';

const ROTAS: DefinicaoRota[] = [...rotasAutenticacao, ...rotasMovimentacoes, ...rotasPainel];

function renderizar(rotas: DefinicaoRota[]) {
  return rotas.map(({ caminho, elemento }) => (
    <Route key={caminho} path={caminho} element={elemento} />
  ));
}

/**
 * Sem sessão, qualquer página protegida leva ao login; com sessão, as páginas
 * de login e cadastro levam à página inicial.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RotaPublica />}>{renderizar(ROTAS.filter((rota) => rota.publica))}</Route>
      <Route element={<RotaProtegida />}>{renderizar(ROTAS.filter((rota) => !rota.publica))}</Route>
      <Route path="*" element={<PaginaNaoEncontrada />} />
    </Routes>
  );
}
