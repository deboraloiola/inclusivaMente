export type RepresentationKind = 'numeral' | 'bolinhas' | 'linhas' | 'palavra';

export interface Module1SlotSpec {
  id: string;
  targetKind: RepresentationKind;
  targetValue: number;
  expectedCardKind: RepresentationKind;
  expectedCardValue: number;
  matchMode: 'exact' | 'value';
}

export interface Module1CardSpec {
  id: string;
  kind: RepresentationKind;
  value: number;
  isDistractor: boolean;
}

export interface Module1Exercise {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  exerciseInLevel: 1 | 2;
  slots: Module1SlotSpec[];
  cards: Module1CardSpec[];
  prompt: string;
}

export const MODULE1_WORDS: Record<number, string> = {
  1: 'um',
  2: 'dois',
  3: 'três',
  4: 'quatro',
  5: 'cinco',
  6: 'seis',
  7: 'sete',
  8: 'oito',
  9: 'nove',
  10: 'dez'
};

export const REPRESENTATION_LABELS: Record<RepresentationKind, string> = {
  numeral: 'número',
  bolinhas: 'bolinhas',
  linhas: 'linhas',
  palavra: 'palavra'
};

interface RawPair {
  targetKind: RepresentationKind;
  targetValue: number;
  cardKind?: RepresentationKind;
  cardValue?: number;
}

interface RawVariation {
  pairs: RawPair[];
  distractors: { kind: RepresentationKind; value: number }[];
}

