import type { RowDataPacket } from 'mysql2';
import { beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../config/database.js';
import { obterUsuarioIdDoToken } from '../utils/token.js';
import { limparBanco } from './helpers/database.js';
import { api } from './helpers/http.js';

const usuarioValido = { nome: 'Maria Silva', email: 'maria@email.com', senha: 'senha-segura' };

function cadastrar(dados: object) {
  return api().post('/api/auth/register').send(dados);
}

function entrar(dados: object) {
  return api().post('/api/auth/login').send(dados);
}

describe('POST /api/auth/register (US01)', () => {
  beforeEach(limparBanco);

  it('cadastra o usuário e não devolve a senha', async () => {
    const resposta = await cadastrar(usuarioValido);

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({ nome: 'Maria Silva', email: 'maria@email.com' });
    expect(resposta.body.id).toEqual(expect.any(Number));
    expect(resposta.body).not.toHaveProperty('senha');
    expect(resposta.body).not.toHaveProperty('senhaHash');
  });

  it('armazena a senha com hash, nunca em texto puro', async () => {
    await cadastrar(usuarioValido);

    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT senha_hash FROM usuarios WHERE email = ?',
      [usuarioValido.email],
    );
    expect(rows[0]?.senha_hash).not.toBe(usuarioValido.senha);
    expect(rows[0]?.senha_hash).toMatch(/^\$2[aby]\$10\$/);
  });

  it('normaliza o e-mail (espaços e maiúsculas)', async () => {
    const resposta = await cadastrar({ ...usuarioValido, email: '  Maria@Email.COM ' });

    expect(resposta.status).toBe(201);
    expect(resposta.body.email).toBe('maria@email.com');
  });

  it('recusa e-mail já cadastrado com 409', async () => {
    await cadastrar(usuarioValido);
    const resposta = await cadastrar({ ...usuarioValido, email: 'MARIA@email.com' });

    expect(resposta.status).toBe(409);
    expect(resposta.body.erro.codigo).toBe('EMAIL_JA_CADASTRADO');
  });

  it('exige nome, e-mail e senha', async () => {
    const resposta = await cadastrar({});

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.codigo).toBe('DADOS_INVALIDOS');
    const campos = resposta.body.erro.detalhes.map((detalhe: { campo: string }) => detalhe.campo);
    expect(campos).toEqual(expect.arrayContaining(['nome', 'email', 'senha']));
  });

  it('recusa e-mail inválido e senha curta', async () => {
    const resposta = await cadastrar({ nome: 'Maria', email: 'maria', senha: '123' });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toEqual(
      expect.arrayContaining([
        { campo: 'email', mensagem: 'Informe um e-mail válido.' },
        { campo: 'senha', mensagem: 'A senha deve ter pelo menos 8 caracteres.' },
      ]),
    );
  });

  it('recusa nome composto apenas por espaços', async () => {
    const resposta = await cadastrar({ ...usuarioValido, nome: '   ' });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toContainEqual({
      campo: 'nome',
      mensagem: 'Informe o nome.',
    });
  });
});

describe('POST /api/auth/login (US02)', () => {
  beforeEach(async () => {
    await limparBanco();
    await cadastrar(usuarioValido);
  });

  it('CT01: autentica com credenciais válidas e devolve token', async () => {
    const resposta = await entrar({ email: usuarioValido.email, senha: usuarioValido.senha });

    expect(resposta.status).toBe(200);
    expect(resposta.body.token).toEqual(expect.any(String));
    expect(resposta.body.usuario).toMatchObject({ nome: 'Maria Silva', email: 'maria@email.com' });
    expect(resposta.body.usuario).not.toHaveProperty('senhaHash');
  });

  it('o token devolvido identifica o usuário autenticado', async () => {
    const login = await entrar({ email: usuarioValido.email, senha: usuarioValido.senha });

    expect(obterUsuarioIdDoToken(login.body.token)).toBe(login.body.usuario.id);
  });

  it('CT02: recusa senha incorreta com mensagem genérica', async () => {
    const resposta = await entrar({ email: usuarioValido.email, senha: 'senha-errada' });

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro).toEqual({
      codigo: 'CREDENCIAIS_INVALIDAS',
      mensagem: 'E-mail ou senha inválidos.',
    });
  });

  it('recusa e-mail não cadastrado com a mesma mensagem', async () => {
    const resposta = await entrar({ email: 'ninguem@email.com', senha: 'senha-segura' });

    expect(resposta.status).toBe(401);
    expect(resposta.body.erro.mensagem).toBe('E-mail ou senha inválidos.');
  });

  it('CT03: impede o login com campos vazios', async () => {
    const resposta = await entrar({ email: '', senha: '' });

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro.detalhes).toEqual(
      expect.arrayContaining([
        { campo: 'email', mensagem: 'Informe o e-mail.' },
        { campo: 'senha', mensagem: 'Informe a senha.' },
      ]),
    );
  });
});
