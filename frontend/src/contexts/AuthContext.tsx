import {
  createContext,
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router';
import { CAMINHOS } from '../routes/caminhos';
import { definirAoExpirarSessao, definirToken } from '../services/apiClient';
import { authService } from '../services/authService';
import { lerSessaoSalva, limparSessaoSalva, salvarSessao } from '../services/sessaoStorage';
import type { Sessao, Usuario } from '../types/api';

export interface ValorAuth {
  usuario: Usuario | null;
  autenticado: boolean;
  /** Autentica na API. Lança ApiError se as credenciais forem recusadas. */
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => void;
}

/** Estado opcional enviado à página de login (após cadastro ou sessão expirada). */
export interface EstadoLogin {
  mensagem?: string;
  /** Estilo da mensagem: confirmação (padrão) ou aviso. */
  tipoMensagem?: 'sucesso' | 'aviso';
  email?: string;
}

export const AuthContext = createContext<ValorAuth | null>(null);

function restaurarSessao(): Sessao | null {
  const sessao = lerSessaoSalva();
  // O token é definido já na inicialização para que as primeiras requisições
  // das páginas (feitas antes dos efeitos deste componente) sejam autenticadas.
  definirToken(sessao?.token ?? null);
  return sessao;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navegar = useNavigate();
  const [sessao, setSessao] = useState<Sessao | null>(restaurarSessao);

  const encerrarSessao = useCallback(
    (estado?: EstadoLogin) => {
      limparSessaoSalva();
      definirToken(null);
      // A navegação do roteador é uma transição: limpar a sessão na mesma transição
      // evita que a proteção de rotas redirecione antes e descarte a mensagem.
      startTransition(() => {
        setSessao(null);
        navegar(CAMINHOS.login, { replace: true, state: estado });
      });
    },
    [navegar],
  );

  const entrar = useCallback(async (email: string, senha: string) => {
    const novaSessao = await authService.entrar(email, senha);
    salvarSessao(novaSessao);
    definirToken(novaSessao.token);
    setSessao(novaSessao);
  }, []);

  const sair = useCallback(() => encerrarSessao(), [encerrarSessao]);

  // Token expirado ou inválido: encerra a sessão e volta ao login.
  useEffect(() => {
    definirAoExpirarSessao(() => {
      // Várias requisições podem falhar ao mesmo tempo; encerra apenas uma vez.
      if (!lerSessaoSalva()) return;
      encerrarSessao({ mensagem: 'Sua sessão expirou. Entre novamente.', tipoMensagem: 'aviso' });
    });
    return () => definirAoExpirarSessao(null);
  }, [encerrarSessao]);

  const valor = useMemo<ValorAuth>(
    () => ({ usuario: sessao?.usuario ?? null, autenticado: sessao !== null, entrar, sair }),
    [sessao, entrar, sair],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
