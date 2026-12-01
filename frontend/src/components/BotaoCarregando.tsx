import type { ButtonHTMLAttributes } from 'react';
import styles from './Feedback.module.css';

interface BotaoCarregandoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  carregando: boolean;
}

/** Botão principal que fica desabilitado e mostra um indicador durante a operação. */
export function BotaoCarregando({
  carregando,
  children,
  className = 'botao botao--primario',
  disabled,
  ...props
}: BotaoCarregandoProps) {
  return (
    <button
      {...props}
      className={className}
      disabled={carregando || disabled}
      aria-busy={carregando}
    >
      {carregando && <span className={styles.indicadorPequeno} aria-hidden="true" />}
      {children}
    </button>
  );
}
