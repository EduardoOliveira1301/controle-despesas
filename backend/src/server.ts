import { criarApp } from './app.js';
import { env } from './config/env.js';
import { fecharConexoes, pool } from './config/database.js';

async function iniciar(): Promise<void> {
  // Falha cedo, com mensagem clara, se o banco não estiver acessível.
  await pool.query('SELECT 1');

  const servidor = criarApp().listen(env.PORT, () => {
    console.log(`API disponível em http://localhost:${env.PORT}/api`);
  });

  const encerrar = (): void => {
    servidor.close(() => {
      void fecharConexoes().finally(() => process.exit(0));
    });
  };

  process.on('SIGINT', encerrar);
  process.on('SIGTERM', encerrar);
}

iniciar().catch((error: unknown) => {
  const mensagem = error instanceof Error ? error.message : String(error);
  console.error(`Não foi possível iniciar a API: ${mensagem}`);
  process.exit(1);
});
