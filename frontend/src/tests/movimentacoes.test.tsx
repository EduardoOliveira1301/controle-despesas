import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EditarMovimentacaoPage } from '../pages/EditarMovimentacaoPage';
import { MovimentacaoFormPage } from '../pages/MovimentacaoFormPage';
import type { Categoria, Movimentacao } from '../types/api';
import { ApiFalsa } from './apiFalsa';
import { renderizarPagina } from './renderizar';

const CATEGORIAS: Categoria[] = [
  { id: 1, nome: 'Salário', tipo: 'receita' },
  { id: 2, nome: 'Moradia', tipo: 'despesa' },
  { id: 3, nome: 'Alimentação', tipo: 'despesa' },
];

const ORIGINAL: Movimentacao = {
  id: 10,
  descricao: 'Energia elétrica',
  valor: 150,
  tipo: 'despesa',
  data: '2026-10-09',
  categoriaId: 2,
  categoriaNome: 'Moradia',
  criadoEm: '2026-10-09T17:18:08Z',
  atualizadoEm: '2026-10-09T17:18:08Z',
};

function criarApi() {
  const api = new ApiFalsa();
  api.responder('GET', '/categorias', CATEGORIAS);
  return api;
}

describe('nova despesa (US05)', () => {
  it('oferece apenas categorias de despesa', async () => {
    criarApi();
    renderizarPagina(<MovimentacaoFormPage tipo="despesa" />);

    const seletor = await screen.findByLabelText('Categoria');
    const opcoes = within(seletor)
      .getAllByRole('option')
      .map((opcao) => opcao.textContent);

    expect(opcoes).toEqual(['Selecione...', 'Moradia', 'Alimentação']);
  });

  it('valida campos obrigatórios e valor sem chamar a API', async () => {
    const api = criarApi();
    const { usuario } = renderizarPagina(<MovimentacaoFormPage tipo="despesa" />);

    await usuario.type(await screen.findByLabelText('Valor (R$)'), '0');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByText('Informe a descrição.')).toBeInTheDocument();
    expect(screen.getByText('O valor deve ser maior que zero.')).toBeInTheDocument();
    expect(screen.getByText('Selecione a categoria.')).toBeInTheDocument();
    expect(api.feitas('POST', '/movimentacoes')).toHaveLength(0);
  });

  it('CT08: envia exatamente os dados esperados pela API e volta à tela anterior', async () => {
    const api = criarApi();
    api.responder('POST', '/movimentacoes', ORIGINAL, 201);
    const { usuario } = renderizarPagina(<MovimentacaoFormPage tipo="despesa" />);

    await usuario.type(await screen.findByLabelText('Descrição'), 'Energia elétrica');
    await usuario.type(screen.getByLabelText('Valor (R$)'), '1.234,56');
    await usuario.selectOptions(screen.getByLabelText('Categoria'), 'Moradia');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Rota: /inicio-do-teste')).toBeInTheDocument();
    expect(screen.getByText('Despesa registrada.')).toBeInTheDocument();
    expect(api.feitas('POST', '/movimentacoes')[0].corpo).toEqual({
      descricao: 'Energia elétrica',
      valor: 1234.56,
      tipo: 'despesa',
      categoriaId: 2,
      data: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    });
  });

  it('mostra o erro devolvido pela API e mantém o formulário aberto', async () => {
    const api = criarApi();
    api.responderErro(
      'POST',
      '/movimentacoes',
      400,
      'CATEGORIA_INVALIDA',
      'Categoria não encontrada.',
    );
    const { usuario } = renderizarPagina(<MovimentacaoFormPage tipo="despesa" />);

    await usuario.type(await screen.findByLabelText('Descrição'), 'Aluguel');
    await usuario.type(screen.getByLabelText('Valor (R$)'), '1800');
    await usuario.selectOptions(screen.getByLabelText('Categoria'), 'Moradia');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Categoria não encontrada.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled();
  });

  it('orienta a cadastrar uma categoria quando não há nenhuma do tipo', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/categorias', [CATEGORIAS[0]]);
    const { usuario } = renderizarPagina(<MovimentacaoFormPage tipo="despesa" />);

    expect(
      await screen.findByText('Cadastre uma categoria de despesa antes de registrar.'),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole('link', { name: /Cadastrar categoria/ }));
    expect(screen.getByText('Rota: /categorias')).toBeInTheDocument();
  });

  it('permite tentar novamente quando as categorias não carregam', async () => {
    const api = new ApiFalsa();
    api.falharConexao('GET', '/categorias');
    const { usuario } = renderizarPagina(<MovimentacaoFormPage tipo="receita" />);

    expect(await screen.findByText(/Não foi possível conectar ao servidor/)).toBeInTheDocument();
    api.responder('GET', '/categorias', CATEGORIAS);
    await usuario.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByLabelText('Descrição')).toBeInTheDocument();
  });
});

describe('edição e exclusão (US09 / US10)', () => {
  function abrirEdicao() {
    return renderizarPagina(<EditarMovimentacaoPage />, {
      caminho: '/movimentacoes/editar',
      estado: { movimentacao: ORIGINAL },
    });
  }

  it('CT16: carrega os dados atuais e envia a alteração com PUT', async () => {
    const api = criarApi();
    api.responder('PUT', '/movimentacoes/10', { ...ORIGINAL, valor: 175.9 });
    const { usuario } = abrirEdicao();

    expect(await screen.findByRole('heading', { name: 'Editar despesa' })).toBeInTheDocument();
    expect(await screen.findByLabelText('Descrição')).toHaveValue('Energia elétrica');
    const campoValor = screen.getByLabelText('Valor (R$)');
    expect(campoValor).toHaveValue('150,00');

    await usuario.clear(campoValor);
    await usuario.type(campoValor, '175,90');
    await usuario.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Movimentação atualizada.')).toBeInTheDocument();
    expect(api.feitas('PUT', '/movimentacoes/10')[0].corpo).toMatchObject({
      valor: 175.9,
      categoriaId: 2,
      data: '2026-10-09',
    });
  });

  it('CT19: cancelar a exclusão mantém o registro', async () => {
    const api = criarApi();
    const { usuario } = abrirEdicao();

    await usuario.click(await screen.findByRole('button', { name: /Excluir movimentação/ }));
    const dialogo = screen.getByRole('alertdialog', { name: 'Excluir movimentação' });
    await usuario.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.feitas('DELETE', '/movimentacoes/10')).toHaveLength(0);
  });

  it('CT18: confirmar a exclusão chama a API e volta à tela anterior', async () => {
    const api = criarApi();
    api.responder('DELETE', '/movimentacoes/10', null, 204);
    const { usuario } = abrirEdicao();

    await usuario.click(await screen.findByRole('button', { name: /Excluir movimentação/ }));
    await usuario.click(screen.getByRole('button', { name: 'Excluir' }));

    expect(await screen.findByText('Rota: /inicio-do-teste')).toBeInTheDocument();
    expect(screen.getByText('Movimentação excluída.')).toBeInTheDocument();
    expect(api.feitas('DELETE', '/movimentacoes/10')).toHaveLength(1);
  });

  it('orienta a voltar ao histórico quando nenhuma movimentação foi selecionada', () => {
    criarApi();
    renderizarPagina(<EditarMovimentacaoPage />, { caminho: '/movimentacoes/editar' });

    expect(
      screen.getByText('Nenhuma movimentação selecionada. Escolha uma no histórico.'),
    ).toBeInTheDocument();
  });
});
