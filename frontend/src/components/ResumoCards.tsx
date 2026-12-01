import type { ResumoFinanceiro } from '../types/api';
import { formatarMoeda } from '../utils/formatadores';
import { Icone, type NomeIcone } from './Icone';
import styles from './ResumoCards.module.css';

interface ResumoCardsProps {
  resumo: ResumoFinanceiro;
}

/** Total de receitas, total de despesas e saldo, calculados pela API. */
export function ResumoCards({ resumo }: ResumoCardsProps) {
  const saldoNegativo = resumo.saldo < 0;

  return (
    <div className={styles.grade}>
      <CartaoResumo
        titulo="Receitas"
        valor={resumo.receitas}
        icone="entrada"
        estilo={styles.receita}
      />
      <CartaoResumo
        titulo="Despesas"
        valor={resumo.despesas}
        icone="saida"
        estilo={styles.despesa}
      />
      <CartaoResumo
        titulo={saldoNegativo ? 'Saldo (negativo)' : 'Saldo'}
        valor={resumo.saldo}
        icone="carteira"
        estilo={saldoNegativo ? styles.despesa : styles.saldo}
      />
    </div>
  );
}

interface CartaoResumoProps {
  titulo: string;
  valor: number;
  icone: NomeIcone;
  estilo: string;
}

function CartaoResumo({ titulo, valor, icone, estilo }: CartaoResumoProps) {
  return (
    <section className={`cartao ${styles.cartao} ${estilo}`}>
      <span className={styles.icone}>
        <Icone nome={icone} />
      </span>
      <div>
        <h2 className="texto-secundario">{titulo}</h2>
        <p className={styles.valor}>{formatarMoeda(valor)}</p>
      </div>
    </section>
  );
}
