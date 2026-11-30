import { aplicarSchema } from '../src/config/schema.js';
import { env } from '../src/config/env.js';

const bancos = [env.DB_NAME, env.DB_NAME_TEST];

for (const banco of bancos) {
  await aplicarSchema(banco);
  console.log(`Estrutura aplicada no banco "${banco}".`);
}
