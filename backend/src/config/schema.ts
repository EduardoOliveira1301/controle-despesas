import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from './env.js';

const caminhoSchema = fileURLToPath(new URL('../../../database/schema.sql', import.meta.url));

/** Cria as tabelas (se ainda não existirem) no banco informado. */
export async function aplicarSchema(nomeBanco: string): Promise<void> {
  const sql = await readFile(caminhoSchema, 'utf8');
  const conexao = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: nomeBanco,
    multipleStatements: true,
  });

  try {
    await conexao.query(sql);
  } finally {
    await conexao.end();
  }
}
