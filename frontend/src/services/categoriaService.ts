import type { Categoria, TipoMovimentacao } from '../types/api';
import { apiClient } from './apiClient';

export const categoriaService = {
  listar(): Promise<Categoria[]> {
    return apiClient.get<Categoria[]>('/categorias');
  },

  criar(nome: string, tipo: TipoMovimentacao): Promise<Categoria> {
    return apiClient.post<Categoria>('/categorias', { nome: nome.trim(), tipo });
  },

  excluir(id: number): Promise<void> {
    return apiClient.delete(`/categorias/${id}`);
  },
};
