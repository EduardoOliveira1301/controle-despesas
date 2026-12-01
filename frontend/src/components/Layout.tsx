import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { useVoltar } from '../hooks/useVoltar';
import { CAMINHOS } from '../routes/caminhos';
import { BotaoSair } from './BotaoSair';
import { Icone } from './Icone';
import styles from './Layout.module.css';

const DESTINOS_MENU = [
  { caminho: CAMINHOS.inicio, rotulo: 'Página inicial' },
  { caminho: CAMINHOS.historico, rotulo: 'Histórico' },
  { caminho: CAMINHOS.categorias, rotulo: 'Categorias' },
];

interface LayoutProps {
  titulo: string;
  children: ReactNode;
  /** Exibe o botão "voltar" ao lado do título (telas abertas a partir de outra). */
  exibirVoltar?: boolean;
}

/** Estrutura comum das páginas autenticadas: barra superior com menu e conteúdo centralizado. */
export function Layout({ titulo, children, exibirVoltar = false }: LayoutProps) {
  const [menuAberto, setMenuAberto] = useState(false);
  const voltar = useVoltar();

  return (
    <>
      <header className={styles.barraSuperior}>
        <div className={styles.barraConteudo}>
          <Link to={CAMINHOS.inicio} className={styles.marca}>
            <Icone nome="carteira" />
            Controle de Despesas
          </Link>

          <button
            type="button"
            className={styles.botaoMenu}
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            <Icone nome={menuAberto ? 'fechar' : 'menu'} />
          </button>

          <nav
            id="menu-principal"
            aria-label="Menu principal"
            className={`${styles.menu} ${menuAberto ? styles.menuAberto : ''}`}
          >
            {DESTINOS_MENU.map((destino) => (
              <NavLink
                key={destino.caminho}
                to={destino.caminho}
                end
                className={({ isActive }) =>
                  `${styles.linkMenu} ${isActive ? styles.linkAtivo : ''}`
                }
                onClick={() => setMenuAberto(false)}
              >
                {destino.rotulo}
              </NavLink>
            ))}
          </nav>

          <div className={styles.acoes}>
            <BotaoSair />
          </div>
        </div>
      </header>

      <main className={styles.conteudo}>
        <div className={styles.cabecalhoPagina}>
          {exibirVoltar && (
            <button
              type="button"
              className={styles.botaoVoltar}
              aria-label="Voltar"
              onClick={voltar}
            >
              <Icone nome="voltar" />
            </button>
          )}
          <h1>{titulo}</h1>
        </div>
        {children}
      </main>
    </>
  );
}
