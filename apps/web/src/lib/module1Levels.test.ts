import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildModule1Exercise,
  getCanonicalDotRows,
  getCanonicalLineRows,
  getLevelForRound,
  getModule1TotalRounds,
  isCardMatchForSlot
} from './module1Levels.ts';

describe('module1Levels progression', () => {
  it('executa 2 exercicios nos niveis 1-5, 4 no nivel 6 e 3 no nivel 7', () => {
    assert.equal(getModule1TotalRounds('numeros-bolinhas'), 6);
    assert.equal(getModule1TotalRounds('numeros-combinacoes'), 11);

    assert.deepEqual(getLevelForRound('numeros-bolinhas', 0), { level: 1, exerciseInLevel: 1, totalInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 1), { level: 1, exerciseInLevel: 2, totalInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 2), { level: 2, exerciseInLevel: 1, totalInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 5), { level: 3, exerciseInLevel: 2, totalInLevel: 2 });

    assert.deepEqual(getLevelForRound('numeros-combinacoes', 0), { level: 4, exerciseInLevel: 1, totalInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 2), { level: 5, exerciseInLevel: 1, totalInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 4), { level: 6, exerciseInLevel: 1, totalInLevel: 4 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 7), { level: 6, exerciseInLevel: 4, totalInLevel: 4 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 8), { level: 7, exerciseInLevel: 1, totalInLevel: 3 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 10), { level: 7, exerciseInLevel: 3, totalInLevel: 3 });
  });

  it('suporta as 7 fases individuais no configurador com suas repeticoes exatas', () => {
    assert.equal(getModule1TotalRounds('numeros-nivel-1'), 2);
    assert.equal(getModule1TotalRounds('numeros-nivel-2'), 2);
    assert.equal(getModule1TotalRounds('numeros-nivel-3'), 2);
    assert.equal(getModule1TotalRounds('numeros-nivel-4'), 2);
    assert.equal(getModule1TotalRounds('numeros-nivel-5'), 2);
    assert.equal(getModule1TotalRounds('numeros-nivel-6'), 4);
    assert.equal(getModule1TotalRounds('numeros-nivel-7'), 3);

    const n6 = buildModule1Exercise('numeros-nivel-6', 3, 1);
    assert.equal(n6.level, 6);
    assert.equal(n6.exerciseInLevel, 4);
    assert.equal(n6.totalInLevel, 4);

    const n7 = buildModule1Exercise('numeros-nivel-7', 2, 1);
    assert.equal(n7.level, 7);
    assert.equal(n7.exerciseInLevel, 3);
    assert.equal(n7.totalInLevel, 3);
  });

  it('garante disposicao canonica consistente de bolinhas e linhas para 1 a 10', () => {
    for (let value = 1; value <= 10; value += 1) {
      const dotSum = getCanonicalDotRows(value).reduce((a, b) => a + b, 0);
      const lineSum = getCanonicalLineRows(value).reduce((a, b) => a + b, 0);
      assert.equal(dotSum, value);
      assert.equal(lineSum, value);
    }
    assert.deepEqual(getCanonicalDotRows(4), [2, 2]);
  });

  it('gera nivel 7 com equivalencia cruzada avancada e 2 distratores', () => {
    const l7a = buildModule1Exercise('numeros-nivel-7', 0, 1);
    const l7b = buildModule1Exercise('numeros-nivel-7', 1, 1);
    const l7c = buildModule1Exercise('numeros-nivel-7', 2, 1);

    assert.equal(l7a.level, 7);
    assert.equal(l7a.totalInLevel, 3);
    assert.equal(l7a.slots.length, 4);
    assert.equal(l7a.cards.filter((c) => c.isDistractor).length, 2);
    assert.ok(l7a.slots.every((s) => s.targetKind !== s.expectedCardKind));
    assert.notDeepEqual(
      l7a.slots.map((s) => s.targetValue),
      l7b.slots.map((s) => s.targetValue)
    );
    assert.notDeepEqual(
      l7b.slots.map((s) => s.targetValue),
      l7c.slots.map((s) => s.targetValue)
    );
  });

  it('aceita equivalencia de quantidade no nivel 5 e garante distratores sem colisao', () => {
    const l5b = buildModule1Exercise('numeros-nivel-5', 1, 1);
    const linhasTresSlot = l5b.slots.find((s) => s.targetKind === 'linhas' && s.targetValue === 3);
    const palavraTresCard = l5b.cards.find((c) => c.kind === 'palavra' && c.value === 3);
    assert.ok(linhasTresSlot);
    assert.ok(palavraTresCard);
    assert.equal(isCardMatchForSlot(linhasTresSlot, palavraTresCard), true);

    for (let nivel = 1; nivel <= 7; nivel += 1) {
      const faseId = `numeros-nivel-${nivel}`;
      const total = getModule1TotalRounds(faseId);
      for (let seed = 1; seed <= 4; seed += 1) {
        for (let round = 0; round < total; round += 1) {
          const ex = buildModule1Exercise(faseId, round, seed);
          const slotValues = new Set(ex.slots.map((s) => s.targetValue));
          for (const card of ex.cards.filter((c) => c.isDistractor)) {
            assert.equal(slotValues.has(card.value), false);
          }
        }
      }
    }
  });
});
