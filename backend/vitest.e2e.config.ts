import { defineConfig } from 'vitest/config';
import baseConfig from './vitest.config.js';

// Testes de fluxo completo: exigem todos os módulos da API integrados.
// As opções de teste são substituídas (e não mescladas) para que o padrão
// *.e2e.test.ts deixe de ser excluído.
export default defineConfig({
  test: {
    ...baseConfig.test,
    include: ['src/tests/**/*.e2e.test.ts'],
    exclude: ['**/node_modules/**'],
  },
});
