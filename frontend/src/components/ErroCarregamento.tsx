import styles from './Feedback.module.css';
import { Icone } from './Icone';

interface ErroCarregamentoProps {
  mensagem: string;
  aoTentarNovamente: () => void;
}

/** Erro ao carregar dados, com opção de tentar novamente. */
export function ErroCarregamento({ mensagem, aoTentarNovamente }: ErroCarregamentoProps) {
  return (
    <div className={styles.centralizado} role="alert">
      <span className={styles.iconeErro}>
        <Icone nome="semConexao" tamanho={40} />
      </span>
      <p>{mensagem}</p>
      <button type="button" className="botao botao--secundario" onClick={aoTentarNovamente}>
        Tentar novamente
      </button>
    </div>
  );
}
