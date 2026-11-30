import { z } from 'zod';
import { idDeTexto, textoObrigatorio, tipoMovimentacao } from './common.js';

export const categoriaSchema = z.object({
  nome: textoObrigatorio('o nome da categoria', 60),
  tipo: tipoMovimentacao,
});

export const idCategoriaSchema = z.object({
  id: idDeTexto('o identificador da categoria'),
});

export type DadosCategoria = z.output<typeof categoriaSchema>;
