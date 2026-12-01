import { useContext } from 'react';
import { AuthContext, type ValorAuth } from '../contexts/AuthContext';

export function useAuth(): ValorAuth {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return contexto;
}
