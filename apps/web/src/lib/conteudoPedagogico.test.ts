import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MODULOS_CATALOGO } from '@inclusivamente/shared';
import {
  buildOperationOptionCards,
  buildTenFrameOptions,
  describeWormCard,
  evaluateFlatShapeSelection,
  evaluateOperationAnswer,
  FLAT_ROUND_ORDER,
  FLAT_SHAPES,
  formatAnimalQuantity,
  GEOMETRY_SOLIDS,
  getBarRows,
  getCasinhaInstruction,
  getCasinhaRoundConfig,
  getFlatShapeForRound,
  getGeometrySolidForRound,
  getMinhocaRoundKind,
  getMinhocaTargetSequence,
  getOperationLevel,
  getOperationProblem,
  getOperationVisualModes,
  getPedagogicalContentModules,
  getSequenceConfig,
  getTenFrameRoundConfig,
  isMinhocaPhase,
  normalizeUnfoldSliderValue,
  OPERATIONS_PROBLEMS,
  resolveSequenceRange
} from './conteudoPedagogico.ts';

describe('1.2.1 Módulo de Conteúdo Pedagógico — Catálogo e Estrutura Progressiva', () => {
  it('CT01 - organiza os módulos de contagem, operações e geometria em ordem crescente e com fases únicas', () => {
    const modulos = getPedagogicalContentModules(MODULOS_CATALOGO);
    assert.deepEqual(
      modulos.map((m) => m.id),
      ['contagem-sequencia', 'associacao-um-para-um', 'operacoes', 'geometria-espacial']
    );

    for (let i = 1; i < modulos.length; i += 1) {
      assert.ok(
        modulos[i - 1].ordem < modulos[i].ordem,
        `Esperava ordem crescente entre ${modulos[i - 1].id} e ${modulos[i].id}`
      );
    }

    const seenFaseIds = new Set<string>();
    for (const modulo of modulos) {
      assert.ok(modulo.fases.length >= 3);
      for (const fase of modulo.fases) {
        assert.equal(seenFaseIds.has(fase.id), false, `Fase duplicada: ${fase.id}`);
        seenFaseIds.add(fase.id);
      }
    }
  });

  it('CT02 - estrutura níveis e subetapas progressivas em contagem, operações básicas e geometria', () => {
    const operacoes = MODULOS_CATALOGO.find((m) => m.id === 'operacoes');
    assert.ok(operacoes);
    assert.deepEqual(
      operacoes.fases.map((f) => f.id),
      ['operacoes-nivel-1', 'operacoes-nivel-2', 'operacoes-nivel-3', 'operacoes-nivel-4']
    );
    for (const fase of operacoes.fases) {
      assert.deepEqual(fase.subetapas, ['Adição', 'Subtração', 'Multiplicação', 'Divisão']);
      assert.equal(fase.exercicios, 3);
    }

    const associacao = MODULOS_CATALOGO.find((m) => m.id === 'associacao-um-para-um');
    assert.ok(associacao);
    const estrelas1 = associacao.fases.find((f) => f.id === 'estrelas-nivel-1');
    const estrelas2 = associacao.fases.find((f) => f.id === 'estrelas-nivel-2');
    assert.deepEqual(estrelas1?.subetapas, ['1 a 10', '11 a 20']);
    assert.deepEqual(estrelas2?.subetapas, ['1 a 10', '11 a 20']);

    const geometria = MODULOS_CATALOGO.find((m) => m.id === 'geometria-espacial');
    assert.ok(geometria);
    assert.deepEqual(
      geometria.fases.map((f) => f.id),
      ['geometria-figuras-2d', 'geometria-planificacao', 'geometria-faces']
    );
  });
});

