import { z } from 'zod';
import { emailObrigatorio, textoObrigatorio } from './common.js';

// O bcrypt considera apenas os primeiros 72 bytes da senha.
const TAMANHO_MAXIMO_SENHA = 72;
const TAMANHO_MINIMO_SENHA = 8;

export const cadastroSchema = z.object({
  nome: textoObrigatorio('o nome', 100),
  email: emailObrigatorio(),
  senha: z
    .string({ error: 'Informe a senha.' })
    .min(TAMANHO_MINIMO_SENHA, `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`)
    .max(TAMANHO_MAXIMO_SENHA, `A senha deve ter no máximo ${TAMANHO_MAXIMO_SENHA} caracteres.`),
});

export const loginSchema = z.object({
  email: emailObrigatorio(),
  senha: z.string({ error: 'Informe a senha.' }).min(1, 'Informe a senha.'),
});

export type DadosCadastro = z.output<typeof cadastroSchema>;
export type DadosLogin = z.output<typeof loginSchema>;
