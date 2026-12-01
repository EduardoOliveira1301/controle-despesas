import { useState, type FormEvent } from 'react';
import type { Categoria, DadosMovimentacao, Movimentacao, TipoMovimentacao } from '../types/api';
import { converterTextoEmValor, dataDeHoje, formatarValorParaCampo } from '../utils/formatadores';
import { possuiErros, validarObrigatorio, validarValor } from '../utils/validacoes';
import { BotaoCarregando } from './BotaoCarregando';
import { CampoFormulario } from './CampoFormulario';
import { CategoriaSelect } from './CategoriaSelect';

interface FormularioMovimentacaoProps {
  tipo: TipoMovimentacao;
  categorias: Categoria[];
  /** Movimentação em edição; ausente no cadastro. */
  original?: Movimentacao;
  salvando: boolean;
  aoEnviar: (dados: DadosMovimentacao) => void;
  aoCancelar: () => void;
}

type ErrosMovimentacao = {
  descricao: string | null;
  valor: string | null;
  categoria: string | null;
  data: string | null;
};

const SEM_ERROS: ErrosMovimentacao = { descricao: null, valor: null, categoria: null, data: null };

/** Campos de descrição, valor, categoria e data, com validação antes do envio. */
export function FormularioMovimentacao({
  tipo,
  categorias,
  original,
  salvando,
  aoEnviar,
  aoCancelar,
}: FormularioMovimentacaoProps) {
  const [descricao, setDescricao] = useState(original?.descricao ?? '');
  const [valor, setValor] = useState(original ? formatarValorParaCampo(original.valor) : '');
  const [categoriaId, setCategoriaId] = useState<number | null>(original?.categoriaId ?? null);
  const [data, setData] = useState(original?.data ?? dataDeHoje());
  const [erros, setErros] = useState<ErrosMovimentacao>(SEM_ERROS);

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    const novosErros: ErrosMovimentacao = {
      descricao: validarObrigatorio(descricao, 'a descrição'),
      valor: validarValor(valor),
      categoria: categoriaId === null ? 'Selecione a categoria.' : null,
      data: data ? null : 'Informe a data.',
    };
    setErros(novosErros);
    if (possuiErros(novosErros)) return;

    aoEnviar({
      descricao,
      valor: converterTextoEmValor(valor) as number,
      tipo,
      categoriaId: categoriaId as number,
      data,
    });
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <CampoFormulario rotulo="Descrição" erro={erros.descricao}>
        <input
          className="campo__controle"
          value={descricao}
          maxLength={120}
          onChange={(evento) => setDescricao(evento.target.value)}
        />
      </CampoFormulario>
      <CampoFormulario rotulo="Valor (R$)" erro={erros.valor} ajuda="Ex.: 150,00 ou 1.234,56">
        <input
          className="campo__controle"
          inputMode="decimal"
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
        />
      </CampoFormulario>
      <CategoriaSelect
        categorias={categorias}
        categoriaId={categoriaId}
        aoAlterar={setCategoriaId}
        erro={erros.categoria}
      />
      <CampoFormulario rotulo="Data" erro={erros.data}>
        <input
          className="campo__controle"
          type="date"
          value={data}
          onChange={(evento) => setData(evento.target.value)}
        />
      </CampoFormulario>
      <div className="acoes-formulario">
        <button
          type="button"
          className="botao botao--secundario"
          onClick={aoCancelar}
          disabled={salvando}
        >
          Cancelar
        </button>
        <BotaoCarregando type="submit" carregando={salvando}>
          Salvar
        </BotaoCarregando>
      </div>
    </form>
  );
}