describe('1.2.1 Módulo de Conteúdo Pedagógico — Biblioteca de Atividades de Contagem', () => {
  it('CT03 - progride as faixas numéricas nas sequências com lacunas (1-5, 1-10 e 1-20)', () => {
    assert.equal(resolveSequenceRange('sequencia-1-5', ''), '1-5');
    assert.equal(resolveSequenceRange('sequencia-1-10', ''), '1-10');
    assert.equal(resolveSequenceRange('sequencia-1-20', ''), '1-20');
    assert.equal(resolveSequenceRange(undefined, '1 a 10'), '1-10');
    assert.equal(resolveSequenceRange(undefined, '1 a 20'), '1-20');
    assert.equal(resolveSequenceRange(undefined, 'desconhecida'), '1-5');

    const r1 = getSequenceConfig('sequencia-1-5', '', 0);
    const r2 = getSequenceConfig('sequencia-1-10', '', 0);
    const r3 = getSequenceConfig('sequencia-1-20', '', 0);

    assert.ok(r1.answer >= 1 && r1.answer <= 5);
    assert.ok(r2.answer >= 5 && r2.answer <= 10);
    assert.ok(r3.answer >= 11 && r3.answer <= 20);
    assert.ok(r1.answer < r2.answer && r2.answer < r3.answer);
  });

  it('CT04 - garante lacuna única, progressão aritmética de passo +1 e alternativas únicas nas sequências', () => {
    const fases = ['sequencia-1-5', 'sequencia-1-10', 'sequencia-1-20'];
    for (const faseId of fases) {
      for (let round = 0; round < 3; round += 1) {
        const cfg = getSequenceConfig(faseId, '', round);
        assert.equal(cfg.seq.length, 5);

        const nullCount = cfg.seq.filter((item) => item === null).length;
        assert.equal(nullCount, 1);

        const filled = cfg.seq.map((item) => (item === null ? cfg.answer : item));
        for (let i = 1; i < filled.length; i += 1) {
          assert.equal(filled[i] - filled[i - 1], 1);
        }

        assert.equal(cfg.options.length, 4);
        assert.equal(new Set(cfg.options).size, 4);
        assert.ok(cfg.options.includes(cfg.answer));
      }
    }
  });

  it('CT05 - gera ordenação estritamente crescente no Nível 1 e decrescente no Nível 2 da Minhoquinha', () => {
    assert.equal(isMinhocaPhase('minhoca-crescente'), true);
    assert.equal(isMinhocaPhase('minhoca-decrescente'), true);
    assert.equal(isMinhocaPhase('sequencia-1-5'), false);

    for (let seed = 1; seed <= 6; seed += 1) {
      for (let round = 0; round < 6; round += 1) {
        const asc = getMinhocaTargetSequence('minhoca-crescente', round, seed);
        const desc = getMinhocaTargetSequence('minhoca-decrescente', round, seed);

        assert.equal(asc.length, 4);
        assert.equal(desc.length, 4);

        for (let i = 1; i < 4; i += 1) {
          assert.ok(asc[i - 1] < asc[i], `Esperava ordem crescente: ${asc.join(',')}`);
          assert.ok(desc[i - 1] > desc[i], `Esperava ordem decrescente: ${desc.join(',')}`);
        }
      }
    }
  });

  it('CT06 - alterna representações visuais (numeral, bolinhas, linhas) e decompõe barrinhas na Minhoquinha', () => {
    assert.equal(getMinhocaRoundKind(0), 'numeral');
    assert.equal(getMinhocaRoundKind(1), 'bolinhas');
    assert.equal(getMinhocaRoundKind(2), 'linhas');
    assert.equal(getMinhocaRoundKind(3), 'numeral');

    for (let v = 1; v <= 6; v += 1) {
      const rows = getBarRows(v);
      const sum = rows.reduce((acc, n) => acc + n, 0);
      assert.equal(sum, v);
      assert.ok(rows.every((n) => n >= 1 && n <= 4));
    }
    assert.deepEqual(getBarRows(0), [1]);
    assert.deepEqual(getBarRows(99), [3, 3]);

    assert.equal(describeWormCard('numeral', 4), 'número 4');
    assert.equal(describeWormCard('bolinhas', 1), '1 bolinha');
    assert.equal(describeWormCard('bolinhas', 3), '3 bolinhas');
    assert.equal(describeWormCard('linhas', 1), '1 barrinha');
    assert.equal(describeWormCard('linhas', 5), '5 barrinhas');
  });

  it('CT07 - diferencia contagem apoiada (Nível 1) de contagem autônoma (Nível 2) e subetapa 11-20 no Ten-Frame', () => {
    const n1Simple = getTenFrameRoundConfig('estrelas-nivel-1', '1 a 10', 0, 1);
    assert.equal(n1Simple.level, 1);
    assert.equal(n1Simple.showNumbers, true);
    assert.equal(n1Simple.useDoubleFrame, false);
    assert.ok(n1Simple.target >= 1 && n1Simple.target <= 10);

    const n2Double = getTenFrameRoundConfig('estrelas-nivel-2', '11 a 20', 1, 2);
    assert.equal(n2Double.level, 2);
    assert.equal(n2Double.showNumbers, false);
    assert.equal(n2Double.useDoubleFrame, true);
    assert.ok(n2Double.target >= 11 && n2Double.target <= 20);
  });

  it('CT08 - restringe distratores à faixa ativa e mantém a resposta entre as 3 primeiras cartas no Ten-Frame', () => {
    const ranges: [number, number][] = [
      [1, 10],
      [11, 20]
    ];

    for (const [minVal, maxVal] of ranges) {
      for (let target = minVal; target <= maxVal; target += 1) {
        for (let seed = 1; seed <= 8; seed += 1) {
          const cards = buildTenFrameOptions(target, minVal, maxVal, seed);
          assert.equal(cards.length, 4);

          const values = cards.map((c) => c.value);
          assert.equal(new Set(values).size, 4);
          assert.ok(values.every((v) => v >= minVal && v <= maxVal));

          const targetIndex = values.indexOf(target);
          assert.ok(
            targetIndex >= 0 && targetIndex <= 2,
            `Esperava resposta ${target} entre os 3 primeiros slots, mas veio no índice ${targetIndex}`
          );
        }
      }
    }
  });

  it('CT09 - aumenta progressivamente as categorias de animais (1, 2 e 3 espécies) e formata instruções na Casinha', () => {
    const c1 = getCasinhaRoundConfig('casinha-nivel-1', 0);
    const c2 = getCasinhaRoundConfig('casinha-nivel-2', 0);
    const c3 = getCasinhaRoundConfig('casinha-nivel-3', 0);

    assert.deepEqual(c1.animals, ['dog']);
    assert.deepEqual(c2.animals, ['dog', 'cat']);
    assert.deepEqual(c3.animals, ['dog', 'cat', 'chicken']);

    assert.equal(c1.targets.cat, 0);
    assert.equal(c1.targets.chicken, 0);
    assert.ok(c2.targets.dog > 0 && c2.targets.cat > 0 && c2.targets.chicken === 0);
    assert.ok(c3.targets.dog > 0 && c3.targets.cat > 0 && c3.targets.chicken > 0);

    assert.equal(formatAnimalQuantity('cat', 1), '1 gato');
    assert.equal(formatAnimalQuantity('dog', 2), '2 cachorros');
    assert.equal(
      getCasinhaInstruction('casinha-nivel-1', 0),
      'Coloque 2 cachorros na casinha'
    );
    assert.equal(
      getCasinhaInstruction('casinha-nivel-2', 0),
      'Coloque 2 cachorros e 1 gato na casinha'
    );
    assert.equal(
      getCasinhaInstruction('casinha-nivel-3', 0),
      'Coloque 2 cachorros, 1 gato e 1 galinha na casinha'
    );
  });
});

