import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import type { Categoria } from '../models/categoria.js';
import type { TipoMovimentacao } from '../models/tipo-movimentacao.js';

interface CategoriaRow extends RowDataPacket {
  id: number;
  nome: string;
  tipo: TipoMovimentacao;
}

function paraCategoria(row: CategoriaRow): Categoria {
  return { id: row.id, nome: row.nome, tipo: row.tipo };
}

export async function listarPorUsuario(usuarioId: number): Promise<Categoria[]> {
  const [rows] = await pool.execute<CategoriaRow[]>(
    'SELECT id, nome, tipo FROM categorias WHERE usuario_id = ? ORDER BY tipo, nome',
    [usuarioId],
  );
  return rows.map(paraCategoria);
}

export async function buscarDoUsuario(id: number, usuarioId: number): Promise<Categoria | null> {
  const [rows] = await pool.execute<CategoriaRow[]>(
    'SELECT id, nome, tipo FROM categorias WHERE id = ? AND usuario_id = ?',
    [id, usuarioId],
  );
  return rows[0] ? paraCategoria(rows[0]) : null;
}

export async function criar(
  usuarioId: number,
  nome: string,
  tipo: TipoMovimentacao,
): Promise<number> {
  const [resultado] = await pool.execute<ResultSetHeader>(
    'INSERT INTO categorias (nome, tipo, usuario_id) VALUES (?, ?, ?)',
    [nome, tipo, usuarioId],
  );
  return resultado.insertId;
}

/** Indica se alguma movimentação usa a categoria. */
export async function possuiMovimentacoes(id: number): Promise<boolean> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT 1 FROM movimentacoes WHERE categoria_id = ? LIMIT 1',
    [id],
  );
  return rows.length > 0;
}

export async function excluir(id: number, usuarioId: number): Promise<void> {
  await pool.execute('DELETE FROM categorias WHERE id = ? AND usuario_id = ?', [id, usuarioId]);
}