const LEVEL_VARIATIONS: Record<1 | 2 | 3 | 4 | 5 | 6, RawVariation[]> = {
  1: [
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 2 },
        { targetKind: 'numeral', targetValue: 1 },
        { targetKind: 'numeral', targetValue: 3 }
      ],
      distractors: []
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 4 },
        { targetKind: 'numeral', targetValue: 2 },
        { targetKind: 'numeral', targetValue: 5 }
      ],
      distractors: []
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 3 },
        { targetKind: 'numeral', targetValue: 5 },
        { targetKind: 'numeral', targetValue: 1 }
      ],
      distractors: []
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 6 },
        { targetKind: 'numeral', targetValue: 4 },
        { targetKind: 'numeral', targetValue: 2 }
      ],
      distractors: []
    }
  ],
  2: [
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 1 },
        { targetKind: 'bolinhas', targetValue: 2 },
        { targetKind: 'numeral', targetValue: 3 }
      ],
      distractors: [{ kind: 'bolinhas', value: 4 }]
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 2 },
        { targetKind: 'bolinhas', targetValue: 4 },
        { targetKind: 'numeral', targetValue: 5 }
      ],
      distractors: [{ kind: 'numeral', value: 1 }]
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 4 },
        { targetKind: 'bolinhas', targetValue: 3 },
        { targetKind: 'numeral', targetValue: 6 }
      ],
      distractors: [{ kind: 'bolinhas', value: 1 }]
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 3 },
        { targetKind: 'bolinhas', targetValue: 5 },
        { targetKind: 'numeral', targetValue: 2 }
      ],
      distractors: [{ kind: 'numeral', value: 6 }]
    }
  ],
  3: [
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 1 },
        { targetKind: 'bolinhas', targetValue: 2 },
        { targetKind: 'numeral', targetValue: 3 },
        { targetKind: 'bolinhas', targetValue: 3 }
      ],
      distractors: [{ kind: 'numeral', value: 4 }]
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 2 },
        { targetKind: 'bolinhas', targetValue: 4 },
        { targetKind: 'numeral', targetValue: 5 },
        { targetKind: 'bolinhas', targetValue: 5 }
      ],
      distractors: [{ kind: 'bolinhas', value: 1 }]
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 4 },
        { targetKind: 'bolinhas', targetValue: 2 },
        { targetKind: 'numeral', targetValue: 6 },
        { targetKind: 'bolinhas', targetValue: 6 }
      ],
      distractors: [{ kind: 'numeral', value: 3 }]
    },
    {
      pairs: [
        { targetKind: 'numeral', targetValue: 5 },
        { targetKind: 'bolinhas', targetValue: 3 },
        { targetKind: 'numeral', targetValue: 4 },
        { targetKind: 'bolinhas', targetValue: 4 }
      ],
      distractors: [{ kind: 'bolinhas', value: 2 }]
    }
  ],
  4: [
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 2 },
        { targetKind: 'bolinhas', targetValue: 3 },
        { targetKind: 'numeral', targetValue: 1 },
        { targetKind: 'bolinhas', targetValue: 2 }
      ],
      distractors: [{ kind: 'linhas', value: 4 }]
    },
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 3 },
        { targetKind: 'bolinhas', targetValue: 4 },
        { targetKind: 'numeral', targetValue: 5 },
        { targetKind: 'bolinhas', targetValue: 3 }
      ],
      distractors: [{ kind: 'numeral', value: 2 }]
    },
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 4 },
        { targetKind: 'bolinhas', targetValue: 5 },
        { targetKind: 'numeral', targetValue: 2 },
        { targetKind: 'bolinhas', targetValue: 4 }
      ],
      distractors: [{ kind: 'linhas', value: 1 }]
    },
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 5 },
        { targetKind: 'bolinhas', targetValue: 2 },
        { targetKind: 'numeral', targetValue: 6 },
        { targetKind: 'bolinhas', targetValue: 5 }
      ],
      distractors: [{ kind: 'bolinhas', value: 1 }]
    }
  ],
  5: [
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 2 },
        { targetKind: 'bolinhas', targetValue: 3 },
        { targetKind: 'numeral', targetValue: 1 },
        { targetKind: 'palavra', targetValue: 2 }
      ],
      distractors: [{ kind: 'palavra', value: 5 }]
    },
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 3 },
        { targetKind: 'bolinhas', targetValue: 5 },
        { targetKind: 'numeral', targetValue: 4 },
        { targetKind: 'palavra', targetValue: 3 }
      ],
      distractors: [{ kind: 'numeral', value: 7 }]
    },
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 4 },
        { targetKind: 'bolinhas', targetValue: 6 },
        { targetKind: 'numeral', targetValue: 2 },
        { targetKind: 'palavra', targetValue: 5 }
      ],
      distractors: [{ kind: 'linhas', value: 1 }]
    },
    {
      pairs: [
        { targetKind: 'linhas', targetValue: 5 },
        { targetKind: 'bolinhas', targetValue: 4 },
        { targetKind: 'numeral', targetValue: 7 },
        { targetKind: 'palavra', targetValue: 6 }
      ],
      distractors: [{ kind: 'palavra', value: 8 }]
    }
  ],
  6: [
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 2, cardKind: 'numeral', cardValue: 2 },
        { targetKind: 'bolinhas', targetValue: 3, cardKind: 'linhas', cardValue: 3 },
        { targetKind: 'numeral', targetValue: 2, cardKind: 'bolinhas', cardValue: 2 },
        { targetKind: 'linhas', targetValue: 4, cardKind: 'numeral', cardValue: 4 }
      ],
      distractors: [{ kind: 'palavra', value: 5 }]
    },
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 3, cardKind: 'numeral', cardValue: 3 },
        { targetKind: 'bolinhas', targetValue: 5, cardKind: 'linhas', cardValue: 5 },
        { targetKind: 'numeral', targetValue: 1, cardKind: 'bolinhas', cardValue: 1 },
        { targetKind: 'linhas', targetValue: 6, cardKind: 'numeral', cardValue: 6 }
      ],
      distractors: [{ kind: 'bolinhas', value: 4 }]
    },
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 4, cardKind: 'numeral', cardValue: 4 },
        { targetKind: 'bolinhas', targetValue: 2, cardKind: 'linhas', cardValue: 2 },
        { targetKind: 'numeral', targetValue: 7, cardKind: 'bolinhas', cardValue: 7 },
        { targetKind: 'linhas', targetValue: 5, cardKind: 'numeral', cardValue: 5 }
      ],
      distractors: [{ kind: 'numeral', value: 9 }]
    },
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 6, cardKind: 'numeral', cardValue: 6 },
        { targetKind: 'bolinhas', targetValue: 4, cardKind: 'linhas', cardValue: 4 },
        { targetKind: 'numeral', targetValue: 8, cardKind: 'bolinhas', cardValue: 8 },
        { targetKind: 'linhas', targetValue: 3, cardKind: 'numeral', cardValue: 3 }
      ],
      distractors: [{ kind: 'linhas', value: 10 }]
    }
  ]
};

