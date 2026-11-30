import { afterAll } from 'vitest';
import { fecharConexoes } from '../config/database.js';

afterAll(async () => {
  await fecharConexoes();
});
