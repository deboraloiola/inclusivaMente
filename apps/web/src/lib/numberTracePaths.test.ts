import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildNumberTraceExercise,
  buildPartialSvgPath,
  getNumberTracingTarget,
  getNumberTracingTotalRounds,
  isNumberTracingPhase
} from './numberTracePaths.ts';

describe('numberTracePaths', () => {
  it('identifica corretamente as fases de desenhar numeros', () => {
    assert.equal(isNumberTracingPhase('numeros-tracar-1'), true);
    assert.equal(isNumberTracingPhase('numeros-tracar-2'), true);
    assert.equal(isNumberTracingPhase('numeros-nivel-1'), false);
    assert.equal(getNumberTracingTotalRounds('numeros-tracar-1'), 4);
    assert.equal(getNumberTracingTotalRounds('numeros-tracar-2'), 4);
  });

  it('gera 1, 2, 3, 4 na primeira sessao do nivel 1', () => {
    const targets = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-1', r, 1));
    assert.deepEqual(targets, [1, 2, 3, 4]);
  });

  it('gera numeros variados de dois algarismos no nivel 2 incluindo 10 e 12', () => {
    const firstSession = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-2', r, 1));
    assert.ok(firstSession.includes(10));
    assert.ok(firstSession.includes(12));
    for (let seed = 1; seed <= 6; seed += 1) {
      const targets = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-2', r, seed));
      const unique = new Set(targets);
      assert.equal(unique.size, 4);
      for (const n of targets) {
        assert.ok(n >= 10 && n <= 99);
      }
    }
  });

  it('constroi tracos e pontos-guia validos para todos os algarismos de 0 a 9 e dois digitos', () => {
    for (let seed = 1; seed <= 6; seed += 1) {
      for (let round = 0; round < 4; round += 1) {
        const ex = buildNumberTraceExercise('numeros-tracar-2', round, seed);
        assert.equal(ex.digits.length, 2);
        assert.ok(ex.totalStrokes >= 2);
        for (const digit of ex.digits) {
          assert.ok(digit.strokes.length >= 1);
          for (const stroke of digit.strokes) {
            assert.ok(stroke.dots.length >= 4);
            assert.ok(stroke.totalLength > 20);
            const halfPath = buildPartialSvgPath(stroke, stroke.totalLength / 2);
            assert.ok(halfPath.startsWith('M '));
          }
        }
      }
    }
  });
});
