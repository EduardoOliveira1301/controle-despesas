import { Link, useLocation } from 'react-router';
import { EstadoVazio } from '../components/EstadoVazio';
import { Layout } from '../components/Layout';
import { CAMINHOS, type EstadoEdicaoMovimentacao } from '../routes/caminhos';
import { MovimentacaoFormPage } from './MovimentacaoFormPage';

/**
 * Abre a edição da movimentação recebida na navegação. Ao recarregar a página
 * do navegador essa informação se perde, e o usuário é orientado a voltar ao histórico.
 */
export function EditarMovimentacaoPage() {
  const estado = useLocation().state as Partial<EstadoEdicaoMovimentacao> | null;
  const movimentacao = estado?.movimentacao;

  if (!movimentacao) {
    return (
      <Layout titulo="Editar movimentação" exibirVoltar>
        <EstadoVazio
          mensagem="Nenhuma movimentação selecionada. Escolha uma no histórico."
          acao={
            <Link to={CAMINHOS.historico} className="botao botao--primario">
              Ir para o histórico
            </Link>
          }
        />
      </Layout>
    );
  }

  return <MovimentacaoFormPage tipo={movimentacao.tipo} movimentacao={movimentacao} />;
}
