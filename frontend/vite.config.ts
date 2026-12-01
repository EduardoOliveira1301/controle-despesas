import react from '@vitejs/plugin-react';
import { configDefaults, defineConfig } from 'vitest/config';

// A porta 5000 é a origem autorizada no CORS da API (CORS_ORIGIN no back-end).
const PORTA = 5000;

export default defineConfig({
  plugins: [react()],
  server: { port: PORTA, strictPort: true },
  preview: { port: PORTA, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/tests/setup.ts'],
    include: ['src/tests/**/*.test.{ts,tsx}'],
    // Os testes de integração exigem a API em execução: npm run test:integracao
    exclude: [...configDefaults.exclude, 'src/tests/integracao/**'],
  },
});
