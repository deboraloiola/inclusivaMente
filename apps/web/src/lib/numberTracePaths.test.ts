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

  it('gera 4 numeros unicos de 1 algarismo e varia entre sessoes no nivel 1', () => {
    const sets = new Set<string>();
    for (let seed = 1; seed <= 10; seed += 1) {
      const targets = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-1', r, seed));
      assert.equal(new Set(targets).size, 4);
      for (const n of targets) {
        assert.ok(n >= 1 && n <= 9);
      }
      sets.add(targets.join(','));
    }
    assert.ok(sets.size >= 5);
  });

  it('gera numeros bem variados de dois algarismos no nivel 2', () => {
    const sets = new Set<string>();
    for (let seed = 1; seed <= 10; seed += 1) {
      const targets = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-2', r, seed));
      assert.equal(new Set(targets).size, 4);
      for (const n of targets) {
        assert.ok(n >= 10 && n <= 99);
      }
      sets.add(targets.join(','));
    }
    assert.ok(sets.size >= 5);
  });

  it('inicia o digito 4 pelas pontas (direita e perna de baixo), nunca por quinas', () => {
    let foundFour = false;
    for (let seed = 1; seed <= 40 && !foundFour; seed += 1) {
      for (let round = 0; round < 4; round += 1) {
        const ex = buildNumberTraceExercise('numeros-tracar-1', round, seed);
        if (ex.value === 4) {
          foundFour = true;
          const strokes = ex.digits[0].strokes;
          assert.equal(strokes.length, 2);
          assert.deepEqual(
            { x: Math.round(strokes[0].dots[0].x), y: Math.round(strokes[0].dots[0].y) },
            { x: 94, y: 98 }
          );
          assert.deepEqual(
            { x: Math.round(strokes[1].dots[0].x), y: Math.round(strokes[1].dots[0].y) },
            { x: 76, y: 136 }
          );
          break;
        }
      }
    }
    assert.equal(foundFour, true);
  });

  it('constroi tracos e pontos-guia validos para dois digitos', () => {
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
