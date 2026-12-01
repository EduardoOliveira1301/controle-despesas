import { CadastroPage } from '../pages/CadastroPage';
import { LoginPage } from '../pages/LoginPage';
import { CAMINHOS } from './caminhos';
import type { DefinicaoRota } from './tipos';

/** Páginas de autenticação. */
export const rotasAutenticacao: DefinicaoRota[] = [
  { caminho: CAMINHOS.login, elemento: <LoginPage />, publica: true },
  { caminho: CAMINHOS.cadastro, elemento: <CadastroPage />, publica: true },
];
