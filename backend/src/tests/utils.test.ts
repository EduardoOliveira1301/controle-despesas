import { describe, expect, it } from 'vitest';
import { ehDataValida, timestampParaIso } from '../utils/date.js';
import { centavosParaReais, paraCentavos, paraDecimalSql } from '../utils/money.js';

describe('valores monetários', () => {
  it('converte DECIMAL do banco em centavos sem erro de arredondamento', () => {
    expect(paraCentavos('320.50')).toBe(32050);
    expect(paraCentavos('0.29')).toBe(29);
    expect(paraCentavos(0.1 + 0.2)).toBe(30);
  });

  it('converte centavos em reais', () => {
    expect(centavosParaReais(15030)).toBe(150.3);
    expect(centavosParaReais(-50000)).toBe(-500);
  });

  it('formata valores para a coluna DECIMAL(12,2)', () => {
    expect(paraDecimalSql(150)).toBe('150.00');
    expect(paraDecimalSql(0.01)).toBe('0.01');
    expect(paraDecimalSql(9999999999.99)).toBe('9999999999.99');
  });
});

describe('datas', () => {
  it('aceita datas reais no formato AAAA-MM-DD', () => {
    expect(ehDataValida('2026-10-09')).toBe(true);
    expect(ehDataValida('2024-02-29')).toBe(true);
  });

  it('recusa datas inexistentes ou em outro formato', () => {
    expect(ehDataValida('2026-02-30')).toBe(false);
    expect(ehDataValida('2025-02-29')).toBe(false);
    expect(ehDataValida('09/10/2026')).toBe(false);
    expect(ehDataValida('2026-1-9')).toBe(false);
  });

  it('converte TIMESTAMP em ISO 8601 UTC', () => {
    expect(timestampParaIso('2026-10-09 17:18:08')).toBe('2026-10-09T17:18:08Z');
  });
});
