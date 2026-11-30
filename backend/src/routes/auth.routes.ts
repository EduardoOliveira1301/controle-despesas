import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';

export const authRouter = Router();

authRouter.post('/register', authController.cadastrar);
authRouter.post('/login', authController.entrar);