describe('1.2.1 Módulo de Conteúdo Pedagógico — Biblioteca de Operações Básicas', () => {
  it('CT10 - valida a exatidão aritmética de todas as questões de Adição, Subtração, Multiplicação e Divisão', () => {
    const subetapas = ['Adição', 'Subtração', 'Multiplicação', 'Divisão'];
    for (const nome of subetapas) {
      const lista = OPERATIONS_PROBLEMS[nome];
      assert.ok(Array.isArray(lista) && lista.length >= 3);

      for (const prob of lista) {
        if (nome === 'Adição') {
          assert.equal(prob.op, '+');
          assert.equal(prob.a + prob.b, prob.ans);
        } else if (nome === 'Subtração') {
          assert.equal(prob.op, '−');
          assert.ok(prob.a >= prob.b);
          assert.equal(prob.a - prob.b, prob.ans);
        } else if (nome === 'Multiplicação') {
          assert.equal(prob.op, '×');
          assert.equal(prob.a * prob.b, prob.ans);
        } else if (nome === 'Divisão') {
          assert.equal(prob.op, '÷');
          assert.notEqual(prob.b, 0);
          assert.equal(prob.a % prob.b, 0);
          assert.equal(prob.a / prob.b, prob.ans);
        }

        assert.equal(prob.opts.length, 4);
        assert.equal(new Set(prob.opts).size, 4);
        assert.ok(prob.opts.includes(prob.ans));
      }
    }
  });

  it('CT11 - progride os modos visuais do numérico ao simbólico ao longo dos 4 níveis de operações', () => {
    assert.equal(getOperationLevel('operacoes-nivel-1'), 1);
    assert.equal(getOperationLevel('operacoes-nivel-2'), 2);
    assert.equal(getOperationLevel('operacoes-nivel-3'), 3);
    assert.equal(getOperationLevel('operacoes-nivel-4'), 4);
    assert.equal(getOperationLevel(undefined), 1);

    assert.deepEqual(getOperationVisualModes('operacoes-nivel-1', 0), {
      level: 1,
      leftMode: 'number',
      rightMode: 'number',
      answerMode: 'number'
    });

    assert.deepEqual(getOperationVisualModes('operacoes-nivel-2', 0), {
      level: 2,
      leftMode: 'number',
      rightMode: 'symbol',
      answerMode: 'number'
    });
    assert.deepEqual(getOperationVisualModes('operacoes-nivel-2', 1), {
      level: 2,
      leftMode: 'symbol',
      rightMode: 'number',
      answerMode: 'number'
    });

    assert.deepEqual(getOperationVisualModes('operacoes-nivel-3', 0), {
      level: 3,
      leftMode: 'symbol',
      rightMode: 'symbol',
      answerMode: 'number'
    });

    assert.deepEqual(getOperationVisualModes('operacoes-nivel-4', 0), {
      level: 4,
      leftMode: 'symbol',
      rightMode: 'symbol',
      answerMode: 'symbol'
    });
  });

  it('CT12 - posiciona a resposta correta entre as 3 primeiras cartas e emite feedback não punitivo nas operações', () => {
    const customProblem = { a: 3, op: '+', b: 4, ans: 7, opts: [4, 5, 6, 7] };
    const cards = buildOperationOptionCards(2, 0, customProblem);

    assert.equal(cards.length, 4);
    const values = cards.map((c) => c.value);
    assert.equal(new Set(values).size, 4);
    const ansIdx = values.indexOf(7);
    assert.ok(ansIdx >= 0 && ansIdx <= 2);

    const fallbackProblem = getOperationProblem('SubetapaInexistente', 0);
    assert.equal(fallbackProblem.op, '+');

    const hit = evaluateOperationAnswer(customProblem, 7);
    assert.deepEqual(hit, { isSolved: true, hint: '' });

    const miss = evaluateOperationAnswer(customProblem, 5);
    assert.equal(miss.isSolved, false);
    assert.ok(miss.hint.length > 0);
  });
});

