import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { Alerta } from '../components/Alerta';
import { Carregando } from '../components/Carregando';
import { DialogoConfirmacao } from '../components/DialogoConfirmacao';
import { ErroCarregamento } from '../components/ErroCarregamento';
import { EstadoVazio } from '../components/EstadoVazio';
import { FormularioMovimentacao } from '../components/FormularioMovimentacao';
import { Icone } from '../components/Icone';
import { Layout } from '../components/Layout';
import { useDadosApi } from '../hooks/useDadosApi';
import { useNotificacao } from '../hooks/useNotificacao';
import { useVoltar } from '../hooks/useVoltar';
import { CAMINHOS } from '../routes/caminhos';
import { paraApiError, type ApiError } from '../services/apiError';
import { categoriaService } from '../services/categoriaService';
import { movimentacaoService } from '../services/movimentacaoService';
import {
  ROTULOS_TIPO,
  type DadosMovimentacao,
  type Movimentacao,
  type TipoMovimentacao,
} from '../types/api';

interface MovimentacaoFormPageProps {
  tipo: TipoMovimentacao;
  /** Movimentação em edição; ausente em "nova receita" e "nova despesa". */
  movimentacao?: Movimentacao;
}

/** Cadastro e edição de receitas e despesas. A exclusão fica disponível na edição. */
export function MovimentacaoFormPage({ tipo, movimentacao }: MovimentacaoFormPageProps) {
  const voltar = useVoltar();
  const { mostrarSucesso } = useNotificacao();
  const listarCategoriasDoTipo = useCallback(
    async () => (await categoriaService.listar()).filter((categoria) => categoria.tipo === tipo),
    [tipo],
  );
  const { dados: categorias, carregando, erro, recarregar } = useDadosApi(listarCategoriasDoTipo);

  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [erroOperacao, setErroOperacao] = useState<ApiError | null>(null);

  const tipoMinusculo = ROTULOS_TIPO[tipo].toLowerCase();
  const titulo = movimentacao ? `Editar ${tipoMinusculo}` : `Nova ${tipoMinusculo}`;

  async function salvar(dados: DadosMovimentacao) {
    setSalvando(true);
    setErroOperacao(null);
    try {
      if (movimentacao) {
        await movimentacaoService.atualizar(movimentacao.id, dados);
        mostrarSucesso('Movimentação atualizada.');
      } else {
        await movimentacaoService.criar(dados);
        mostrarSucesso(`${ROTULOS_TIPO[tipo]} registrada.`);
      }
      voltar();
    } catch (falha) {
      setErroOperacao(paraApiError(falha));
      setSalvando(false);
    }
  }

  async function excluir(id: number) {
    setConfirmandoExclusao(false);
    setExcluindo(true);
    setErroOperacao(null);
    try {
      await movimentacaoService.excluir(id);
      mostrarSucesso('Movimentação excluída.');
      voltar();
    } catch (falha) {
      setErroOperacao(paraApiError(falha));
      setExcluindo(false);
    }
  }

  function conteudo() {
    if (carregando) return <Carregando mensagem="Carregando categorias..." />;
    if (erro) return <ErroCarregamento mensagem={erro} aoTentarNovamente={recarregar} />;

    if (!categorias || categorias.length === 0) {
      return (
        <EstadoVazio
          icone="etiqueta"
          mensagem={`Cadastre uma categoria de ${tipoMinusculo} antes de registrar.`}
          acao={
            <Link to={CAMINHOS.categorias} className="botao botao--primario">
              <Icone nome="mais" /> Cadastrar categoria
            </Link>
          }
        />
      );
    }

    return (
      <section className="cartao formulario">
        {erroOperacao && (
          <Alerta mensagem={erroOperacao.message} detalhes={erroOperacao.detalhes} />
        )}
        <FormularioMovimentacao
          tipo={tipo}
          categorias={categorias}
          original={movimentacao}
          salvando={salvando}
          aoEnviar={salvar}
          aoCancelar={voltar}
        />
        {movimentacao && (
          <button
            type="button"
            className="botao botao--perigo-texto"
            disabled={salvando || excluindo}
            onClick={() => setConfirmandoExclusao(true)}
          >
            <Icone nome="lixeira" /> {excluindo ? 'Excluindo...' : 'Excluir movimentação'}
          </button>
        )}
      </section>
    );
  }

  return (
    <Layout titulo={titulo} exibirVoltar>
      {conteudo()}
      {movimentacao && confirmandoExclusao && (
        <DialogoConfirmacao
          titulo="Excluir movimentação"
          mensagem={`Deseja excluir "${movimentacao.descricao}"? Esta ação não pode ser desfeita.`}
          rotuloConfirmar="Excluir"
          aoConfirmar={() => excluir(movimentacao.id)}
          aoCancelar={() => setConfirmandoExclusao(false)}
        />
      )}
    </Layout>
  );
}
