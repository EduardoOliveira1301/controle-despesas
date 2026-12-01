import { Link } from 'react-router';
import { CAMINHOS, type EstadoEdicaoMovimentacao } from '../routes/caminhos';
import { ROTULOS_TIPO, type Movimentacao } from '../types/api';
import { formatarData, formatarMoeda } from '../utils/formatadores';
import { Icone } from './Icone';
import styles from './ListaMovimentacoes.module.css';

interface ListaMovimentacoesProps {
  movimentacoes: Movimentacao[];
}

/**
 * Lista de movimentações. Cada item abre a tela de edição, onde também é possível excluí-lo.
 * Receita e despesa são diferenciadas por cor, ícone, sinal e texto, para que a
 * informação não dependa apenas da cor.
 */
export function ListaMovimentacoes({ movimentacoes }: ListaMovimentacoesProps) {
  return (
    <ul className={styles.lista}>
      {movimentacoes.map((movimentacao) => (
        <li key={movimentacao.id}>
          <MovimentacaoItem movimentacao={movimentacao} />
        </li>
      ))}
    </ul>
  );
}

function MovimentacaoItem({ movimentacao }: { movimentacao: Movimentacao }) {
  const ehReceita = movimentacao.tipo === 'receita';
  const estado: EstadoEdicaoMovimentacao = { movimentacao };

  return (
    <Link to={CAMINHOS.editarMovimentacao} state={estado} className={styles.item}>
      <span className={`${styles.icone} ${styles[movimentacao.tipo]}`}>
        <Icone nome={ehReceita ? 'entrada' : 'saida'} />
      </span>
      <span className={styles.textos}>
        <span className={styles.descricao}>{movimentacao.descricao}</span>
        <br />
        <span className="texto-secundario">
          {ROTULOS_TIPO[movimentacao.tipo]} · {movimentacao.categoriaNome} ·{' '}
          {formatarData(movimentacao.data)}
        </span>
      </span>
      <span className={`${styles.valor} ${styles[movimentacao.tipo]}`}>
        {ehReceita ? '+' : '−'} {formatarMoeda(movimentacao.valor)}
      </span>
      <span className={styles.seta}>
        <Icone nome="seta" tamanho={18} />
      </span>
    </Link>
  );
}
