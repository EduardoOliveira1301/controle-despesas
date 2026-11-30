import request from 'supertest';
import { criarApp } from '../../app.js';

export const app = criarApp();

export function api() {
  return request(app);
}

export function autorizacao(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
