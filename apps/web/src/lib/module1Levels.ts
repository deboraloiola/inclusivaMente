export type RepresentationKind = 'numeral' | 'bolinhas' | 'linhas' | 'palavra';
export type Module1Level = 1 | 2 | 3 | 4 | 5 | 6 | 7;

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
  level: Module1Level;
  exerciseInLevel: number;
  totalInLevel: number;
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

const CANONICAL_DOT_ROWS: Record<number, number[]> = {
  1: [1],
  2: [2],
  3: [3],
  4: [2, 2],
  5: [2, 1, 2],
  6: [3, 3],
  7: [3, 1, 3],
  8: [3, 2, 3],
  9: [3, 3, 3]
};

const CANONICAL_LINE_ROWS: Record<number, number[]> = {
  1: [1],
  2: [2],
  3: [3],
  4: [4]
};

export function getCanonicalDotRows(value: number): number[] {
  const clamped = Math.max(1, Math.min(9, Math.round(value)));
  return CANONICAL_DOT_ROWS[clamped] ?? [1];
}

export function getCanonicalLineRows(value: number): number[] {
  const clamped = Math.max(1, Math.min(4, Math.round(value)));
  return CANONICAL_LINE_ROWS[clamped] ?? [1];
}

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

const LEVEL_REPETITIONS: Record<Module1Level, number> = {
  1: 2,
  2: 2,
  3: 2,
  4: 2,
  5: 2,
  6: 4,
  7: 3
};

const LEVEL_VARIATIONS: Record<Module1Level, RawVariation[]> = {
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
        { targetKind: 'linhas', targetValue: 4 },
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
        { targetKind: 'linhas', targetValue: 3 },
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
        { targetKind: 'bolinhas', targetValue: 4, cardKind: 'linhas', cardValue: 4 },
        { targetKind: 'numeral', targetValue: 1, cardKind: 'bolinhas', cardValue: 1 },
        { targetKind: 'bolinhas', targetValue: 6, cardKind: 'numeral', cardValue: 6 }
      ],
      distractors: [{ kind: 'bolinhas', value: 5 }]
    },
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 4, cardKind: 'numeral', cardValue: 4 },
        { targetKind: 'bolinhas', targetValue: 2, cardKind: 'linhas', cardValue: 2 },
        { targetKind: 'numeral', targetValue: 7, cardKind: 'bolinhas', cardValue: 7 },
        { targetKind: 'bolinhas', targetValue: 5, cardKind: 'numeral', cardValue: 5 }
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
      distractors: [{ kind: 'numeral', value: 9 }]
    }
  ],
  7: [
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 4, cardKind: 'linhas', cardValue: 4 },
        { targetKind: 'numeral', targetValue: 7, cardKind: 'bolinhas', cardValue: 7 },
        { targetKind: 'bolinhas', targetValue: 6, cardKind: 'palavra', cardValue: 6 },
        { targetKind: 'numeral', targetValue: 8, cardKind: 'palavra', cardValue: 8 }
      ],
      distractors: [
        { kind: 'bolinhas', value: 5 },
        { kind: 'palavra', value: 9 }
      ]
    },
    {
      pairs: [
        { targetKind: 'bolinhas', targetValue: 6, cardKind: 'palavra', cardValue: 6 },
        { targetKind: 'palavra', targetValue: 8, cardKind: 'bolinhas', cardValue: 8 },
        { targetKind: 'bolinhas', targetValue: 9, cardKind: 'numeral', cardValue: 9 },
        { targetKind: 'numeral', targetValue: 7, cardKind: 'palavra', cardValue: 7 }
      ],
      distractors: [
        { kind: 'linhas', value: 4 },
        { kind: 'numeral', value: 5 }
      ]
    },
    {
      pairs: [
        { targetKind: 'bolinhas', targetValue: 9, cardKind: 'palavra', cardValue: 9 },
        { targetKind: 'palavra', targetValue: 7, cardKind: 'bolinhas', cardValue: 7 },
        { targetKind: 'numeral', targetValue: 8, cardKind: 'bolinhas', cardValue: 8 },
        { targetKind: 'linhas', targetValue: 3, cardKind: 'bolinhas', cardValue: 3 }
      ],
      distractors: [
        { kind: 'palavra', value: 6 },
        { kind: 'linhas', value: 4 }
      ]
    },
    {
      pairs: [
        { targetKind: 'palavra', targetValue: 9, cardKind: 'bolinhas', cardValue: 9 },
        { targetKind: 'bolinhas', targetValue: 7, cardKind: 'palavra', cardValue: 7 },
        { targetKind: 'linhas', targetValue: 4, cardKind: 'numeral', cardValue: 4 },
        { targetKind: 'numeral', targetValue: 6, cardKind: 'bolinhas', cardValue: 6 }
      ],
      distractors: [
        { kind: 'bolinhas', value: 8 },
        { kind: 'palavra', value: 5 }
      ]
    }
  ]
};

