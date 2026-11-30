import { Router } from 'express';
import * as categoriaController from '../controllers/categoria.controller.js';
import { autenticar } from '../middlewares/authenticate.js';

export const categoriaRouter = Router();

categoriaRouter.use(autenticar);

categoriaRouter.get('/', categoriaController.listar);
categoriaRouter.post('/', categoriaController.criar);
categoriaRouter.delete('/:id', categoriaController.excluir);
