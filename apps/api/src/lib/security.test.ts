import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionToken
} from './security.js';

describe('Segurança de autenticação', () => {
  it('gera hash seguro e valida senha correta e incorreta', async () => {
    const hash = await hashPassword('senha-segura-123');
    assert.equal(await verifyPassword('senha-segura-123', hash), true);
    assert.equal(await verifyPassword('outra-senha', hash), false);
  });

  it('assina e verifica token de sessão válido e rejeita assinatura adulterada', () => {
    const secret = 'test-secret-key';
    const token = signSessionToken({ sub: 'user-1', email: 'ana@escola.br' }, secret);
    const decoded = verifySessionToken(token, secret);
    assert.equal(decoded?.sub, 'user-1');
    assert.equal(decoded?.email, 'ana@escola.br');

    const tampered = `${token.slice(0, -3)}xxx`;
    assert.equal(verifySessionToken(tampered, secret), null);
  });
});
