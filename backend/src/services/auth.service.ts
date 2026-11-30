import bcrypt from 'bcryptjs';
import { AppError } from '../errors/app-error.js';
import { ehRegistroDuplicado } from '../errors/database-errors.js';
import type { Usuario } from '../models/usuario.js';
import * as usuarioRepository from '../repositories/usuario.repository.js';
import type { UsuarioComSenha } from '../repositories/usuario.repository.js';
import { gerarToken } from '../utils/token.js';
import type { DadosCadastro, DadosLogin } from '../validators/auth.validator.js';

const CUSTO_HASH = 10;

// Usado quando o e-mail não existe, para que a resposta demore o mesmo tempo
// de uma senha incorreta e não revele quais e-mails estão cadastrados.
const HASH_DE_COMPARACAO = bcrypt.hashSync('usuario-inexistente', CUSTO_HASH);

export interface Sessao {
  token: string;
  usuario: Usuario;
}

function semSenha({ senhaHash: _senhaHash, ...usuario }: UsuarioComSenha): Usuario {
  return usuario;
}

function emailJaCadastrado(): AppError {
  return AppError.conflito('Este e-mail já está cadastrado.', 'EMAIL_JA_CADASTRADO');
}

export async function cadastrarUsuario(dados: DadosCadastro): Promise<Usuario> {
  if (await usuarioRepository.buscarPorEmail(dados.email)) {
    throw emailJaCadastrado();
  }

  const senhaHash = await bcrypt.hash(dados.senha, CUSTO_HASH);

  try {
    const id = await usuarioRepository.criar({ nome: dados.nome, email: dados.email, senhaHash });
    const usuario = await usuarioRepository.buscarPorId(id);
    if (!usuario) {
      throw new Error('Usuário recém-criado não foi encontrado.');
    }
    return semSenha(usuario);
  } catch (error) {
    // Dois cadastros simultâneos com o mesmo e-mail: o índice único do banco decide.
    if (ehRegistroDuplicado(error)) {
      throw emailJaCadastrado();
    }
    throw error;
  }
}

export async function autenticarUsuario(dados: DadosLogin): Promise<Sessao> {
  const usuario = await usuarioRepository.buscarPorEmail(dados.email);
  const senhaConfere = await bcrypt.compare(dados.senha, usuario?.senhaHash ?? HASH_DE_COMPARACAO);

  if (!usuario || !senhaConfere) {
    throw AppError.naoAutenticado('E-mail ou senha inválidos.', 'CREDENCIAIS_INVALIDAS');
  }

  return { token: gerarToken(usuario.id), usuario: semSenha(usuario) };
}
