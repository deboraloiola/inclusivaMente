import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildModule1Exercise,
  getLevelForRound,
  getModule1TotalRounds,
  isCardMatchForSlot
} from './module1Levels.ts';

describe('module1Levels progression', () => {
  it('executa 2 exercicios por nivel antes de subir de dificuldade', () => {
    assert.equal(getModule1TotalRounds('numeros-bolinhas'), 6);
    assert.equal(getModule1TotalRounds('numeros-combinacoes'), 6);

    assert.deepEqual(getLevelForRound('numeros-bolinhas', 0), { level: 1, exerciseInLevel: 1 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 1), { level: 1, exerciseInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 2), { level: 2, exerciseInLevel: 1 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 3), { level: 2, exerciseInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 4), { level: 3, exerciseInLevel: 1 });
    assert.deepEqual(getLevelForRound('numeros-bolinhas', 5), { level: 3, exerciseInLevel: 2 });

    assert.deepEqual(getLevelForRound('numeros-combinacoes', 0), { level: 4, exerciseInLevel: 1 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 1), { level: 4, exerciseInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 2), { level: 5, exerciseInLevel: 1 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 3), { level: 5, exerciseInLevel: 2 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 4), { level: 6, exerciseInLevel: 1 });
    assert.deepEqual(getLevelForRound('numeros-combinacoes', 5), { level: 6, exerciseInLevel: 2 });
  });

  it('gera variacoes distintas nos 2 exercicios do mesmo nivel respeitando as regras', () => {
    const l1a = buildModule1Exercise('numeros-bolinhas', 0, 1);
    const l1b = buildModule1Exercise('numeros-bolinhas', 1, 1);
    assert.equal(l1a.slots.length, 3);
    assert.equal(l1b.slots.length, 3);
    assert.ok(l1a.slots.every((s) => s.targetKind === 'numeral'));
    assert.notDeepEqual(
      l1a.slots.map((s) => s.targetValue),
      l1b.slots.map((s) => s.targetValue)
    );

    const l3 = buildModule1Exercise('numeros-bolinhas', 4, 1);
    assert.equal(l3.slots.length, 4);
    assert.ok(l3.cards.some((c) => c.isDistractor));

    const l4 = buildModule1Exercise('numeros-combinacoes', 0, 1);
    assert.equal(l4.slots.length, 4);
    assert.ok(l4.slots.some((s) => s.targetKind === 'linhas'));
    assert.ok(l4.slots.some((s) => s.targetKind === 'bolinhas'));
    assert.ok(l4.slots.some((s) => s.targetKind === 'numeral'));

    const l5 = buildModule1Exercise('numeros-combinacoes', 2, 1);
    assert.equal(l5.slots.length, 4);
    assert.ok(l5.slots.some((s) => s.targetKind === 'palavra'));
  });

  it('valida equivalencia cruzada no nivel 6 e rejeita distratores', () => {
    const l6 = buildModule1Exercise('numeros-combinacoes', 4, 1);
    assert.equal(l6.level, 6);
    assert.equal(l6.slots.length, 4);

    const palavraDoisSlot = l6.slots.find(
      (s) => s.targetKind === 'palavra' && s.targetValue === 2
    );
    const numeralDoisCard = l6.cards.find(
      (c) => !c.isDistractor && c.kind === 'numeral' && c.value === 2
    );
    const distractor = l6.cards.find((c) => c.isDistractor);

    assert.ok(palavraDoisSlot);
    assert.ok(numeralDoisCard);
    assert.ok(distractor);
    assert.equal(isCardMatchForSlot(palavraDoisSlot, numeralDoisCard), true);
    assert.equal(isCardMatchForSlot(palavraDoisSlot, distractor), false);
  });
});
