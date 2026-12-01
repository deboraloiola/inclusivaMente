import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PREFERENCIAS,
  createAlunoSchema,
  loginSchema,
  moduloPlanoConfigSchema,
  preferenciaSensorialSchema,
  registerSchema,
  saveProgressoSchema,
  updateEducadorSchema
} from './index.js';

describe('CT01 - Cadastro, Login e Criação de Aluno com Consentimento LGPD', () => {
  it('valida cadastro de educador, login e criação de perfil aluno com LGPD aceito', () => {
    const reg = registerSchema.safeParse({
      nome: 'Ana Silva',
      email: 'ana@escola.edu.br',
      senha: 'password123',
      tipoPerfil: 'educador'
    });
    assert.equal(reg.success, true);

    const login = loginSchema.safeParse({
      email: 'ana@escola.edu.br',
      senha: 'password123'
    });
    assert.equal(login.success, true);

    const aluno = createAlunoSchema.safeParse({
      nomeApelido: 'Leo',
      faixaEtaria: '6-7',
      avatarId: 'coruja',
      consentimentoLgpd: true
    });
    assert.equal(aluno.success, true);
  });
});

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

describe('CT03 - Validação de E-mail Malformado na Autenticação', () => {
  it('rejeita e-mail malformado em registerSchema e loginSchema', () => {
    const reg = registerSchema.safeParse({
      nome: 'Ana Silva',
      email: 'usuario%invalido',
      senha: 'password123'
    });
    assert.equal(reg.success, false);

    const login = loginSchema.safeParse({
      email: 'usuario%invalido',
      senha: 'password123'
    });
    assert.equal(login.success, false);
  });
});

describe('CT04 - Preferências Sensoriais: Low-Sensory, OpenDyslexic e Áudio Silenciado', () => {
  it('aceita lowSensory com openDyslexic, volumes zerados e enunciadoAbertoPorPadrao', () => {
    const result = preferenciaSensorialSchema.safeParse({
      lowSensory: true,
      highContrast: false,
      openDyslexic: true,
      volEfeitos: 0,
      volMusica: 0,
      volVoz: 0,
      ttsAtivo: false,
      enunciadoAbertoPorPadrao: true
    });
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.lowSensory, true);
      assert.equal(result.data.openDyslexic, true);
      assert.equal(result.data.volEfeitos, 0);
      assert.equal(result.data.volMusica, 0);
      assert.equal(result.data.volVoz, 0);
      assert.equal(result.data.enunciadoAbertoPorPadrao, true);
    }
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

describe('CT06 - Resiliência Offline de Preferências e Progresso com Fallbacks Padrão', () => {
  it('preenche preferências parciais com defaults equivalentes a DEFAULT_PREFERENCIAS', () => {
    const parsed = preferenciaSensorialSchema.safeParse({});
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.deepEqual(parsed.data, DEFAULT_PREFERENCIAS);
    }
  });

  it('preenche campos opcionais de progresso offline com defaults seguros', () => {
    const parsed = saveProgressoSchema.safeParse({
      alunoId: 'aluno-offline-1',
      moduloId: 'geometria-espacial',
      faseId: 'geometria-figuras-2d',
      exemplosConcluidos: 2,
      concluido: false
    });
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.tentativas, 1);
      assert.equal(parsed.data.tempoSegundos, 0);
      assert.equal(parsed.data.dicasUsadas, 0);
    }
  });
});

describe('CT07 e CT08 - Registro Não Punitivo de Progresso com Tentativas, Tempo e Dicas', () => {
  it('aceita payload completo com múltiplas tentativas, tempoSegundos e dicasUsadas sem penalidade', () => {
    const res = saveProgressoSchema.safeParse({
      alunoId: 'aluno-1',
      moduloId: 'geometria-espacial',
      faseId: 'geometria-figuras-2d',
      exemplosConcluidos: 3,
      concluido: true,
      tentativas: 4,
      tempoSegundos: 95,
      dicasUsadas: 2
    });
    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.tentativas, 4);
      assert.equal(res.data.tempoSegundos, 95);
      assert.equal(res.data.dicasUsadas, 2);
      assert.equal(res.data.concluido, true);
    }
  });

  it('rejeita valores negativos em tempoSegundos ou dicasUsadas e tentativas menores que 1', () => {
    const invalidTentativas = saveProgressoSchema.safeParse({
      alunoId: 'aluno-1',
      moduloId: 'seriacao',
      faseId: 'seriacao-2-cilindros',
      exemplosConcluidos: 1,
      concluido: false,
      tentativas: 0
    });
    assert.equal(invalidTentativas.success, false);

    const invalidTempo = saveProgressoSchema.safeParse({
      alunoId: 'aluno-1',
      moduloId: 'seriacao',
      faseId: 'seriacao-2-cilindros',
      exemplosConcluidos: 1,
      concluido: false,
      tempoSegundos: -5
    });
    assert.equal(invalidTempo.success, false);
  });
});

describe('CT09 - Plano de Módulo com Fallback Mesa 3D e Ritmo Configurável', () => {
  it('aceita fallback mesa-3d e ritmo padrao ou lento em moduloPlanoConfigSchema', () => {
    const fallbackMesa = moduloPlanoConfigSchema.safeParse({
      moduloId: 'geometria-espacial',
      modoVisual: 'mesa-3d',
      fases: [{ faseId: 'geometria-figuras-2d', ativa: true, subetapa: '' }]
    });
    assert.equal(fallbackMesa.success, true);
    if (fallbackMesa.success) {
      assert.equal(fallbackMesa.data.modoVisual, 'mesa-3d');
      assert.equal(fallbackMesa.data.ritmo, 'padrao');
    }

    const lento = moduloPlanoConfigSchema.safeParse({
      moduloId: 'geometria-espacial',
      modoVisual: 'webar',
      ritmo: 'lento',
      fases: [{ faseId: 'geometria-planificacao', ativa: true, subetapa: '' }]
    });
    assert.equal(lento.success, true);
    if (lento.success) {
      assert.equal(lento.data.ritmo, 'lento');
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
