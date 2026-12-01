import { defineConfig } from 'vitest/config';

// Testes de integração do front-end com a API real (back-end em execução).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/tests/integracao/**/*.test.ts'],
    testTimeout: 20_000,
  },
});
