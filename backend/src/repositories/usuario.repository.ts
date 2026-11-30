import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import type { Usuario } from '../models/usuario.js';
import { timestampParaIso } from '../utils/date.js';

interface UsuarioRow extends RowDataPacket {
  id: number;
  nome: string;
  email: string;
  senha_hash: string;
  criado_em: string;
}

export interface UsuarioComSenha extends Usuario {
  senhaHash: string;
}

export interface NovoUsuario {
  nome: string;
  email: string;
  senhaHash: string;
}

function paraUsuarioComSenha(row: UsuarioRow): UsuarioComSenha {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    senhaHash: row.senha_hash,
    criadoEm: timestampParaIso(row.criado_em),
  };
}

export async function buscarPorEmail(email: string): Promise<UsuarioComSenha | null> {
  const [rows] = await pool.execute<UsuarioRow[]>(
    'SELECT id, nome, email, senha_hash, criado_em FROM usuarios WHERE email = ?',
    [email],
  );
  return rows[0] ? paraUsuarioComSenha(rows[0]) : null;
}

export async function buscarPorId(id: number): Promise<UsuarioComSenha | null> {
  const [rows] = await pool.execute<UsuarioRow[]>(
    'SELECT id, nome, email, senha_hash, criado_em FROM usuarios WHERE id = ?',
    [id],
  );
  return rows[0] ? paraUsuarioComSenha(rows[0]) : null;
}

export async function criar(usuario: NovoUsuario): Promise<number> {
  const [resultado] = await pool.execute<ResultSetHeader>(
    'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
    [usuario.nome, usuario.email, usuario.senhaHash],
  );
  return resultado.insertId;
}
