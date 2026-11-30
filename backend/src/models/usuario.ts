/** Dados públicos do usuário. O hash da senha nunca sai do back-end. */
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  criadoEm: string;
}
