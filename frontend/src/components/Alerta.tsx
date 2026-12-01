import styles from './Feedback.module.css';
import { Icone } from './Icone';

type TipoAlerta = 'erro' | 'sucesso' | 'aviso';

const ESTILO_POR_TIPO: Record<TipoAlerta, string> = {
  erro: styles.alertaErro,
  sucesso: styles.alertaSucesso,
  aviso: styles.alertaAviso,
};

interface AlertaProps {
  mensagem: string;
  tipo?: TipoAlerta;
  detalhes?: string[];
}

/** Mensagem em destaque dentro de uma página ou formulário. */
export function Alerta({ mensagem, tipo = 'erro', detalhes = [] }: AlertaProps) {
  return (
    <div
      className={`${styles.alerta} ${ESTILO_POR_TIPO[tipo]}`}
      role={tipo === 'erro' ? 'alert' : 'status'}
    >
      <Icone nome={tipo === 'sucesso' ? 'sucesso' : 'aviso'} />
      <div>
        <p>{mensagem}</p>
        {detalhes.length > 0 && (
          <ul>
            {detalhes.map((detalhe) => (
              <li key={detalhe}>{detalhe}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
