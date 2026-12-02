import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TEMAS_VISUAIS,
  moduloPlanoConfigSchema,
  preferenciaSensorialSchema
} from './index.js';

describe('TemaVisual gradient-glow e compatibilidade de PreferenciaSensorial', () => {
  it('inclui gradient-glow em TEMAS_VISUAIS e valida no schema com defaults de áudio', () => {
    assert.ok(TEMAS_VISUAIS.includes('gradient-glow'));

    const result = preferenciaSensorialSchema.safeParse({
      lowSensory: false,
      highContrast: false,
      openDyslexic: true,
      temaVisual: 'gradient-glow'
    });

    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.temaVisual, 'gradient-glow');
      assert.equal(result.data.volEfeitos, 70);
      assert.equal(result.data.volMusica, 100);
      assert.equal(result.data.volVoz, 85);
      assert.equal(result.data.ttsAtivo, false);
    }
  });
});

describe('moduloPlanoConfigSchema', () => {
  it('aceita plano válido com modos mesa-3d e webar', () => {
    const result = moduloPlanoConfigSchema.safeParse({
      moduloId: 'sistema-decimal',
      modoVisual: 'webar',
      fases: [
        { faseId: 'decimal-dourado', ativa: true, subetapa: '' },
        { faseId: 'decimal-cilindros', ativa: false, subetapa: '1, 10, 100, 1000' }
      ]
    });

    assert.equal(result.success, true);
  });

  it('rejeita modoVisual inválido e lista de fases vazia', () => {
    const invalidMode = moduloPlanoConfigSchema.safeParse({
      moduloId: 'seriacao',
      modoVisual: 'modo-invalido',
      fases: [{ faseId: 'seriacao-cilindros', ativa: true, subetapa: '' }]
    });
    assert.equal(invalidMode.success, false);

    const emptyFases = moduloPlanoConfigSchema.safeParse({
      moduloId: 'seriacao',
      modoVisual: 'mesa-3d',
      fases: []
    });
    assert.equal(emptyFases.success, false);
  });
});
