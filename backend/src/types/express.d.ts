declare global {
  namespace Express {
    interface Request {
      /** Preenchido pelo middleware `autenticar`. */
      usuarioId?: number;
    }
  }
}

export {};
