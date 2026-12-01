import type { ReactNode } from 'react';
import styles from './Feedback.module.css';
import { Icone, type NomeIcone } from './Icone';

interface EstadoVazioProps {
  mensagem: string;
  icone?: NomeIcone;
  acao?: ReactNode;
}

export function EstadoVazio({ mensagem, icone = 'vazio', acao }: EstadoVazioProps) {
  return (
    <div className={styles.centralizado}>
      <Icone nome={icone} tamanho={40} />
      <p>{mensagem}</p>
      {acao}
    </div>
  );
}
