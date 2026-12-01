import type { ReactNode } from 'react';
import styles from './AuthCard.module.css';
import { Icone } from './Icone';

interface AuthCardProps {
  titulo: string;
  subtitulo: string;
  children: ReactNode;
  rodape: ReactNode;
}

/** Moldura comum das páginas de login e cadastro. */
export function AuthCard({ titulo, subtitulo, children, rodape }: AuthCardProps) {
  return (
    <main className={styles.pagina}>
      <section className={`cartao ${styles.cartao}`}>
        <header className={styles.cabecalho}>
          <span className={styles.marca}>
            <Icone nome="carteira" />
          </span>
          <h1>{titulo}</h1>
          <p className="texto-secundario">{subtitulo}</p>
        </header>
        {children}
        <div className={styles.rodape}>{rodape}</div>
      </section>
    </main>
  );
}