describe('1.2.1 Módulo de Conteúdo Pedagógico — Biblioteca de Geometria (2D e 3D)', () => {
  it('CT13 - percorre todas as figuras planas 2D e fornece dica geométrica específica sem punição ao errar', () => {
    assert.equal(FLAT_SHAPES.length, 4);
    assert.equal(FLAT_ROUND_ORDER.length, 4);

    const visitedIds = [0, 1, 2, 3].map((round) => getFlatShapeForRound(round).id);
    assert.deepEqual(visitedIds, ['circulo', 'triangulo', 'retangulo', 'quadrado']);
    assert.equal(getFlatShapeForRound(4).id, 'circulo');

    const triangulo = getFlatShapeForRound(1);
    assert.equal(triangulo.sidesLabel, '3 lados');
    assert.equal(triangulo.cornersLabel, '3 cantos');

    assert.deepEqual(evaluateFlatShapeSelection(triangulo, 'triangulo'), {
      isSolved: true,
      hint: ''
    });

    const wrongAttempt = evaluateFlatShapeSelection(triangulo, 'quadrado');
    assert.equal(wrongAttempt.isSolved, false);
    assert.equal(wrongAttempt.hint, triangulo.hint);
  });

  it('CT14 - valida faces, arestas e vértices dos sólidos 3D e a Relação de Euler (V - A + F = 2) nos poliedros', () => {
    assert.equal(GEOMETRY_SOLIDS.length, 5);

    const convexPolyhedra = GEOMETRY_SOLIDS.filter((s) => s.isConvexPolyhedron);
    assert.equal(convexPolyhedra.length, 4);

    for (const solid of convexPolyhedra) {
      const eulerCharacteristic = solid.vertices - solid.edges + solid.faces;
      assert.equal(
        eulerCharacteristic,
        2,
        `Falha na Relação de Euler para ${solid.label}: V=${solid.vertices}, A=${solid.edges}, F=${solid.faces}`
      );
    }

    const cone = GEOMETRY_SOLIDS.find((s) => s.kind === 'cone');
    assert.ok(cone);
    assert.equal(cone.isConvexPolyhedron, false);
    assert.deepEqual(
      { faces: cone.faces, edges: cone.edges, vertices: cone.vertices },
      { faces: 2, edges: 1, vertices: 1 }
    );

    assert.equal(getGeometrySolidForRound(0).kind, 'cubo');
    assert.equal(getGeometrySolidForRound(5).kind, 'cubo');
  });

  it('CT15 - normaliza continuamente o controle de planificação 3D entre 0 e 1 sem erros em valores extremos', () => {
    assert.equal(normalizeUnfoldSliderValue(0), 0);
    assert.equal(normalizeUnfoldSliderValue(50), 0.5);
    assert.equal(normalizeUnfoldSliderValue(100), 1);
    assert.equal(normalizeUnfoldSliderValue(-25), 0);
    assert.equal(normalizeUnfoldSliderValue(180), 1);
    assert.equal(normalizeUnfoldSliderValue(Number.NaN), 0);
    assert.equal(normalizeUnfoldSliderValue(Number.POSITIVE_INFINITY), 0);
  });
});
