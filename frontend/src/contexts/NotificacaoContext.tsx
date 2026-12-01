import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import styles from '../components/Feedback.module.css';

const DURACAO_MS = 4000;

export interface ValorNotificacao {
  /** Mostra uma mensagem de sucesso que permanece visível mesmo após trocar de página. */
  mostrarSucesso: (mensagem: string) => void;
}

export const NotificacaoContext = createContext<ValorNotificacao | null>(null);

export function NotificacaoProvider({ children }: { children: ReactNode }) {
  const [mensagem, setMensagem] = useState<string | null>(null);

  useEffect(() => {
    if (!mensagem) return undefined;
    const temporizador = setTimeout(() => setMensagem(null), DURACAO_MS);
    return () => clearTimeout(temporizador);
  }, [mensagem]);

  const mostrarSucesso = useCallback((texto: string) => setMensagem(texto), []);
  const valor = useMemo(() => ({ mostrarSucesso }), [mostrarSucesso]);

  return (
    <NotificacaoContext.Provider value={valor}>
      {children}
      <div aria-live="polite">
        {mensagem && <div className={styles.notificacao}>{mensagem}</div>}
      </div>
    </NotificacaoContext.Provider>
  );
}
