import { useEffect, useId, useRef } from 'react';
import styles from './DialogoConfirmacao.module.css';

interface DialogoConfirmacaoProps {
  titulo: string;
  mensagem: string;
  rotuloConfirmar: string;
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

/** Pede confirmação antes de uma ação irreversível. Esc ou "Cancelar" fecham sem confirmar. */
export function DialogoConfirmacao({
  titulo,
  mensagem,
  rotuloConfirmar,
  aoConfirmar,
  aoCancelar,
}: DialogoConfirmacaoProps) {
  const idTitulo = useId();
  const botaoCancelar = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // O foco começa em "Cancelar", a opção que não altera dados.
    botaoCancelar.current?.focus();
    const fecharComEsc = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') aoCancelar();
    };
    document.addEventListener('keydown', fecharComEsc);
    return () => document.removeEventListener('keydown', fecharComEsc);
  }, [aoCancelar]);

  return (
    <div className={styles.fundo}>
      <div
        className={`cartao ${styles.dialogo}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
      >
        <h2 id={idTitulo}>{titulo}</h2>
        <p>{mensagem}</p>
        <div className={styles.acoes}>
          <button
            ref={botaoCancelar}
            type="button"
            className="botao botao--secundario"
            onClick={aoCancelar}
          >
            Cancelar
          </button>
          <button type="button" className="botao botao--despesa" onClick={aoConfirmar}>
            {rotuloConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
