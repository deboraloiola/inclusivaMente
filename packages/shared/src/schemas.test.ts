import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createAlunoSchema,
  preferenciaSensorialSchema,
  registerSchema,
  updateEducadorSchema,
  moduloPlanoConfigSchema,
  saveProgressoSchema
} from './index.js';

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

  it('aceita lowSensory com openDyslexic simultaneamente e aplica default de enunciadoAbertoPorPadrao', () => {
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
    if (result.success) {
      assert.equal(result.data.enunciadoAbertoPorPadrao, true);
    }
  });

  it('aceita enunciadoAbertoPorPadrao como false', () => {
    const result = preferenciaSensorialSchema.safeParse({
      enunciadoAbertoPorPadrao: false
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.enunciadoAbertoPorPadrao, false);
    }
  });
});

describe('Schemas de Autenticação e Conta do Educador', () => {
  it('aplica tipoPerfil educador por padrão no registerSchema e aceita responsavel', () => {
    const def = registerSchema.safeParse({
      nome: 'Ana Silva',
      email: 'ana@escola.edu.br',
      senha: 'password123'
    });
    assert.equal(def.success, true);
    if (def.success) {
      assert.equal(def.data.tipoPerfil, 'educador');
    }

    const resp = registerSchema.safeParse({
      nome: 'Carlos Souza',
      email: 'carlos@familia.com',
      senha: 'password123',
      tipoPerfil: 'responsavel'
    });
    assert.equal(resp.success, true);
    if (resp.success) {
      assert.equal(resp.data.tipoPerfil, 'responsavel');
    }
  });

  it('valida atualização parcial com updateEducadorSchema', () => {
    const valid = updateEducadorSchema.safeParse({
      nome: 'Ana Maria',
      tipoPerfil: 'responsavel'
    });
    assert.equal(valid.success, true);

    const invalid = updateEducadorSchema.safeParse({
      senha: '123'
    });
    assert.equal(invalid.success, false);
  });
});

describe('Schemas de Plano de Módulo e Progresso', () => {
  it('aplica ritmo padrao por padrão e aceita ritmo lento em moduloPlanoConfigSchema', () => {
    const def = moduloPlanoConfigSchema.safeParse({
      moduloId: 'modulo-seriacao',
      modoVisual: 'mesa-3d',
      fases: [{ faseId: 'seriacao-altura', ativa: true, subetapa: '3' }]
    });
    assert.equal(def.success, true);
    if (def.success) {
      assert.equal(def.data.ritmo, 'padrao');
    }

    const lento = moduloPlanoConfigSchema.safeParse({
      moduloId: 'modulo-seriacao',
      modoVisual: 'webar',
      ritmo: 'lento',
      fases: [{ faseId: 'seriacao-altura', ativa: true, subetapa: '3' }]
    });
    assert.equal(lento.success, true);
    if (lento.success) {
      assert.equal(lento.data.ritmo, 'lento');
    }
  });

  it('aplica defaults para tentativas, tempoSegundos e dicasUsadas em saveProgressoSchema', () => {
    const res = saveProgressoSchema.safeParse({
      alunoId: 'aluno-1',
      moduloId: 'modulo-seriacao',
      faseId: 'seriacao-altura',
      exemplosConcluidos: 3,
      concluido: true
    });
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.tentativas, 1);
      assert.equal(res.data.tempoSegundos, 0);
      assert.equal(res.data.dicasUsadas, 0);
    }
  });
});
