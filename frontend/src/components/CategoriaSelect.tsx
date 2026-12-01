import { ROTULOS_TIPO, type Categoria } from '../types/api';
import { CampoFormulario } from './CampoFormulario';

interface CategoriaSelectProps {
  categorias: Categoria[];
  categoriaId: number | null;
  aoAlterar: (categoriaId: number | null) => void;
  rotulo?: string;
  /** Texto da opção sem categoria. Sem ele, a primeira opção pede uma seleção. */
  rotuloTodas?: string;
  /** Exibe o tipo ao lado do nome, útil quando há categorias de receita e de despesa juntas. */
  mostrarTipo?: boolean;
  erro?: string | null;
}

/** Seletor de categoria usado nos formulários e no filtro do histórico. */
export function CategoriaSelect({
  categorias,
  categoriaId,
  aoAlterar,
  rotulo = 'Categoria',
  rotuloTodas,
  mostrarTipo = false,
  erro,
}: CategoriaSelectProps) {
  return (
    <CampoFormulario rotulo={rotulo} erro={erro}>
      <select
        className="campo__controle"
        value={categoriaId ?? ''}
        onChange={(evento) => aoAlterar(evento.target.value ? Number(evento.target.value) : null)}
      >
        <option value="">{rotuloTodas ?? 'Selecione...'}</option>
        {categorias.map((categoria) => (
          <option key={categoria.id} value={categoria.id}>
            {mostrarTipo ? `${categoria.nome} (${ROTULOS_TIPO[categoria.tipo]})` : categoria.nome}
          </option>
        ))}
      </select>
    </CampoFormulario>
  );
}
