import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string().min(1),
  DB_NAME_TEST: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET deve ter pelo menos 32 caracteres.'),
  JWT_EXPIRES_IN: z.string().min(1).default('8h'),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5000'),
});

const resultado = envSchema.safeParse(process.env);

if (!resultado.success) {
  // Mostra apenas os nomes das variáveis com problema, nunca os valores.
  const problemas = resultado.error.issues
    .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(`Configuração de ambiente inválida. Revise o arquivo .env:\n${problemas}`);
}

const variaveis = resultado.data;

export const env = {
  ...variaveis,
  databaseName: variaveis.NODE_ENV === 'test' ? variaveis.DB_NAME_TEST : variaveis.DB_NAME,
  corsOrigins: variaveis.CORS_ORIGIN.split(',').map((origem) => origem.trim()),
};
