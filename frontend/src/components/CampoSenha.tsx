import { useState } from 'react';
import { CampoFormulario } from './CampoFormulario';

interface CampoSenhaProps {
  valor: string;
  aoAlterar: (valor: string) => void;
  erro?: string | null;
  ajuda?: string;
  autoComplete: 'current-password' | 'new-password';
}

/** Campo de senha com opção de mostrar ou ocultar o texto digitado. */
export function CampoSenha({ valor, aoAlterar, erro, ajuda, autoComplete }: CampoSenhaProps) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div>
      <CampoFormulario rotulo="Senha" erro={erro} ajuda={ajuda}>
        <input
          className="campo__controle"
          type={visivel ? 'text' : 'password'}
          value={valor}
          autoComplete={autoComplete}
          onChange={(evento) => aoAlterar(evento.target.value)}
        />
      </CampoFormulario>
      <button
        type="button"
        className="botao botao--texto"
        aria-pressed={visivel}
        onClick={() => setVisivel((atual) => !atual)}
      >
        {visivel ? 'Ocultar senha' : 'Mostrar senha'}
      </button>
    </div>
  );
}
