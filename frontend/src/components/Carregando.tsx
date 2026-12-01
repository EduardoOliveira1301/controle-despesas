import styles from './Feedback.module.css';

interface CarregandoProps {
  mensagem?: string;
}

export function Carregando({ mensagem = 'Carregando...' }: CarregandoProps) {
  return (
    <div className={styles.centralizado} role="status">
      <span className={styles.indicador} aria-hidden="true" />
      <p>{mensagem}</p>
    </div>
  );
}
