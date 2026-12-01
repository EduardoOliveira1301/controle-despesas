import { useCallback, useState } from 'react';
import { Alerta } from '../components/Alerta';
import { Carregando } from '../components/Carregando';
import { ErroCarregamento } from '../components/ErroCarregamento';
import { EstadoVazio } from '../components/EstadoVazio';
import { FiltroHistorico } from '../components/FiltroHistorico';
import { Layout } from '../components/Layout';
import { ListaMovimentacoes } from '../components/ListaMovimentacoes';
import { useDadosApi } from '../hooks/useDadosApi';
import { categoriaService } from '../services/categoriaService';
import { movimentacaoService } from '../services/movimentacaoService';
import type { FiltrosMovimentacao } from '../types/api';
import { periodoValido, possuiFiltros } from '../utils/validacoes';
import styles from './HistoricoPage.module.css';

/** Histórico de movimentações com filtros por período e categoria (US07 / US08). */
export function HistoricoPage() {
  const [filtros, setFiltros] = useState<FiltrosMovimentacao>({});
  const filtrosValidos = periodoValido(filtros);
  const algumFiltro = possuiFiltros(filtros);

  // Sem categorias o filtro fica vazio; a lista informa eventuais falhas de conexão.
  const { dados: categorias } = useDadosApi(categoriaService.listar);
  const listarFiltradas = useCallback(() => movimentacaoService.listar(filtros), [filtros]);
  const {
    dados: movimentacoes,
    carregando,
    erro,
    recarregar,
  } = useDadosApi(listarFiltradas, filtrosValidos);

  function conteudo() {
    if (!filtrosValidos) {
      return <Alerta mensagem="A data final deve ser igual ou posterior à data inicial." />;
    }
    if (carregando) return <Carregando />;
    if (erro || !movimentacoes) {
      return <ErroCarregamento mensagem={erro ?? ''} aoTentarNovamente={recarregar} />;
    }
    if (movimentacoes.length === 0) {
      return algumFiltro ? (
        <EstadoVazio
          mensagem="Nenhuma movimentação encontrada para os filtros selecionados."
          acao={
            <button
              type="button"
              className="botao botao--secundario"
              onClick={() => setFiltros({})}
            >
              Limpar filtros
            </button>
          }
        />
      ) : (
        <EstadoVazio mensagem="Nenhuma movimentação registrada." />
      );
    }
    return <ListaMovimentacoes movimentacoes={movimentacoes} />;
  }

  return (
    <Layout titulo="Histórico">
      <div className={styles.pagina}>
        <FiltroHistorico filtros={filtros} categorias={categorias ?? []} aoAlterar={setFiltros} />
        {conteudo()}
      </div>
    </Layout>
  );
}