const LEVEL_PROMPTS: Record<Module1Level, string> = {
  1: 'Arraste cada número para o espaço igual',
  2: 'Arraste cada número e as bolinhas para o espaço igual',
  3: 'Combine os números e as bolinhas no espaço igual',
  4: 'Combine números, bolinhas e linhas no espaço igual',
  5: 'Combine números, bolinhas, linhas e palavras',
  6: 'Combine as peças que mostram a mesma quantidade',
  7: 'Desafio avançado: combine as quantidades equivalentes'
};

const SINGLE_LEVEL_PHASE_MAP: Record<string, Module1Level> = {
  'numeros-nivel-1': 1,
  'numeros-nivel-2': 2,
  'numeros-nivel-3': 3,
  'numeros-nivel-4': 4,
  'numeros-nivel-5': 5,
  'numeros-nivel-6': 6,
  'numeros-nivel-7': 7
};

function getPhaseLevels(faseId: string): Module1Level[] {
  const single = SINGLE_LEVEL_PHASE_MAP[faseId];
  if (single) return [single];
  if (faseId === 'numeros-bolinhas') return [1, 2, 3];
  if (faseId === 'numeros-combinacoes') return [4, 5, 6, 7];
  return [1, 2, 3, 4, 5, 6, 7];
}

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
  return getPhaseLevels(faseId).reduce((sum, lvl) => sum + LEVEL_REPETITIONS[lvl], 0);
}

export function getLevelForRound(
  faseId: string,
  round: number
): { level: Module1Level; exerciseInLevel: number; totalInLevel: number } {
  const levels = getPhaseLevels(faseId);
  let remaining = Math.max(0, round);

  for (const level of levels) {
    const reps = LEVEL_REPETITIONS[level];
    if (remaining < reps) {
      return {
        level,
        exerciseInLevel: remaining + 1,
        totalInLevel: reps
      };
    }
    remaining -= reps;
  }

  const lastLevel = levels[levels.length - 1];
  const lastReps = LEVEL_REPETITIONS[lastLevel];
  return {
    level: lastLevel,
    exerciseInLevel: lastReps,
    totalInLevel: lastReps
  };
}

export function buildModule1Exercise(
  faseId: string,
  round: number,
  sessionSeed = 1
): Module1Exercise {
  const { level, exerciseInLevel, totalInLevel } = getLevelForRound(faseId, round);
  const pool = LEVEL_VARIATIONS[level];
  const baseIndex = Math.abs(sessionSeed - 1) % pool.length;
  const variationIndex = (baseIndex + (exerciseInLevel - 1)) % pool.length;
  const variation = pool[variationIndex];
  const matchMode: 'exact' | 'value' = level >= 6 ? 'value' : 'exact';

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
    totalInLevel,
    slots,
    cards,
    prompt: LEVEL_PROMPTS[level]
  };
}

export function isCardMatchForSlot(slot: Module1SlotSpec, card: Module1CardSpec): boolean {
  return card.value === slot.targetValue;
}
