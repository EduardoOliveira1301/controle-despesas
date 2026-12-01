import { describe, expect, it } from 'vitest';
import {
  converterTextoEmValor,
  formatarData,
  formatarMoeda,
  formatarValorParaCampo,
} from '../utils/formatadores';
import {
  periodoValido,
  possuiErros,
  validarEmail,
  validarNovaSenha,
  validarObrigatorio,
  validarValor,
} from '../utils/validacoes';

/** O formato de moeda usa espaço não separável entre "R$" e o número. */
const normalizar = (texto: string) => texto.replace(/ /g, ' ');

describe('formatadores', () => {
  it('formata moeda no padrão brasileiro', () => {
    expect(normalizar(formatarMoeda(1234.5))).toBe('R$ 1.234,50');
    expect(normalizar(formatarMoeda(0.01))).toBe('R$ 0,01');
    expect(normalizar(formatarMoeda(-500))).toBe('-R$ 500,00');
  });

  it('formata datas da API sem conversão de fuso', () => {
    expect(formatarData('2026-10-09')).toBe('09/10/2026');
    expect(formatarData('2026-01-01')).toBe('01/01/2026');
  });

  it('prepara o valor para edição', () => {
    expect(formatarValorParaCampo(150.5)).toBe('150,50');
  });

  it('converte formatos comuns de valor digitado', () => {
    expect(converterTextoEmValor('150')).toBe(150);
    expect(converterTextoEmValor('150,5')).toBe(150.5);
    expect(converterTextoEmValor('1.234,56')).toBe(1234.56);
    expect(converterTextoEmValor('150.50')).toBe(150.5);
    expect(converterTextoEmValor(' R$ 320,50 ')).toBe(320.5);
  });

  it('recusa valores inválidos', () => {
    expect(converterTextoEmValor('cem reais')).toBeNull();
    expect(converterTextoEmValor('10,123')).toBeNull();
    expect(converterTextoEmValor('-100')).toBeNull();
    expect(converterTextoEmValor('')).toBeNull();
  });
});

describe('validações de formulário', () => {
  it('campo obrigatório', () => {
    expect(validarObrigatorio('  ', 'a descrição')).toBe('Informe a descrição.');
    expect(validarObrigatorio('Aluguel', 'a descrição')).toBeNull();
  });

  it('e-mail', () => {
    expect(validarEmail('')).toBe('Informe o e-mail.');
    expect(validarEmail('maria')).toBe('Informe um e-mail válido.');
    expect(validarEmail('maria@email.com')).toBeNull();
  });

  it('nova senha', () => {
    expect(validarNovaSenha('')).toBe('Informe a senha.');
    expect(validarNovaSenha('1234567')).toBe('A senha deve ter pelo menos 8 caracteres.');
    expect(validarNovaSenha('12345678')).toBeNull();
  });

  it('valor monetário (CT05, CT06, CT10)', () => {
    expect(validarValor('')).toBe('Informe o valor.');
    expect(validarValor('0')).toBe('O valor deve ser maior que zero.');
    expect(validarValor('0,00')).toBe('O valor deve ser maior que zero.');
    expect(validarValor('-100')).toMatch(/^Informe um valor válido/);
    expect(validarValor('0,01')).toBeNull();
  });

  it('período do histórico', () => {
    expect(periodoValido({})).toBe(true);
    expect(periodoValido({ dataInicio: '2026-10-01', dataFim: '2026-10-01' })).toBe(true);
    expect(periodoValido({ dataInicio: '2026-10-31', dataFim: '2026-10-01' })).toBe(false);
    expect(periodoValido({ dataFim: '2026-10-01' })).toBe(true);
  });

  it('identifica formulários com erro', () => {
    expect(possuiErros({ nome: null, email: null })).toBe(false);
    expect(possuiErros({ nome: null, email: 'Informe o e-mail.' })).toBe(true);
  });
});
