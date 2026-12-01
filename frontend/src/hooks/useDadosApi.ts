import { useCallback, useEffect, useMemo, useState } from 'react';
import { mensagemDoErro } from '../services/apiError';

interface EstadoDados<T> {
  /** Últimos dados carregados com sucesso (mantidos enquanto uma nova consulta acontece). */
  dados: T | null;
  carregando: boolean;
  erro: string | null;
  /** Busca os dados novamente (ex.: após uma alteração ou no botão "Tentar novamente"). */
  recarregar: () => void;
}

interface Resultado<T> {
  /** Consulta que produziu este resultado. */
  consulta: object | null;
  dados: T | null;
  erro: string | null;
}

/**
 * Carrega dados da API ao montar a página e sempre que `carregar` mudar.
 * Por isso `carregar` deve ser estável: uma função de módulo ou criada com `useCallback`.
 *
 * Quando `ativo` é falso a consulta não é feita (ex.: filtros inválidos).
 * Respostas que chegam depois de uma consulta mais recente são descartadas.
 */
export function useDadosApi<T>(carregar: () => Promise<T>, ativo = true): EstadoDados<T> {
  const [versao, setVersao] = useState(0);
  const [resultado, setResultado] = useState<Resultado<T>>({
    consulta: null,
    dados: null,
    erro: null,
  });

  // Identifica a consulta atual; muda quando a função de carga muda ou ao recarregar.
  const consulta = useMemo(() => ({ carregar, versao }), [carregar, versao]);

  useEffect(() => {
    if (!ativo) return undefined;
    let descartada = false;

    consulta
      .carregar()
      .then((dados) => {
        if (!descartada) setResultado({ consulta, dados, erro: null });
      })
      .catch((falha: unknown) => {
        if (!descartada) {
          setResultado((anterior) => ({ ...anterior, consulta, erro: mensagemDoErro(falha) }));
        }
      });

    return () => {
      descartada = true;
    };
  }, [consulta, ativo]);

  const recarregar = useCallback(() => setVersao((atual) => atual + 1), []);
  const concluida = resultado.consulta === consulta;

  return {
    dados: resultado.dados,
    carregando: ativo && !concluida,
    erro: concluida ? resultado.erro : null,
    recarregar,
  };
}
