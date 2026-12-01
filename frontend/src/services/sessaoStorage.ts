import type { Sessao } from '../types/api';

// A sessão fica no armazenamento local do navegador para que o usuário
// continue autenticado ao fechar e reabrir a página. O token expira conforme
// a configuração da API (JWT_EXPIRES_IN).

const CHAVE = 'controle-despesas:sessao';

function ehSessao(valor: unknown): valor is Sessao {
  if (typeof valor !== 'object' || valor === null) return false;
  const { token, usuario } = valor as Partial<Sessao>;
  return typeof token === 'string' && typeof usuario === 'object' && usuario !== null;
}

export function lerSessaoSalva(): Sessao | null {
  try {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) return null;
    const valor: unknown = JSON.parse(texto);
    return ehSessao(valor) ? valor : null;
  } catch {
    // Conteúdo corrompido ou armazenamento indisponível: trata como sem sessão.
    return null;
  }
}

export function salvarSessao(sessao: Sessao): void {
  localStorage.setItem(CHAVE, JSON.stringify(sessao));
}

export function limparSessaoSalva(): void {
  localStorage.removeItem(CHAVE);
}
