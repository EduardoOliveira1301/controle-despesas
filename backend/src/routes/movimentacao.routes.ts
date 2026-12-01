import { Router } from 'express';
import * as movimentacaoController from '../controllers/movimentacao.controller.js';
import { autenticar } from '../middlewares/authenticate.js';

export const movimentacaoRouter = Router();

movimentacaoRouter.use(autenticar);

movimentacaoRouter.get('/', movimentacaoController.listar);
movimentacaoRouter.post('/', movimentacaoController.criar);
movimentacaoRouter.put('/:id', movimentacaoController.atualizar);
movimentacaoRouter.delete('/:id', movimentacaoController.excluir);
