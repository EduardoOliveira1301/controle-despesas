import type { ReactNode } from 'react';
import { AuthProvider } from '../contexts/AuthContext';
import { NotificacaoProvider } from '../contexts/NotificacaoContext';

/** Mesmos provedores usados em App.tsx (exceto o roteador, que cada teste define). */
export function ProvedoresDeTeste({ children }: { children: ReactNode }) {
  return (
    <NotificacaoProvider>
      <AuthProvider>{children}</AuthProvider>
    </NotificacaoProvider>
  );
}
