import type { Request, Response } from 'express';
import { usuarioAutenticado } from '../middlewares/authenticate.js';
import * as movimentacaoService from '../services/movimentacao.service.js';
import {
  filtrosSchema,
  idParamSchema,
  movimentacaoSchema,
} from '../validators/movimentacao.validator.js';
import { validar } from '../validators/validate.js';

export async function listar(req: Request, res: Response): Promise<void> {
  const filtros = validar(filtrosSchema, req.query);
  const movimentacoes = await movimentacaoService.listarMovimentacoes(
    usuarioAutenticado(req),
    filtros,
  );
  res.status(200).json(movimentacoes);
}

export async function criar(req: Request, res: Response): Promise<void> {
  const dados = validar(movimentacaoSchema, req.body);
  const movimentacao = await movimentacaoService.criarMovimentacao(usuarioAutenticado(req), dados);
  res.status(201).json(movimentacao);
}

export async function atualizar(req: Request, res: Response): Promise<void> {
  const { id } = validar(idParamSchema, req.params);
  const dados = validar(movimentacaoSchema, req.body);
  const movimentacao = await movimentacaoService.atualizarMovimentacao(
    id,
    usuarioAutenticado(req),
    dados,
  );
  res.status(200).json(movimentacao);
}

export async function excluir(req: Request, res: Response): Promise<void> {
  const { id } = validar(idParamSchema, req.params);
  await movimentacaoService.excluirMovimentacao(id, usuarioAutenticado(req));
  res.status(204).send();
}
