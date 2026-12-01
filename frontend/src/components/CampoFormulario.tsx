import { cloneElement, useId, type ReactElement } from 'react';

interface PropsControle {
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

interface CampoFormularioProps {
  rotulo: string;
  erro?: string | null;
  ajuda?: string;
  /** Um único controle (input, select ou textarea) com a classe `campo__controle`. */
  children: ReactElement<PropsControle>;
}

/** Rótulo, controle, texto de ajuda e mensagem de erro ligados para acessibilidade. */
export function CampoFormulario({ rotulo, erro, ajuda, children }: CampoFormularioProps) {
  const id = useId();
  const idAjuda = `${id}-ajuda`;
  const idErro = `${id}-erro`;
  const descricoes = [ajuda ? idAjuda : null, erro ? idErro : null].filter(Boolean).join(' ');

  return (
    <div className="campo">
      <label className="campo__rotulo" htmlFor={id}>
        {rotulo}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': erro ? true : undefined,
        'aria-describedby': descricoes || undefined,
      })}
      {ajuda && (
        <span id={idAjuda} className="campo__ajuda">
          {ajuda}
        </span>
      )}
      {erro && (
        <span id={idErro} className="campo__erro">
          {erro}
        </span>
      )}
    </div>
  );
}
