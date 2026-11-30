import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error-handler.js';
import { rotaNaoEncontrada } from './middlewares/not-found.js';
import { apiRouter } from './routes/index.js';

export function criarApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(cors({ origin: env.corsOrigins }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api', apiRouter);

  app.use(rotaNaoEncontrada);
  app.use(errorHandler);

  return app;
}
