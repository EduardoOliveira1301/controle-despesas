import { env } from '../config/env.js';
import { aplicarSchema } from '../config/schema.js';

/** Executado uma vez antes dos testes: garante que as tabelas existem no banco de teste. */
export default async function prepararBancoDeTeste(): Promise<void> {
  await aplicarSchema(env.DB_NAME_TEST);
}
