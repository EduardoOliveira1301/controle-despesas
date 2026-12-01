import { Link } from 'react-router';
import { Carregando } from '../components/Carregando';
import { ErroCarregamento } from '../components/ErroCarregamento';
import { EstadoVazio } from '../components/EstadoVazio';
import { Icone } from '../components/Icone';
import { Layout } from '../components/Layout';
import { ListaMovimentacoes } from '../components/ListaMovimentacoes';
import { ResumoCards } from '../components/ResumoCards';
import { useDadosApi } from '../hooks/useDadosApi';
import { CAMINHOS } from '../routes/caminhos';
import { movimentacaoService } from '../services/movimentacaoService';
import { resumoService } from '../services/resumoService';
import styles from './DashboardPage.module.css';

const QUANTIDADE_ULTIMAS = 5;

/** Resumo calculado pela API e as movimentações mais recentes (a API já as ordena por data). */
async function carregarPainel() {
  const [resumo, movimentacoes] = await Promise.all([
    resumoService.obter(),
    movimentacaoService.listar(),
  ]);
  return { resumo, ultimas: movimentacoes.slice(0, QUANTIDADE_ULTIMAS) };
}

/** Página inicial: situação financeira atual (seção 12.2). */
export function DashboardPage() {
  const { dados, carregando, erro, recarregar } = useDadosApi(carregarPainel);

  function conteudo() {
    if (carregando) return <Carregando mensagem="Carregando resumo..." />;
    if (erro || !dados) {
      return <ErroCarregamento mensagem={erro ?? ''} aoTentarNovamente={recarregar} />;
    }

    return (
      <div className={styles.pagina}>
        <ResumoCards resumo={dados.resumo} />

        <div className={styles.atalhos}>
          <Link to={CAMINHOS.novaReceita} className="botao botao--receita">
            <Icone nome="mais" /> Nova receita
          </Link>
          <Link to={CAMINHOS.novaDespesa} className="botao botao--despesa">
            <Icone nome="menos" /> Nova despesa
          </Link>
        </div>

        <section>
          <div className={styles.cabecalhoSecao}>
            <h2>Últimas movimentações</h2>
            <Link to={CAMINHOS.historico}>Ver histórico</Link>
          </div>
          {dados.ultimas.length === 0 ? (
            <EstadoVazio mensagem="Nenhuma movimentação registrada ainda." />
          ) : (
            <ListaMovimentacoes movimentacoes={dados.ultimas} />
          )}
        </section>
      </div>
    );
  }

  return <Layout titulo="Página inicial">{conteudo()}</Layout>;
}
