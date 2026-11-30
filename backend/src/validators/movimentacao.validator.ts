import { z } from 'zod';
import {
  dataObrigatoria,
  idDeTexto,
  idObrigatorio,
  textoObrigatorio,
  tipoMovimentacao,
  valorMonetario,
} from './common.js';

export const movimentacaoSchema = z.object({
  descricao: textoObrigatorio('a descrição', 120),
  valor: valorMonetario,
  tipo: tipoMovimentacao,
  categoriaId: idObrigatorio('a categoria'),
  data: dataObrigatoria('a data'),
});

export const filtrosSchema = z
  .object({
    dataInicio: dataObrigatoria('a data inicial').optional(),
    dataFim: dataObrigatoria('a data final').optional(),
    categoriaId: idDeTexto('a categoria').optional(),
  })
  .refine(
    // Datas AAAA-MM-DD podem ser comparadas como texto.
    (filtros) => !filtros.dataInicio || !filtros.dataFim || filtros.dataInicio <= filtros.dataFim,
    { message: 'A data final deve ser igual ou posterior à data inicial.', path: ['dataFim'] },
  );

export const idParamSchema = z.object({
  id: idDeTexto('o identificador da movimentação'),
});

export type DadosMovimentacao = z.output<typeof movimentacaoSchema>;
