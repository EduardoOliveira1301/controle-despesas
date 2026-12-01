import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DashboardPage } from '../pages/DashboardPage';
import { HistoricoPage } from '../pages/HistoricoPage';
import type { Categoria, Movimentacao, TipoMovimentacao } from '../types/api';
import { ApiFalsa, respostaJson } from './apiFalsa';
import { renderizarPagina } from './renderizar';

const CATEGORIAS: Categoria[] = [
  { id: 1, nome: 'Salário', tipo: 'receita' },
  { id: 2, nome: 'Moradia', tipo: 'despesa' },
];

function movimentacao(
  id: number,
  descricao: string,
  tipo: TipoMovimentacao,
  valor: number,
  categoria = tipo === 'receita' ? CATEGORIAS[0] : CATEGORIAS[1],
): Movimentacao {
  return {
    id,
    descricao,
    valor,
    tipo,
    data: '2026-10-09',
    categoriaId: categoria.id,
    categoriaNome: categoria.nome,
    criadoEm: '2026-10-09T17:18:08Z',
    atualizadoEm: '2026-10-09T17:18:08Z',
  };
}

/** Encontra textos de valores monetários ignorando o espaço não separável do formato pt-BR. */
function textoMonetario(esperado: string) {
  return (_: string, elemento: Element | null) =>
    elemento?.textContent?.replace(/ /g, ' ') === esperado &&
    !Array.from(elemento.children).some(
      (filho) => filho.textContent?.replace(/ /g, ' ') === esperado,
    );
}

describe('página inicial (US06)', () => {
  it('CT13: exibe receitas, despesas e saldo calculados pela API', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/resumo', { receitas: 5000, despesas: 1800, saldo: 3200 });
    api.responder('GET', '/movimentacoes', [movimentacao(1, 'Aluguel', 'despesa', 1800)]);

    renderizarPagina(<DashboardPage />);

    expect(await screen.findByText(textoMonetario('R$ 5.000,00'))).toBeInTheDocument();
    expect(screen.getByText(textoMonetario('R$ 3.200,00'))).toBeInTheDocument();
    expect(screen.getByText('Aluguel')).toBeInTheDocument();
  });

  it('CT15: indica saldo negativo', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/resumo', { receitas: 1000, despesas: 1500, saldo: -500 });
    api.responder('GET', '/movimentacoes', []);

    renderizarPagina(<DashboardPage />);

    expect(await screen.findByText('Saldo (negativo)')).toBeInTheDocument();
    expect(screen.getByText(textoMonetario('-R$ 500,00'))).toBeInTheDocument();
    expect(screen.getByText('Nenhuma movimentação registrada ainda.')).toBeInTheDocument();
  });

  it('mostra no máximo as cinco movimentações mais recentes', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/resumo', { receitas: 0, despesas: 0, saldo: 0 });
    api.responder(
      'GET',
      '/movimentacoes',
      Array.from({ length: 7 }, (_, indice) =>
        movimentacao(indice + 1, `Movimentação ${indice + 1}`, 'despesa', indice + 1),
      ),
    );

    renderizarPagina(<DashboardPage />);

    expect(await screen.findByText('Movimentação 5')).toBeInTheDocument();
    expect(screen.queryByText('Movimentação 6')).not.toBeInTheDocument();
  });

  it('permite tentar novamente após falha de conexão', async () => {
    const api = new ApiFalsa();
    api.falharConexao('GET', '/resumo');
    api.responder('GET', '/movimentacoes', []);
    const { usuario } = renderizarPagina(<DashboardPage />);

    expect(await screen.findByText(/Não foi possível conectar ao servidor/)).toBeInTheDocument();
    api.responder('GET', '/resumo', { receitas: 10, despesas: 0, saldo: 10 });
    await usuario.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findAllByText(textoMonetario('R$ 10,00'))).toHaveLength(2);
  });

  it('oferece atalhos para nova receita e nova despesa', async () => {
    const api = new ApiFalsa();
    api.responder('GET', '/resumo', { receitas: 0, despesas: 0, saldo: 0 });
    api.responder('GET', '/movimentacoes', []);
    const { usuario } = renderizarPagina(<DashboardPage />);

    await usuario.click(await screen.findByRole('link', { name: /Nova despesa/ }));

    expect(screen.getByText('Rota: /despesas/nova')).toBeInTheDocument();
  });
});

