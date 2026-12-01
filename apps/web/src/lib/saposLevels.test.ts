import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildSaposExercise,
  getSaposTotalRounds,
  isSaposPhase
} from './saposLevels.ts';

describe('saposLevels progression', () => {
  it('reconhece as 4 fases separadas com 2 exercicios cada', () => {
    for (let lvl = 1; lvl <= 4; lvl += 1) {
      const id = `sapos-nivel-${lvl}`;
      assert.equal(isSaposPhase(id), true);
      assert.equal(getSaposTotalRounds(id), 2);
    }
  });

  it('gera progressao correta nos 4 niveis com animais e variacoes distintas', () => {
    const n1a = buildSaposExercise('sapos-nivel-1', 0, 1);
    const n1b = buildSaposExercise('sapos-nivel-1', 1, 1);
    assert.equal(n1a.slots.length, 1);
    assert.equal(n1a.slots[0].animal, 'frog');
    assert.notEqual(n1a.slots[0].expectedCount, n1b.slots[0].expectedCount);
    assert.equal(n1a.introQuestion, 'Quantos sapos você vê?');

    const n2 = buildSaposExercise('sapos-nivel-2', 0, 1);
    assert.deepEqual(
      n2.slots.map((s) => s.animal),
      ['frog', 'cat']
    );

    const n3 = buildSaposExercise('sapos-nivel-3', 0, 1);
    assert.deepEqual(
      n3.slots.map((s) => s.animal),
      ['frog', 'cat', 'dog']
    );
    assert.equal(n3.slots[1].expectedCount, 2);

    const n4 = buildSaposExercise('sapos-nivel-4', 0, 1);
    assert.deepEqual(
      n4.slots.map((s) => s.animal),
      ['frog', 'cat', 'dog', 'dino']
    );
    assert.equal(n4.slots[3].expectedCount, 1);
  });

  it('mantem contagem total de animais nas faixas igual a soma dos slots e maximo de 3 por linha', () => {
    for (let lvl = 1; lvl <= 4; lvl += 1) {
      for (let round = 0; round < 2; round += 1) {
        const ex = buildSaposExercise(`sapos-nivel-${lvl}`, round, 1);
        const totalInRows = ex.animalRows.reduce((sum, row) => sum + row.length, 0);
        const totalExpected = ex.slots.reduce((sum, slot) => sum + slot.expectedCount, 0);
        assert.equal(totalInRows, totalExpected);
        for (const row of ex.animalRows) {
          assert.ok(row.length >= 1 && row.length <= 3);
        }
      }
    }
  });

  it('garante que a resposta dos sapos esteja sempre entre as 3 primeiras cartas', () => {
    for (let lvl = 1; lvl <= 4; lvl += 1) {
      for (let seed = 1; seed <= 8; seed += 1) {
        for (let round = 0; round < 2; round += 1) {
          const ex = buildSaposExercise(`sapos-nivel-${lvl}`, round, seed);
          const frogCount = ex.slots[0].expectedCount;
          const firstThreeValues = ex.cards.slice(0, 3).map((c) => c.value);
          assert.ok(firstThreeValues.includes(frogCount));
        }
      }
    }
  });
});
