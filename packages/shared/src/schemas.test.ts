import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createAlunoSchema, preferenciaSensorialSchema } from './index.js';

describe('CT02 - Cadastro de PerfilAluno e Consentimento LGPD', () => {
  it('bloqueia cadastro sem aceite do termo LGPD', () => {
    const result = createAlunoSchema.safeParse({
      nomeApelido: 'Leo',
      faixaEtaria: '6-7',
      avatarId: 'coruja',
      consentimentoLgpd: false
    });
    assert.equal(result.success, false);
  });

  it('permite cadastro mínimo quando consentimentoLgpd é true', () => {
    const result = createAlunoSchema.safeParse({
      nomeApelido: 'Leo',
      faixaEtaria: '6-7',
      avatarId: 'coruja',
      consentimentoLgpd: true
    });
    assert.equal(result.success, true);
  });
});

describe('CT05 - Exclusividade entre Low-Sensory e Alto Contraste', () => {
  it('rejeita ativação simultânea de lowSensory e highContrast', () => {
    const result = preferenciaSensorialSchema.safeParse({
      lowSensory: true,
      highContrast: true,
      openDyslexic: false,
      volEfeitos: 50,
      volMusica: 0,
      volVoz: 80,
      ttsAtivo: true
    });
    assert.equal(result.success, false);
  });

  it('aceita lowSensory com openDyslexic simultaneamente', () => {
    const result = preferenciaSensorialSchema.safeParse({
      lowSensory: true,
      highContrast: false,
      openDyslexic: true,
      volEfeitos: 50,
      volMusica: 0,
      volVoz: 80,
      ttsAtivo: true
    });
    assert.equal(result.success, true);
  });
});
