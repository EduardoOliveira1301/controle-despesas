import type { Sessao, Usuario } from '../types/api';
import { apiClient } from './apiClient';

export interface DadosCadastro {
  nome: string;
  email: string;
  senha: string;
}

export const authService = {
  cadastrar({ nome, email, senha }: DadosCadastro): Promise<Usuario> {
    return apiClient.post<Usuario>('/auth/register', {
      nome: nome.trim(),
      email: email.trim(),
      senha,
    });
  },

  entrar(email: string, senha: string): Promise<Sessao> {
    return apiClient.post<Sessao>('/auth/login', { email: email.trim(), senha });
  },
};
