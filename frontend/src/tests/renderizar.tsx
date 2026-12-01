import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { ProvedoresDeTeste } from './ProvedoresDeTeste';

/** Página exibida para endereços não registrados no teste: permite verificar a navegação. */
function DestinoDaNavegacao() {
  const { pathname } = useLocation();
  return <p>Rota: {pathname}</p>;
}

interface OpcoesRenderizacao {
  /** Endereço em que a página é aberta. */
  caminho?: string;
  /** Estado enviado junto da navegação (ex.: movimentação em edição). */
  estado?: unknown;
}

/**
 * Renderiza `pagina` no endereço informado, com os provedores da aplicação.
 * Qualquer navegação para outro endereço exibe "Rota: <endereço>".
 */
export function renderizarPagina(
  pagina: ReactElement,
  { caminho = '/teste', estado }: OpcoesRenderizacao = {},
) {
  const usuario = userEvent.setup();
  const resultado = render(
    <MemoryRouter
      initialEntries={[{ pathname: '/inicio-do-teste' }, { pathname: caminho, state: estado }]}
      initialIndex={1}
    >
      <ProvedoresDeTeste>
        <Routes>
          <Route path={caminho} element={pagina} />
          <Route path="*" element={<DestinoDaNavegacao />} />
        </Routes>
      </ProvedoresDeTeste>
    </MemoryRouter>,
  );
  return { usuario, ...resultado };
}