describe('histórico (US07 / US08)', () => {
  function criarApi() {
    const api = new ApiFalsa();
    api.responder('GET', '/categorias', CATEGORIAS);
    return api;
  }

  it('CT20: lista descrição, tipo, categoria, valor e data', async () => {
    const api = criarApi();
    api.responder('GET', '/movimentacoes', [
      movimentacao(1, 'Salário', 'receita', 5000),
      movimentacao(2, 'Aluguel', 'despesa', 1800),
    ]);

    renderizarPagina(<HistoricoPage />);

    expect(await screen.findByText('Aluguel')).toBeInTheDocument();
    expect(screen.getByText('Despesa · Moradia · 09/10/2026')).toBeInTheDocument();
    expect(screen.getByText(textoMonetario('+ R$ 5.000,00'))).toBeInTheDocument();
    expect(screen.getByText(textoMonetario('− R$ 1.800,00'))).toBeInTheDocument();
  });

  it('CT21: filtra por categoria enviando o parâmetro à API', async () => {
    const api = criarApi();
    api.responderCom('GET', '/movimentacoes', ({ query }) =>
      respostaJson(
        query.categoriaId === '2'
          ? [movimentacao(2, 'Aluguel', 'despesa', 1800)]
          : [
              movimentacao(1, 'Salário', 'receita', 5000),
              movimentacao(2, 'Aluguel', 'despesa', 1800),
            ],
      ),
    );
    const { usuario } = renderizarPagina(<HistoricoPage />);
    await screen.findByText('Aluguel');

    await usuario.selectOptions(screen.getByLabelText('Categoria'), 'Moradia (Despesa)');

    expect(await screen.findByText('Aluguel')).toBeInTheDocument();
    expect(screen.queryByText('Receita · Salário · 09/10/2026')).not.toBeInTheDocument();
    expect(api.feitas('GET', '/movimentacoes').at(-1)?.query).toEqual({ categoriaId: '2' });
  });

  it('CT22: filtra por período enviando as datas à API', async () => {
    const api = criarApi();
    api.responder('GET', '/movimentacoes', []);
    renderizarPagina(<HistoricoPage />);
    await screen.findByText('Nenhuma movimentação registrada.');

    fireEvent.change(screen.getByLabelText('Data inicial'), { target: { value: '2026-10-01' } });
    fireEvent.change(screen.getByLabelText('Data final'), { target: { value: '2026-10-31' } });

    await screen.findByText('Nenhuma movimentação encontrada para os filtros selecionados.');
    expect(api.feitas('GET', '/movimentacoes').at(-1)?.query).toEqual({
      dataInicio: '2026-10-01',
      dataFim: '2026-10-31',
    });
  });

  it('não consulta a API com período invertido', async () => {
    const api = criarApi();
    api.responder('GET', '/movimentacoes', []);
    renderizarPagina(<HistoricoPage />);
    await screen.findByText('Nenhuma movimentação registrada.');
    const consultasAntes = api.feitas('GET', '/movimentacoes').length;

    fireEvent.change(screen.getByLabelText('Data inicial'), { target: { value: '2026-10-31' } });
    fireEvent.change(screen.getByLabelText('Data final'), { target: { value: '2026-10-01' } });

    expect(
      screen.getByText('A data final deve ser igual ou posterior à data inicial.'),
    ).toBeInTheDocument();
    // Apenas a consulta com a data inicial (período ainda válido) é feita.
    expect(api.feitas('GET', '/movimentacoes')).toHaveLength(consultasAntes + 1);
  });

  it('CT23: filtro sem resultado mostra estado vazio e permite limpar', async () => {
    const api = criarApi();
    api.responderCom('GET', '/movimentacoes', ({ query }) =>
      respostaJson(query.categoriaId ? [] : [movimentacao(2, 'Aluguel', 'despesa', 1800)]),
    );
    const { usuario } = renderizarPagina(<HistoricoPage />);
    await screen.findByText('Aluguel');

    await usuario.selectOptions(screen.getByLabelText('Categoria'), 'Salário (Receita)');
    expect(
      await screen.findByText('Nenhuma movimentação encontrada para os filtros selecionados.'),
    ).toBeInTheDocument();

    await usuario.click(screen.getAllByRole('button', { name: /Limpar filtros/ })[0]);
    expect(await screen.findByText('Aluguel')).toBeInTheDocument();
  });

  it('abre a edição ao selecionar uma movimentação', async () => {
    const api = criarApi();
    api.responder('GET', '/movimentacoes', [movimentacao(2, 'Aluguel', 'despesa', 1800)]);
    const { usuario } = renderizarPagina(<HistoricoPage />);

    await usuario.click(await screen.findByRole('link', { name: /Aluguel/ }));

    expect(screen.getByText('Rota: /movimentacoes/editar')).toBeInTheDocument();
  });
});
