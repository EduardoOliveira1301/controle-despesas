import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.databaseName,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // Datas e horários chegam como texto, evitando conversões de fuso no driver.
  dateStrings: true,
});

// Mantém os horários (criado_em, atualizado_em) em UTC em todas as conexões.
pool.pool.on('connection', (conexao) => {
  conexao.query("SET time_zone = '+00:00'");
});

export async function fecharConexoes(): Promise<void> {
  await pool.end();
}
