import { AppError } from '../errors/app-error.js';
import type { FiltrosMovimentacao, Movimentacao } from '../models/movimentacao.js';
import * as categoriaRepository from '../repositories/categoria.repository.js';
import * as movimentacaoRepository from '../repositories/movimentacao.repository.js';
import type { DadosMovimentacao } from '../validators/movimentacao.validator.js';

function movimentacaoNaoEncontrada(): AppError {
  // Registros de outros usuários recebem a mesma resposta de registros inexistentes,
  // para não revelar que existem.
  return AppError.naoEncontrado('Movimentação não encontrada.', 'MOVIMENTACAO_NAO_ENCONTRADA');
}

/** A categoria precisa pertencer ao usuário e ter o mesmo tipo da movimentação. */
async function garantirCategoriaCompativel(
  usuarioId: number,
  dados: DadosMovimentacao,
): Promise<void> {
  const categoria = await categoriaRepository.buscarDoUsuario(dados.categoriaId, usuarioId);

  if (!categoria) {
    throw AppError.dadosInvalidos(
      [{ campo: 'categoriaId', mensagem: 'Categoria não encontrada.' }],
      'Categoria não encontrada.',
      'CATEGORIA_INVALIDA',
    );
  }

  if (categoria.tipo !== dados.tipo) {
    const mensagem = `A categoria selecionada não é compatível com ${dados.tipo}.`;
    throw AppError.dadosInvalidos(
      [{ campo: 'categoriaId', mensagem }],
      mensagem,
      'CATEGORIA_INCOMPATIVEL',
    );
  }
}

async function buscarOuFalhar(id: number, usuarioId: number): Promise<Movimentacao> {
  const movimentacao = await movimentacaoRepository.buscarDoUsuario(id, usuarioId);
  if (!movimentacao) {
    throw movimentacaoNaoEncontrada();
  }
  return movimentacao;
}

export function listarMovimentacoes(
  usuarioId: number,
  filtros: FiltrosMovimentacao,
): Promise<Movimentacao[]> {
  return movimentacaoRepository.listar(usuarioId, filtros);
}

export async function criarMovimentacao(
  usuarioId: number,
  dados: DadosMovimentacao,
): Promise<Movimentacao> {
  await garantirCategoriaCompativel(usuarioId, dados);
  const id = await movimentacaoRepository.criar(usuarioId, dados);
  return buscarOuFalhar(id, usuarioId);
}

export async function atualizarMovimentacao(
  id: number,
  usuarioId: number,
  dados: DadosMovimentacao,
): Promise<Movimentacao> {
  await buscarOuFalhar(id, usuarioId);
  await garantirCategoriaCompativel(usuarioId, dados);
  await movimentacaoRepository.atualizar(id, usuarioId, dados);
  return buscarOuFalhar(id, usuarioId);
}

export async function excluirMovimentacao(id: number, usuarioId: number): Promise<void> {
  const excluiu = await movimentacaoRepository.excluir(id, usuarioId);
  if (!excluiu) {
    throw movimentacaoNaoEncontrada();
  }
}
