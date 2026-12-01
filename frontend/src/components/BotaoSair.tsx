import { useAuth } from '../hooks/useAuth';
import { Icone } from './Icone';
import styles from './Layout.module.css';

/** Encerra a sessão e volta para o login. */
export function BotaoSair() {
  const { usuario, sair } = useAuth();
  const descricao = usuario ? `Sair (${usuario.nome})` : 'Sair';

  return (
    <button
      type="button"
      className={styles.botaoIcone}
      aria-label={descricao}
      title={descricao}
      onClick={sair}
    >
      <Icone nome="sair" />
    </button>
  );
}
