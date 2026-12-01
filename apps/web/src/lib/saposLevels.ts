export type AnimalKind = 'frog' | 'cat' | 'dog' | 'dino';
export type SaposLevel = 1 | 2 | 3 | 4;

export interface AnimalMeta {
  kind: AnimalKind;
  image: string;
  singular: string;
  plural: string;
}

export const ANIMAL_META: Record<AnimalKind, AnimalMeta> = {
  frog: {
    kind: 'frog',
    image: '/images/animals/frog.png',
    singular: 'sapo',
    plural: 'sapos'
  },
  cat: {
    kind: 'cat',
    image: '/images/animals/cat.png',
    singular: 'gato',
    plural: 'gatos'
  },
  dog: {
    kind: 'dog',
    image: '/images/animals/dog.png',
    singular: 'cachorro',
    plural: 'cachorros'
  },
  dino: {
    kind: 'dino',
    image: '/images/animals/dino.png',
    singular: 'dinossauro',
    plural: 'dinossauros'
  }
};

export interface SaposSlotSpec {
  id: string;
  animal: AnimalKind;
  expectedCount: number;
  label: string;
}

export interface SaposNumberCard {
  id: string;
  value: number;
  isDistractor: boolean;
}

export interface SaposExercise {
  level: SaposLevel;
  exerciseInLevel: number;
  totalInLevel: number;
  introQuestion: string;
  slots: SaposSlotSpec[];
  animalRows: AnimalKind[][];
  cards: SaposNumberCard[];
}

interface RawSaposVariation {
  counts: { animal: AnimalKind; count: number }[];
  distractors: number[];
}

const SAPOS_VARIATIONS: Record<SaposLevel, RawSaposVariation[]> = {
  1: [
    { counts: [{ animal: 'frog', count: 5 }], distractors: [3, 4, 6] },
    { counts: [{ animal: 'frog', count: 3 }], distractors: [2, 4, 5] },
    { counts: [{ animal: 'frog', count: 7 }], distractors: [5, 6, 8] },
    { counts: [{ animal: 'frog', count: 4 }], distractors: [2, 3, 6] }
  ],
  2: [
    {
      counts: [
        { animal: 'frog', count: 4 },
        { animal: 'cat', count: 1 }
      ],
      distractors: [2, 5]
    },
    {
      counts: [
        { animal: 'frog', count: 5 },
        { animal: 'cat', count: 1 }
      ],
      distractors: [3, 6]
    },
    {
      counts: [
        { animal: 'frog', count: 3 },
        { animal: 'cat', count: 1 }
      ],
      distractors: [2, 4]
    },
    {
      counts: [
        { animal: 'frog', count: 6 },
        { animal: 'cat', count: 1 }
      ],
      distractors: [4, 7]
    }
  ],
  3: [
    {
      counts: [
        { animal: 'frog', count: 3 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 1 }
      ],
      distractors: [4, 5]
    },
    {
      counts: [
        { animal: 'frog', count: 5 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 1 }
      ],
      distractors: [3, 6]
    },
    {
      counts: [
        { animal: 'frog', count: 4 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 1 }
      ],
      distractors: [3, 5]
    },
    {
      counts: [
        { animal: 'frog', count: 4 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 3 }
      ],
      distractors: [1, 5]
    }
  ],
  4: [
    {
      counts: [
        { animal: 'frog', count: 3 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 2 },
        { animal: 'dino', count: 1 }
      ],
      distractors: [4, 5]
    },
    {
      counts: [
        { animal: 'frog', count: 4 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 3 },
        { animal: 'dino', count: 1 }
      ],
      distractors: [5, 6]
    },
    {
      counts: [
        { animal: 'frog', count: 5 },
        { animal: 'cat', count: 2 },
        { animal: 'dog', count: 1 },
        { animal: 'dino', count: 1 }
      ],
      distractors: [3, 4]
    },
    {
      counts: [
        { animal: 'frog', count: 3 },
        { animal: 'cat', count: 3 },
        { animal: 'dog', count: 2 },
        { animal: 'dino', count: 1 }
      ],
      distractors: [4, 5]
    }
  ]
};

