import { useState, type FormEvent } from 'react';
import { Alerta } from '../components/Alerta';
import { BotaoCarregando } from '../components/BotaoCarregando';
import { CampoFormulario } from '../components/CampoFormulario';
import { Carregando } from '../components/Carregando';
import { DialogoConfirmacao } from '../components/DialogoConfirmacao';
import { ErroCarregamento } from '../components/ErroCarregamento';
import { Icone } from '../components/Icone';
import { Layout } from '../components/Layout';
import { useDadosApi } from '../hooks/useDadosApi';
import { useNotificacao } from '../hooks/useNotificacao';
import { paraApiError, type ApiError } from '../services/apiError';
import { categoriaService } from '../services/categoriaService';
import { ROTULOS_TIPO, type Categoria, type TipoMovimentacao } from '../types/api';
import { validarObrigatorio } from '../utils/validacoes';
import styles from './CategoriasPage.module.css';

const TIPOS: TipoMovimentacao[] = ['receita', 'despesa'];

/** Listagem, criação e exclusão de categorias (US03). */
export function CategoriasPage() {
  const { mostrarSucesso } = useNotificacao();
  const { dados: categorias, carregando, erro, recarregar } = useDadosApi(categoriaService.listar);

  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<TipoMovimentacao>('despesa');
  const [erroNome, setErroNome] = useState<string | null>(null);
  const [erroCriacao, setErroCriacao] = useState<ApiError | null>(null);
  const [criando, setCriando] = useState(false);

  const [categoriaParaExcluir, setCategoriaParaExcluir] = useState<Categoria | null>(null);
  const [erroExclusao, setErroExclusao] = useState<ApiError | null>(null);

  async function criar(evento: FormEvent) {
    evento.preventDefault();
    const erroValidacao = validarObrigatorio(nome, 'o nome da categoria');
    setErroNome(erroValidacao);
    if (erroValidacao) return;

    setCriando(true);
    setErroCriacao(null);
    try {
      const categoria = await categoriaService.criar(nome, tipo);
      setNome('');
      mostrarSucesso(`Categoria "${categoria.nome}" criada.`);
      recarregar();
    } catch (falha) {
      setErroCriacao(paraApiError(falha));
    } finally {
      setCriando(false);
    }
  }

  async function excluir(categoria: Categoria) {
    setCategoriaParaExcluir(null);
    setErroExclusao(null);
    try {
      await categoriaService.excluir(categoria.id);
      mostrarSucesso(`Categoria "${categoria.nome}" excluída.`);
      recarregar();
    } catch (falha) {
      setErroExclusao(paraApiError(falha));
    }
  }

  return (
    <Layout titulo="Categorias">
      <div className={styles.pagina}>
        <section className="cartao">
          <form className="formulario" onSubmit={criar} noValidate>
            <h2>Nova categoria</h2>
            {erroCriacao && (
              <Alerta mensagem={erroCriacao.message} detalhes={erroCriacao.detalhes} />
            )}
            <CampoFormulario rotulo="Nome da categoria" erro={erroNome}>
              <input
                className="campo__controle"
                value={nome}
                maxLength={60}
                onChange={(evento) => setNome(evento.target.value)}
              />
            </CampoFormulario>
            <fieldset className={styles.seletorTipo}>
              <legend className="somente-leitor-de-tela">Tipo da categoria</legend>
              {TIPOS.map((opcao) => (
                <label key={opcao}>
                  <input
                    type="radio"
                    name="tipo"
                    value={opcao}
                    checked={tipo === opcao}
                    onChange={() => setTipo(opcao)}
                  />
                  <Icone nome={opcao === 'receita' ? 'entrada' : 'saida'} tamanho={18} />
                  {ROTULOS_TIPO[opcao]}
                </label>
              ))}
            </fieldset>
            <BotaoCarregando type="submit" carregando={criando}>
              <Icone nome="mais" /> Adicionar categoria
            </BotaoCarregando>
          </form>
        </section>

        {erroExclusao && <Alerta mensagem={erroExclusao.message} />}
        {carregando && !categorias && <Carregando />}
        {erro && <ErroCarregamento mensagem={erro} aoTentarNovamente={recarregar} />}
        {categorias && (
          <div className={styles.grupos}>
            {TIPOS.map((opcao) => (
              <GrupoCategorias
                key={opcao}
                tipo={opcao}
                categorias={categorias.filter((categoria) => categoria.tipo === opcao)}
                aoExcluir={setCategoriaParaExcluir}
              />
            ))}
          </div>
        )}
      </div>

      {categoriaParaExcluir && (
        <DialogoConfirmacao
          titulo="Excluir categoria"
          mensagem={`Deseja excluir a categoria "${categoriaParaExcluir.nome}"? Esta ação não pode ser desfeita.`}
          rotuloConfirmar="Excluir"
          aoConfirmar={() => excluir(categoriaParaExcluir)}
          aoCancelar={() => setCategoriaParaExcluir(null)}
        />
      )}
    </Layout>
  );
}

interface GrupoCategoriasProps {
  tipo: TipoMovimentacao;
  categorias: Categoria[];
  aoExcluir: (categoria: Categoria) => void;
}

function GrupoCategorias({ tipo, categorias, aoExcluir }: GrupoCategoriasProps) {
  return (
    <section className="cartao">
      <h2>Categorias de {ROTULOS_TIPO[tipo].toLowerCase()}</h2>
      {categorias.length === 0 ? (
        <p className="texto-secundario">Nenhuma categoria cadastrada.</p>
      ) : (
        <ul className={styles.lista}>
          {categorias.map((categoria) => (
            <li key={categoria.id}>
              <span className={styles[tipo]}>
                <Icone nome="etiqueta" tamanho={18} />
              </span>
              <span className={styles.nomeCategoria}>{categoria.nome}</span>
              <button
                type="button"
                className={styles.botaoExcluir}
                aria-label={`Excluir categoria ${categoria.nome}`}
                title="Excluir categoria"
                onClick={() => aoExcluir(categoria)}
              >
                <Icone nome="lixeira" tamanho={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
