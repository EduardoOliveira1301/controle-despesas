import type { ResumoFinanceiro } from '../types/api';
import { apiClient } from './apiClient';

export const resumoService = {
  obter(): Promise<ResumoFinanceiro> {
    return apiClient.get<ResumoFinanceiro>('/resumo');
  },
};
