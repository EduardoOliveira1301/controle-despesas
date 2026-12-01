import type { ReactElement } from 'react';

export interface DefinicaoRota {
  caminho: string;
  elemento: ReactElement;
  /** Páginas acessíveis sem autenticação (login e cadastro). */
  publica?: boolean;
}
