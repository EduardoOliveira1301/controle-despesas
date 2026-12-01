const formatoMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 1234.5 → "R$ 1.234,50" */
export function formatarMoeda(valor: number): string {
  return formatoMoeda.format(valor);
}

/** "2026-10-09" → "09/10/2026" (sem conversão de fuso horário). */
export function formatarData(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split('-');
  return `${dia}/${mes}/${ano}`;
}

/** Data de hoje no formato AAAA-MM-DD, no fuso do navegador. */
export function dataDeHoje(): string {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

/**
 * Converte o texto digitado em um valor em reais.
 *
 * Aceita "150", "150,5", "150,50", "1.234,56" e "150.50".
 * Retorna `null` se o texto não for um valor válido com até duas casas decimais.
 */
export function converterTextoEmValor(texto: string): number | null {
  let normalizado = texto.trim().replace('R$', '').replaceAll(' ', '');
  if (normalizado.includes(',')) {
    normalizado = normalizado.replaceAll('.', '').replace(',', '.');
  }
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(normalizado)) {
    return null;
  }
  return Number(normalizado);
}

/** 150.5 → "150,50", usado para preencher o campo de valor na edição. */
export function formatarValorParaCampo(valor: number): string {
  return valor.toFixed(2).replace('.', ',');
}
