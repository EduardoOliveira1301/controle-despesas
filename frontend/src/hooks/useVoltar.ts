import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { CAMINHOS } from '../routes/caminhos';

/**
 * Volta para a página anterior. Se a página foi aberta diretamente pelo
 * endereço (sem histórico no app), vai para a página inicial.
 */
export function useVoltar(): () => void {
  const navegar = useNavigate();
  const { key } = useLocation();

  return useCallback(() => {
    if (key === 'default') {
      navegar(CAMINHOS.inicio, { replace: true });
    } else {
      navegar(-1);
    }
  }, [key, navegar]);
}
