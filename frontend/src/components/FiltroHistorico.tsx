import type { Categoria, FiltrosMovimentacao } from '../types/api';
import { possuiFiltros } from '../utils/validacoes';
import { CampoFormulario } from './CampoFormulario';
import { CategoriaSelect } from './CategoriaSelect';
import styles from './FiltroHistorico.module.css';
import { Icone } from './Icone';

interface FiltroHistoricoProps {
  filtros: FiltrosMovimentacao;
  categorias: Categoria[];
  aoAlterar: (filtros: FiltrosMovimentacao) => void;
}

/** Filtros do histórico: período (data inicial e final) e categoria. */
export function FiltroHistorico({ filtros, categorias, aoAlterar }: FiltroHistoricoProps) {
  const algumFiltro = possuiFiltros(filtros);

  // Campos vazios viram `undefined` para não entrarem na consulta.
  function alterar(campo: keyof FiltrosMovimentacao, valor: string | number | null) {
    aoAlterar({ ...filtros, [campo]: valor || undefined });
  }

  return (
    <div className={`cartao ${styles.filtros}`}>
      <CampoFormulario rotulo="Data inicial">
        <input
          className="campo__controle"
          type="date"
          value={filtros.dataInicio ?? ''}
          onChange={(evento) => alterar('dataInicio', evento.target.value)}
        />
      </CampoFormulario>
      <CampoFormulario rotulo="Data final">
        <input
          className="campo__controle"
          type="date"
          value={filtros.dataFim ?? ''}
          onChange={(evento) => alterar('dataFim', evento.target.value)}
        />
      </CampoFormulario>
      <CategoriaSelect
        categorias={categorias}
        categoriaId={filtros.categoriaId ?? null}
        aoAlterar={(categoriaId) => alterar('categoriaId', categoriaId)}
        rotuloTodas="Todas"
        mostrarTipo
      />
      {algumFiltro && (
        <button type="button" className="botao botao--texto" onClick={() => aoAlterar({})}>
          <Icone nome="fechar" tamanho={18} /> Limpar filtros
        </button>
      )}
    </div>
  );
}
