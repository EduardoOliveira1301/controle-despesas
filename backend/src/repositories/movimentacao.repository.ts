import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import type { FiltrosMovimentacao, Movimentacao } from '../models/movimentacao.js';
import type { TipoMovimentacao } from '../models/tipo-movimentacao.js';
import { timestampParaIso } from '../utils/date.js';
import { centavosParaReais, paraCentavos, paraDecimalSql } from '../utils/money.js';

interface MovimentacaoRow extends RowDataPacket {
  id: number;
  descricao: string;
  valor: string;
  tipo: TipoMovimentacao;
  data: string;
  categoria_id: number;
  categoria_nome: string;
  criado_em: string;
  atualizado_em: string;
}

export interface DadosGravacaoMovimentacao {
  descricao: string;
  valor: number;
  tipo: TipoMovimentacao;
  categoriaId: number;
  data: string;
}

const SELECT_MOVIMENTACAO = `
  SELECT m.id, m.descricao, m.valor, m.tipo, m.data, m.categoria_id,
         c.nome AS categoria_nome, m.criado_em, m.atualizado_em
  FROM movimentacoes m
  INNER JOIN categorias c ON c.id = m.categoria_id`;

function paraMovimentacao(row: MovimentacaoRow): Movimentacao {
  return {
    id: row.id,
    descricao: row.descricao,
    valor: centavosParaReais(paraCentavos(row.valor)),
    tipo: row.tipo,
    data: row.data,
    categoriaId: row.categoria_id,
    categoriaNome: row.categoria_nome,
    criadoEm: timestampParaIso(row.criado_em),
    atualizadoEm: timestampParaIso(row.atualizado_em),
  };
}

export async function listar(
  usuarioId: number,
  filtros: FiltrosMovimentacao,
): Promise<Movimentacao[]> {
  const condicoes = ['m.usuario_id = ?'];
  const parametros: (string | number)[] = [usuarioId];

  if (filtros.dataInicio) {
    condicoes.push('m.data >= ?');
    parametros.push(filtros.dataInicio);
  }
  if (filtros.dataFim) {
    condicoes.push('m.data <= ?');
    parametros.push(filtros.dataFim);
  }
  if (filtros.categoriaId) {
    condicoes.push('m.categoria_id = ?');
    parametros.push(filtros.categoriaId);
  }

  const [rows] = await pool.execute<MovimentacaoRow[]>(
    `${SELECT_MOVIMENTACAO} WHERE ${condicoes.join(' AND ')} ORDER BY m.data DESC, m.id DESC`,
    parametros,
  );
  return rows.map(paraMovimentacao);
}

export async function buscarDoUsuario(id: number, usuarioId: number): Promise<Movimentacao | null> {
  const [rows] = await pool.execute<MovimentacaoRow[]>(
    `${SELECT_MOVIMENTACAO} WHERE m.id = ? AND m.usuario_id = ?`,
    [id, usuarioId],
  );
  return rows[0] ? paraMovimentacao(rows[0]) : null;
}

export async function criar(usuarioId: number, dados: DadosGravacaoMovimentacao): Promise<number> {
  const [resultado] = await pool.execute<ResultSetHeader>(
    `INSERT INTO movimentacoes (descricao, valor, tipo, data, categoria_id, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      dados.descricao,
      paraDecimalSql(dados.valor),
      dados.tipo,
      dados.data,
      dados.categoriaId,
      usuarioId,
    ],
  );
  return resultado.insertId;
}

export async function atualizar(
  id: number,
  usuarioId: number,
  dados: DadosGravacaoMovimentacao,
): Promise<void> {
  await pool.execute(
    `UPDATE movimentacoes
     SET descricao = ?, valor = ?, tipo = ?, data = ?, categoria_id = ?
     WHERE id = ? AND usuario_id = ?`,
    [
      dados.descricao,
      paraDecimalSql(dados.valor),
      dados.tipo,
      dados.data,
      dados.categoriaId,
      id,
      usuarioId,
    ],
  );
}

export async function excluir(id: number, usuarioId: number): Promise<boolean> {
  const [resultado] = await pool.execute<ResultSetHeader>(
    'DELETE FROM movimentacoes WHERE id = ? AND usuario_id = ?',
    [id, usuarioId],
  );
  return resultado.affectedRows > 0;
}
