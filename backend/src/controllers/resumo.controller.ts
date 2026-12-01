import type { Request, Response } from 'express';
import { usuarioAutenticado } from '../middlewares/authenticate.js';
import * as resumoService from '../services/resumo.service.js';

export async function obter(req: Request, res: Response): Promise<void> {
  const resumo = await resumoService.obterResumo(usuarioAutenticado(req));
  res.status(200).json(resumo);
}
