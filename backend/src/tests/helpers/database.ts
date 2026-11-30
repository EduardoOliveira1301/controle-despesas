import bcrypt from 'bcryptjs';
import type { ResultSetHeader } from 'mysql2';
import { pool } from '../../config/database.js';
import type { TipoMovimentacao } from '../../models/tipo-movimentacao.js';
import { gerarToken } from '../../utils/token.js';

// Funções para montar cenários de teste diretamente no banco, sem depender
// dos endpoints de outros módulos.

export interface UsuarioDeTeste {
  id: number;
  nome: string;
  email: string;
  senha: string;
  token: string;
}

let sequencia = 0;

export async function limparBanco(): Promise<void> {
  await pool.query('DELETE FROM movimentacoes');
  await pool.query('DELETE FROM categorias');
  await pool.query('DELETE FROM usuarios');
}

export async function criarUsuarioDeTeste(email?: string): Promise<UsuarioDeTeste> {
  sequencia += 1;
  const nome = `Usuário ${sequencia}`;
  const emailFinal = email ?? `usuario${sequencia}@teste.com`;
  const senha = 'senha-segura';
  // Custo baixo apenas para acelerar os testes.
  const senhaHash = await bcrypt.hash(senha, 4);

  const [resultado] = await pool.execute<ResultSetHeader>(
    'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
    [nome, emailFinal, senhaHash],
  );

  return {
    id: resultado.insertId,
    nome,
    email: emailFinal,
    senha,
    token: gerarToken(resultado.insertId),
  };
}

export async function criarCategoriaDeTeste(
  usuarioId: number,
  tipo: TipoMovimentacao,
  nome = tipo === 'receita' ? 'Salário' : 'Moradia',
): Promise<number> {
  const [resultado] = await pool.execute<ResultSetHeader>(
    'INSERT INTO categorias (nome, tipo, usuario_id) VALUES (?, ?, ?)',
    [nome, tipo, usuarioId],
  );
  return resultado.insertId;
}

export interface MovimentacaoDeTeste {
  descricao?: string;
  valor: string;
  tipo: TipoMovimentacao;
  data?: string;
  categoriaId: number;
}

export async function criarMovimentacaoDeTeste(
  usuarioId: number,
  movimentacao: MovimentacaoDeTeste,
): Promise<number> {
  const [resultado] = await pool.execute<ResultSetHeader>(
    `INSERT INTO movimentacoes (descricao, valor, tipo, data, categoria_id, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      movimentacao.descricao ?? 'Movimentação de teste',
      movimentacao.valor,
      movimentacao.tipo,
      movimentacao.data ?? '2026-10-09',
      movimentacao.categoriaId,
      usuarioId,
    ],
  );
  return resultado.insertId;
}
