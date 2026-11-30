/** Converte um TIMESTAMP do MySQL em UTC ("2026-10-09 17:18:08") para ISO 8601. */
export function timestampParaIso(timestamp: string): string {
  return `${timestamp.replace(' ', 'T')}Z`;
}

/** Verifica se o texto está no formato AAAA-MM-DD e representa uma data real. */
export function ehDataValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    return false;
  }
  const data = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(texto);
}
