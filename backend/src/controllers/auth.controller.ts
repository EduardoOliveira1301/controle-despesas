import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import { cadastroSchema, loginSchema } from '../validators/auth.validator.js';
import { validar } from '../validators/validate.js';

export async function cadastrar(req: Request, res: Response): Promise<void> {
  const dados = validar(cadastroSchema, req.body);
  const usuario = await authService.cadastrarUsuario(dados);
  res.status(201).json(usuario);
}

export async function entrar(req: Request, res: Response): Promise<void> {
  const dados = validar(loginSchema, req.body);
  const sessao = await authService.autenticarUsuario(dados);
  res.status(200).json(sessao);
}
