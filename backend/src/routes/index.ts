import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { categoriaRouter } from './categoria.routes.js';
import { healthRouter } from './health.routes.js';
import { movimentacaoRouter } from './movimentacao.routes.js';
import { resumoRouter } from './resumo.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/categorias', categoriaRouter);
apiRouter.use('/movimentacoes', movimentacaoRouter);
apiRouter.use('/resumo', resumoRouter);
