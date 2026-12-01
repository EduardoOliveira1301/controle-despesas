import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import { paraCentavos } from '../utils/money.js';

interface TotaisRow extends RowDataPacket {
  receitas: string;
  despesas: string;
}

export interface TotaisEmCentavos {
  receitas: number;
  despesas: number;
}

export async function somarTotaisDoUsuario(usuarioId: number): Promise<TotaisEmCentavos> {
  const [rows] = await pool.execute<TotaisRow[]>(
    `SELECT
       COALESCE(SUM(CASE WHEN tipo = 'receita' THEN valor END), 0) AS receitas,
       COALESCE(SUM(CASE WHEN tipo = 'despesa' THEN valor END), 0) AS despesas
     FROM movimentacoes
     WHERE usuario_id = ?`,
    [usuarioId],
  );

  const totais = rows[0];
  return {
    receitas: paraCentavos(totais?.receitas ?? 0),
    despesas: paraCentavos(totais?.despesas ?? 0),
  };
}
