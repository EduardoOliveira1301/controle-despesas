function codigoDoErro(error: unknown): unknown {
  return typeof error === 'object' && error !== null && 'code' in error
    ? (error as { code?: unknown }).code
    : undefined;
}

/** Indica se o erro do MySQL é uma violação de chave única (registro duplicado). */
export function ehRegistroDuplicado(error: unknown): boolean {
  return codigoDoErro(error) === 'ER_DUP_ENTRY';
}

/** Indica se o erro do MySQL ocorreu ao excluir um registro ainda referenciado por outro. */
export function ehRegistroEmUso(error: unknown): boolean {
  return codigoDoErro(error) === 'ER_ROW_IS_REFERENCED_2';
}
