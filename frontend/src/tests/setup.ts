import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { definirAoExpirarSessao, definirToken } from '../services/apiClient';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  definirToken(null);
  definirAoExpirarSessao(null);
});
