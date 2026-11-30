import { AppError } from '../errors/app-error.js';
import { ehRegistroDuplicado, ehRegistroEmUso } from '../errors/database-errors.js';
import type { Categoria } from '../models/categoria.js';
import * as categoriaRepository from '../repositories/categoria.repository.js';
import type { DadosCategoria } from '../validators/categoria.validator.js';

function categoriaEmUso(): AppError {
  return AppError.conflito(
    'Esta categoria possui movimentações e não pode ser excluída.',
    'CATEGORIA_EM_USO',
  );
}

export function listarCategorias(usuarioId: number): Promise<Categoria[]> {
  return categoriaRepository.listarPorUsuario(usuarioId);
}

export async function criarCategoria(usuarioId: number, dados: DadosCategoria): Promise<Categoria> {
  try {
    const id = await categoriaRepository.criar(usuarioId, dados.nome, dados.tipo);
    return { id, nome: dados.nome, tipo: dados.tipo };
  } catch (error) {
    if (ehRegistroDuplicado(error)) {
      throw AppError.conflito(
        `Já existe uma categoria de ${dados.tipo} com este nome.`,
        'CATEGORIA_DUPLICADA',
      );
    }
    throw error;
  }
}

/**
 * Exclui uma categoria do usuário. Categorias usadas por movimentações não podem
 * ser excluídas, para que o histórico não perca a classificação dos registros.
 */
export async function excluirCategoria(id: number, usuarioId: number): Promise<void> {
  const categoria = await categoriaRepository.buscarDoUsuario(id, usuarioId);
  if (!categoria) {
    // Categorias de outros usuários recebem a mesma resposta de categorias inexistentes.
    throw AppError.naoEncontrado('Categoria não encontrada.', 'CATEGORIA_NAO_ENCONTRADA');
  }

  if (await categoriaRepository.possuiMovimentacoes(id)) {
    throw categoriaEmUso();
  }

  try {
    await categoriaRepository.excluir(id, usuarioId);
  } catch (error) {
    // Uma movimentação criada entre a verificação e a exclusão: o banco recusa.
    if (ehRegistroEmUso(error)) {
      throw categoriaEmUso();
    }
    throw error;
  }
}
