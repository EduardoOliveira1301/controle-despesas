/** Endereço base da API. Pode ser alterado pela variável VITE_API_URL (arquivo .env). */
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

/** Tempo máximo de espera por uma resposta da API. */
export const TEMPO_LIMITE_REQUISICAO_MS = 15_000;
