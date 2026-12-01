import { Router } from 'express';
import * as resumoController from '../controllers/resumo.controller.js';
import { autenticar } from '../middlewares/authenticate.js';

export const resumoRouter = Router();

resumoRouter.use(autenticar);

resumoRouter.get('/', resumoController.obter);