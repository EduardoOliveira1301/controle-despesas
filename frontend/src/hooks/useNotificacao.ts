import { useContext } from 'react';
import { NotificacaoContext, type ValorNotificacao } from '../contexts/NotificacaoContext';

export function useNotificacao(): ValorNotificacao {
  const contexto = useContext(NotificacaoContext);
  if (!contexto) {
    throw new Error('useNotificacao deve ser usado dentro de NotificacaoProvider.');
  }
  return contexto;
}
