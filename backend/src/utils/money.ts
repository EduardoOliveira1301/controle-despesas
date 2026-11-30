// Valores monetários são somados e subtraídos em centavos (inteiros) para
// evitar erros de arredondamento de ponto flutuante.

/** Converte um DECIMAL do MySQL ("150.30") ou um número (150.3) em centavos (15030). */
export function paraCentavos(valor: string | number): number {
  return Math.round(Number(valor) * 100);
}

/** Converte centavos (15030) em reais (150.3). */
export function centavosParaReais(centavos: number): number {
  return centavos / 100;
}

/** Formata um valor em reais no formato aceito pela coluna DECIMAL(12,2): "150.30". */
export function paraDecimalSql(valor: number): string {
  return (paraCentavos(valor) / 100).toFixed(2);
}
