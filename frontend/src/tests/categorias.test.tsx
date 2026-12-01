import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CategoriasPage } from '../pages/CategoriasPage';
import type { Categoria } from '../types/api';
import { ApiFalsa } from './apiFalsa';
import { renderizarPagina } from './renderizar';

const CATEGORIAS: Categoria[] = [
  { id: 1, nome: 'Salário', tipo: 'receita' },
  { id: 2, nome: 'Moradia', tipo: 'despesa' },
];

function criarApi() {
  const api = new ApiFalsa();
  api.responder('GET', '/categorias', CATEGORIAS);
  return api;
}

describe('categorias (US03)', () => {
  it('lista as categorias separadas por tipo', async () => {
    criarApi();
    renderizarPagina(<CategoriasPage />);

    const receitas = await screen.findByRole('heading', { name: 'Categorias de receita' });
    const despesas = screen.getByRole('heading', { name: 'Categorias de despesa' });

    expect(within(receitas.parentElement as HTMLElement).getByText('Salário')).toBeInTheDocument();
    expect(within(despesas.parentElement as HTMLElement).getByText('Moradia')).toBeInTheDocument();
  });

  it('cria categoria com o tipo selecionado e atualiza a lista', async () => {
    const api = criarApi();
    api.responder('POST', '/categorias', { id: 3, nome: 'Freelance', tipo: 'receita' }, 201);
    const { usuario } = renderizarPagina(<CategoriasPage />);

    await usuario.type(screen.getByLabelText('Nome da categoria'), 'Freelance');
    await usuario.click(screen.getByLabelText('Receita'));
    await usuario.click(screen.getByRole('button', { name: /Adicionar categoria/ }));

    expect(await screen.findByText('Categoria "Freelance" criada.')).toBeInTheDocument();
    expect(api.feitas('POST', '/categorias')[0].corpo).toEqual({
      nome: 'Freelance',
      tipo: 'receita',
    });
    expect(api.feitas('GET', '/categorias')).toHaveLength(2);
    expect(screen.getByLabelText('Nome da categoria')).toHaveValue('');
  });

  it('exibe categoria duplicada', async () => {
    const api = criarApi();
    api.responderErro(
      'POST',
      '/categorias',
      409,
      'CATEGORIA_DUPLICADA',
      'Já existe uma categoria de despesa com este nome.',
    );
    const { usuario } = renderizarPagina(<CategoriasPage />);

    await usuario.type(screen.getByLabelText('Nome da categoria'), 'Moradia');
    await usuario.click(screen.getByRole('button', { name: /Adicionar categoria/ }));

    expect(
      await screen.findByText('Já existe uma categoria de despesa com este nome.'),
    ).toBeInTheDocument();
  });

  it('não envia categoria sem nome', async () => {
    const api = criarApi();
    const { usuario } = renderizarPagina(<CategoriasPage />);

    await usuario.click(screen.getByRole('button', { name: /Adicionar categoria/ }));

    expect(screen.getByText('Informe o nome da categoria.')).toBeInTheDocument();
    expect(api.feitas('POST', '/categorias')).toHaveLength(0);
  });
});

describe('exclusão de categorias', () => {
  it('exclui após confirmação e atualiza a lista', async () => {
    const api = criarApi();
    api.responder('DELETE', '/categorias/2', null, 204);
    const { usuario } = renderizarPagina(<CategoriasPage />);

    await usuario.click(await screen.findByRole('button', { name: 'Excluir categoria Moradia' }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Excluir categoria' });
    await usuario.click(within(dialogo).getByRole('button', { name: 'Excluir' }));

    expect(await screen.findByText('Categoria "Moradia" excluída.')).toBeInTheDocument();
    expect(api.feitas('DELETE', '/categorias/2')).toHaveLength(1);
    expect(api.feitas('GET', '/categorias')).toHaveLength(2);
  });

  it('cancelar a exclusão não chama a API', async () => {
    const api = criarApi();
    const { usuario } = renderizarPagina(<CategoriasPage />);

    await usuario.click(await screen.findByRole('button', { name: 'Excluir categoria Moradia' }));
    await usuario.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.feitas('DELETE', '/categorias/2')).toHaveLength(0);
  });

  it('informa quando a categoria possui movimentações', async () => {
    const api = criarApi();
    api.responderErro(
      'DELETE',
      '/categorias/2',
      409,
      'CATEGORIA_EM_USO',
      'Esta categoria possui movimentações e não pode ser excluída.',
    );
    const { usuario } = renderizarPagina(<CategoriasPage />);

    await usuario.click(await screen.findByRole('button', { name: 'Excluir categoria Moradia' }));
    await usuario.click(screen.getByRole('button', { name: 'Excluir' }));

    expect(
      await screen.findByText('Esta categoria possui movimentações e não pode ser excluída.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Moradia')).toBeInTheDocument();
  });
});
