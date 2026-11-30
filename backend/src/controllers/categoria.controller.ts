import type { Request, Response } from 'express';
import { usuarioAutenticado } from '../middlewares/authenticate.js';
import * as categoriaService from '../services/categoria.service.js';
import { categoriaSchema, idCategoriaSchema } from '../validators/categoria.validator.js';
import { validar } from '../validators/validate.js';

export async function listar(req: Request, res: Response): Promise<void> {
  const categorias = await categoriaService.listarCategorias(usuarioAutenticado(req));
  res.status(200).json(categorias);
}

export async function criar(req: Request, res: Response): Promise<void> {
  const dados = validar(categoriaSchema, req.body);
  const categoria = await categoriaService.criarCategoria(usuarioAutenticado(req), dados);
  res.status(201).json(categoria);
}

export async function excluir(req: Request, res: Response): Promise<void> {
  const { id } = validar(idCategoriaSchema, req.params);
  await categoriaService.excluirCategoria(id, usuarioAutenticado(req));
  res.status(204).send();
}