const INTRO_QUESTIONS: Record<SaposLevel, string> = {
  1: 'Quantos sapos você vê?',
  2: 'Quantos sapos e gatos você vê?',
  3: 'Quantos sapos, gatos e cachorros você vê?',
  4: 'Quantos animais você vê?'
};

const PHASE_TO_LEVEL: Record<string, SaposLevel> = {
  'sapos-nivel-1': 1,
  'sapos-nivel-2': 2,
  'sapos-nivel-3': 3,
  'sapos-nivel-4': 4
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

function splitIntoRows(animals: AnimalKind[]): AnimalKind[][] {
  const total = animals.length;
  if (total <= 3) return [animals];
  if (total === 4) return [animals.slice(0, 2), animals.slice(2)];
  if (total === 7) return [animals.slice(0, 3), animals.slice(3, 5), animals.slice(5)];
  if (total === 10) {
    return [animals.slice(0, 3), animals.slice(3, 6), animals.slice(6, 8), animals.slice(8)];
  }
  const rows: AnimalKind[][] = [];
  for (let i = 0; i < total; i += 3) {
    rows.push(animals.slice(i, i + 3));
  }
  return rows;
}

export function isSaposPhase(faseId: string): boolean {
  return faseId === 'sapos-contagem' || faseId in PHASE_TO_LEVEL;
}

export function getSaposTotalRounds(faseId: string): number {
  if (faseId in PHASE_TO_LEVEL) return 2;
  return 2;
}

export function buildSaposExercise(
  faseId: string,
  round: number,
  sessionSeed = 1
): SaposExercise {
  const level: SaposLevel = PHASE_TO_LEVEL[faseId] ?? 1;
  const totalInLevel = getSaposTotalRounds(faseId);
  const exerciseInLevel = Math.min(totalInLevel, Math.max(1, round + 1));
  const pool = SAPOS_VARIATIONS[level];
  const baseIndex = Math.abs(sessionSeed - 1) % pool.length;
  const variationIndex = (baseIndex + (exerciseInLevel - 1)) % pool.length;
  const variation = pool[variationIndex];

  const slots: SaposSlotSpec[] = variation.counts.map((item, idx) => {
    const meta = ANIMAL_META[item.animal];
    return {
      id: `sapos-slot-${level}-${exerciseInLevel}-${idx}`,
      animal: item.animal,
      expectedCount: item.count,
      label: item.count === 1 ? meta.singular : meta.plural
    };
  });

  const flatAnimals: AnimalKind[] = [];
  for (const item of variation.counts) {
    for (let i = 0; i < item.count; i += 1) {
      flatAnimals.push(item.animal);
    }
  }

  const orderedAnimals =
    level === 1
      ? flatAnimals
      : seededShuffle(flatAnimals, level * 101 + exerciseInLevel * 43 + sessionSeed * 19);

  const animalRows = splitIntoRows(orderedAnimals);

  const requiredCards: SaposNumberCard[] = variation.counts.map((item, idx) => ({
    id: `sapos-card-${level}-${exerciseInLevel}-${idx}`,
    value: item.count,
    isDistractor: false
  }));

  const distractorCards: SaposNumberCard[] = variation.distractors.map((value, idx) => ({
    id: `sapos-dist-${level}-${exerciseInLevel}-${idx}`,
    value,
    isDistractor: true
  }));

  const shuffleSeed = level * 73 + exerciseInLevel * 29 + sessionSeed * 13;
  const cards = seededShuffle([...requiredCards, ...distractorCards], shuffleSeed);

  const frogCard = requiredCards[0];
  if (frogCard && cards.length >= 3) {
    const frogIdx = cards.findIndex((c) => c.id === frogCard.id);
    if (frogIdx > 2) {
      const targetPos = shuffleSeed % 3;
      const tmp = cards[targetPos];
      cards[targetPos] = cards[frogIdx];
      cards[frogIdx] = tmp;
    }
  }

  return {
    level,
    exerciseInLevel,
    totalInLevel,
    introQuestion: INTRO_QUESTIONS[level],
    slots,
    animalRows,
    cards
  };
}