const LEVEL_PROMPTS: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: 'Arraste cada número para o espaço igual',
  2: 'Arraste cada número e as bolinhas para o espaço igual',
  3: 'Combine os números e as bolinhas no espaço igual',
  4: 'Combine números, bolinhas e linhas no espaço igual',
  5: 'Combine números, bolinhas, linhas e palavras',
  6: 'Combine as peças que mostram a mesma quantidade'
};

function seededShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function getModule1TotalRounds(faseId: string): number {
  if (faseId === 'numeros-bolinhas') return 6;
  if (faseId === 'numeros-combinacoes') return 6;
  return 12;
}

export function getLevelForRound(
  faseId: string,
  round: number
): { level: 1 | 2 | 3 | 4 | 5 | 6; exerciseInLevel: 1 | 2 } {
  const safeRound = Math.max(0, round);
  const offset = Math.floor(safeRound / 2);
  const exerciseInLevel = ((safeRound % 2) + 1) as 1 | 2;
  const baseLevel = faseId === 'numeros-combinacoes' ? 4 : 1;
  const level = Math.min(6, Math.max(1, baseLevel + offset)) as 1 | 2 | 3 | 4 | 5 | 6;
  return { level, exerciseInLevel };
}

export function buildModule1Exercise(
  faseId: string,
  round: number,
  sessionSeed = 1
): Module1Exercise {
  const { level, exerciseInLevel } = getLevelForRound(faseId, round);
  const pool = LEVEL_VARIATIONS[level];
  const baseIndex = Math.abs(sessionSeed - 1) % pool.length;
  const variationIndex = (baseIndex + (exerciseInLevel - 1)) % pool.length;
  const variation = pool[variationIndex];
  const matchMode: 'exact' | 'value' = level === 6 ? 'value' : 'exact';

  const slots: Module1SlotSpec[] = variation.pairs.map((pair, idx) => ({
    id: `slot-${level}-${exerciseInLevel}-${idx}`,
    targetKind: pair.targetKind,
    targetValue: pair.targetValue,
    expectedCardKind: pair.cardKind ?? pair.targetKind,
    expectedCardValue: pair.cardValue ?? pair.targetValue,
    matchMode
  }));

  const requiredCards: Module1CardSpec[] = variation.pairs.map((pair, idx) => ({
    id: `card-${level}-${exerciseInLevel}-${idx}`,
    kind: pair.cardKind ?? pair.targetKind,
    value: pair.cardValue ?? pair.targetValue,
    isDistractor: false
  }));

  const distractorCards: Module1CardSpec[] = variation.distractors.map((dist, idx) => ({
    id: `dist-${level}-${exerciseInLevel}-${idx}`,
    kind: dist.kind,
    value: dist.value,
    isDistractor: true
  }));

  const shuffleSeed = level * 97 + exerciseInLevel * 31 + sessionSeed * 17;
  const cards = seededShuffle([...requiredCards, ...distractorCards], shuffleSeed);

  return {
    level,
    exerciseInLevel,
    slots,
    cards,
    prompt: LEVEL_PROMPTS[level]
  };
}

export function isCardMatchForSlot(slot: Module1SlotSpec, card: Module1CardSpec): boolean {
  if (slot.matchMode === 'value') {
    return card.value === slot.targetValue;
  }
  return card.kind === slot.targetKind && card.value === slot.targetValue;
}
