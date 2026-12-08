import { MODULOS_CATALOGO, type ModuloCatalogo } from '@inclusivamente/shared';

export const PEDAGOGICAL_CONTENT_MODULE_IDS = [
  'contagem-sequencia',
  'associacao-um-para-um',
  'operacoes',
  'geometria-espacial'
] as const;

export function getPedagogicalContentModules(
  catalogo: ModuloCatalogo[] = MODULOS_CATALOGO
): ModuloCatalogo[] {
  const allowed = new Set<string>(PEDAGOGICAL_CONTENT_MODULE_IDS);
  return catalogo
    .filter((modulo) => allowed.has(modulo.id))
    .sort((a, b) => a.ordem - b.ordem);
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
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

// ============================================================================
// 1. ATIVIDADES DE CONTAGEM E ORDENAÇÃO (NÍVEIS PROGRESSIVOS)
// ============================================================================

export type SequenceRange = '1-5' | '1-10' | '1-20';

export interface SequenceRound {
  seq: (number | null)[];
  answer: number;
  options: number[];
}

export function resolveSequenceRange(
  faseId: string | undefined,
  subetapa: string
): SequenceRange {
  if (faseId === 'sequencia-1-20' || subetapa === '1 a 20') return '1-20';
  if (faseId === 'sequencia-1-10' || subetapa === '1 a 10') return '1-10';
  return '1-5';
}

export function getSequenceConfig(
  faseId: string | undefined,
  subetapa: string,
  round: number
): SequenceRound {
  const range = resolveSequenceRange(faseId, subetapa);
  const safeRound = Math.max(0, round);

  if (range === '1-20') {
    const sets: SequenceRound[] = [
      { seq: [11, 12, null, 14, 15], answer: 13, options: [12, 13, 16, 18] },
      { seq: [16, null, 18, 19, 20], answer: 17, options: [15, 17, 18, 20] },
      { seq: [10, 11, 12, 13, null], answer: 14, options: [14, 15, 16, 12] }
    ];
    return sets[safeRound % sets.length];
  }

  if (range === '1-10') {
    const sets: SequenceRound[] = [
      { seq: [5, 6, null, 8, 9], answer: 7, options: [6, 7, 8, 10] },
      { seq: [4, null, 6, 7, 8], answer: 5, options: [3, 5, 6, 9] },
      { seq: [6, 7, 8, null, 10], answer: 9, options: [7, 9, 8, 10] }
    ];
    return sets[safeRound % sets.length];
  }

  const sets: SequenceRound[] = [
    { seq: [1, 2, null, 4, 5], answer: 3, options: [2, 3, 4, 5] },
    { seq: [1, null, 3, 4, 5], answer: 2, options: [1, 2, 4, 5] },
    { seq: [1, 2, 3, 4, null], answer: 5, options: [2, 5, 3, 4] }
  ];
  return sets[safeRound % sets.length];
}

export type WormCardKind = 'numeral' | 'bolinhas' | 'linhas';

const ASCENDING_WORM_POOLS: Record<WormCardKind, number[][]> = {
  numeral: [
    [1, 2, 3, 4],
    [3, 4, 5, 6],
    [6, 7, 8, 9],
    [2, 4, 6, 8],
    [5, 6, 7, 8]
  ],
  bolinhas: [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [3, 4, 5, 6],
    [1, 3, 5, 7],
    [2, 4, 6, 8]
  ],
  linhas: [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [3, 4, 5, 6]
  ]
};

const DESCENDING_WORM_POOLS: Record<WormCardKind, number[][]> = {
  numeral: [
    [4, 3, 2, 1],
    [6, 5, 4, 3],
    [9, 8, 7, 6],
    [8, 6, 4, 2],
    [10, 9, 8, 7]
  ],
  bolinhas: [
    [4, 3, 2, 1],
    [5, 4, 3, 2],
    [6, 5, 4, 3],
    [7, 5, 3, 1],
    [8, 6, 4, 2]
  ],
  linhas: [
    [4, 3, 2, 1],
    [5, 4, 3, 2],
    [6, 5, 4, 3]
  ]
};

const WORM_ROUND_KINDS: WormCardKind[] = ['numeral', 'bolinhas', 'linhas'];

const WORM_BAR_ROWS: Record<number, number[]> = {
  1: [1],
  2: [2],
  3: [3],
  4: [4],
  5: [3, 2],
  6: [3, 3]
};

export function isMinhocaPhase(faseId: string | undefined): boolean {
  return faseId === 'minhoca-crescente' || faseId === 'minhoca-decrescente';
}

export function getMinhocaRoundKind(round: number): WormCardKind {
  return WORM_ROUND_KINDS[Math.max(0, round) % WORM_ROUND_KINDS.length];
}

export function getMinhocaTargetSequence(
  faseId: string,
  round: number,
  sessionSeed = 1
): number[] {
  const safeRound = Math.max(0, round);
  const safeSeed = Math.max(0, Math.abs(sessionSeed - 1));
  const kind = getMinhocaRoundKind(safeRound);
  const pools =
    faseId === 'minhoca-decrescente'
      ? DESCENDING_WORM_POOLS[kind]
      : ASCENDING_WORM_POOLS[kind];
  return pools[(safeSeed + safeRound) % pools.length];
}

export function getBarRows(value: number): number[] {
  const clamped = Math.max(1, Math.min(6, Math.round(value)));
  return WORM_BAR_ROWS[clamped] ?? [1];
}

export function describeWormCard(kind: WormCardKind, value: number): string {
  if (kind === 'bolinhas') return `${value} ${value === 1 ? 'bolinha' : 'bolinhas'}`;
  if (kind === 'linhas') return `${value} ${value === 1 ? 'barrinha' : 'barrinhas'}`;
  return `número ${value}`;
}

export interface TenFrameCardItem {
  id: string;
  value: number;
}

export interface TenFrameRoundConfig {
  level: 1 | 2;
  showNumbers: boolean;
  useDoubleFrame: boolean;
  target: number;
  minOpt: number;
  maxOpt: number;
  cards: TenFrameCardItem[];
}

export const TEN_FRAME_TARGETS_1_TO_10 = [6, 9, 4, 8, 7, 10, 5, 3];
export const TEN_FRAME_TARGETS_11_TO_20 = [12, 16, 14, 17, 13, 19, 15, 11];

export function buildTenFrameOptions(
  target: number,
  minVal: number,
  maxVal: number,
  seed: number
): TenFrameCardItem[] {
  const candidates = [target - 2, target - 1, target + 1, target + 2, target - 3, target + 3];
  const distractors: number[] = [];
  for (const c of candidates) {
    if (c >= minVal && c <= maxVal && c !== target && !distractors.includes(c)) {
      distractors.push(c);
    }
    if (distractors.length === 3) break;
  }

  const raw: TenFrameCardItem[] = [
    { id: `tf-target-${target}`, value: target },
    ...distractors.map((value, idx) => ({ id: `tf-dist-${idx}-${value}`, value }))
  ];

  const shuffled = seededShuffle(raw, seed);
  const targetIdx = shuffled.findIndex((item) => item.value === target);
  if (targetIdx > 2 && shuffled.length >= 3) {
    const pos = Math.abs(seed) % 3;
    const tmp = shuffled[pos];
    shuffled[pos] = shuffled[targetIdx];
    shuffled[targetIdx] = tmp;
  }
  return shuffled;
}

export function getTenFrameRoundConfig(
  faseId: string,
  subetapa: string,
  round: number,
  sessionSeed = 1
): TenFrameRoundConfig {
  const safeRound = Math.max(0, round);
  const safeSeed = Math.max(1, sessionSeed);
  const level: 1 | 2 = faseId === 'estrelas-nivel-2' ? 2 : 1;
  const showNumbers = level === 1;
  const useDoubleFrame = subetapa === '11 a 20';
  const pool = useDoubleFrame ? TEN_FRAME_TARGETS_11_TO_20 : TEN_FRAME_TARGETS_1_TO_10;
  const idx = (safeRound + (safeSeed - 1) * 3) % pool.length;
  const target = pool[idx];
  const minOpt = useDoubleFrame ? 11 : 1;
  const maxOpt = useDoubleFrame ? 20 : 10;
  const cards = buildTenFrameOptions(
    target,
    minOpt,
    maxOpt,
    target * 37 + safeRound * 19 + safeSeed * 13
  );

  return {
    level,
    showNumbers,
    useDoubleFrame,
    target,
    minOpt,
    maxOpt,
    cards
  };
}

export type CasinhaAnimalKind = 'dog' | 'cat' | 'chicken';

export interface CasinhaRoundConfig {
  animals: CasinhaAnimalKind[];
  targets: Record<CasinhaAnimalKind, number>;
}

export const CASINHA_ANIMAL_META: Record<
  CasinhaAnimalKind,
  { singular: string; plural: string; label: string }
> = {
  dog: { singular: 'cachorro', plural: 'cachorros', label: 'Cachorro' },
  cat: { singular: 'gato', plural: 'gatos', label: 'Gato' },
  chicken: { singular: 'galinha', plural: 'galinhas', label: 'Galinha' }
};

export function getCasinhaRoundConfig(faseId: string, round: number): CasinhaRoundConfig {
  const safeRound = Math.max(0, round);
  if (faseId === 'casinha-nivel-2') {
    const sets: CasinhaRoundConfig[] = [
      { animals: ['dog', 'cat'], targets: { dog: 2, cat: 1, chicken: 0 } },
      { animals: ['dog', 'cat'], targets: { dog: 1, cat: 3, chicken: 0 } },
      { animals: ['dog', 'cat'], targets: { dog: 3, cat: 2, chicken: 0 } }
    ];
    return sets[safeRound % sets.length];
  }
  if (faseId === 'casinha-nivel-3') {
    const sets: CasinhaRoundConfig[] = [
      { animals: ['dog', 'cat', 'chicken'], targets: { dog: 2, cat: 1, chicken: 1 } },
      { animals: ['dog', 'cat', 'chicken'], targets: { dog: 1, cat: 2, chicken: 2 } },
      { animals: ['dog', 'cat', 'chicken'], targets: { dog: 2, cat: 2, chicken: 1 } }
    ];
    return sets[safeRound % sets.length];
  }
  const sets: CasinhaRoundConfig[] = [
    { animals: ['dog'], targets: { dog: 2, cat: 0, chicken: 0 } },
    { animals: ['dog'], targets: { dog: 4, cat: 0, chicken: 0 } },
    { animals: ['dog'], targets: { dog: 3, cat: 0, chicken: 0 } }
  ];
  return sets[safeRound % sets.length];
}

export function formatAnimalQuantity(kind: CasinhaAnimalKind, count: number): string {
  const meta = CASINHA_ANIMAL_META[kind];
  return `${count} ${count === 1 ? meta.singular : meta.plural}`;
}

export function getCasinhaInstruction(faseId: string, round: number): string {
  const config = getCasinhaRoundConfig(faseId, round);
  const parts = config.animals
    .filter((kind) => config.targets[kind] > 0)
    .map((kind) => formatAnimalQuantity(kind, config.targets[kind]));
  if (parts.length === 1) {
    return `Coloque ${parts[0]} na casinha`;
  }
  if (parts.length === 2) {
    return `Coloque ${parts[0]} e ${parts[1]} na casinha`;
  }
  return `Coloque ${parts[0]}, ${parts[1]} e ${parts[2]} na casinha`;
}

// ============================================================================
// 2. ATIVIDADES DE OPERAÇÕES BÁSICAS (4 NÍVEIS PROGRESSIVOS)
// ============================================================================

export type OperationLevel = 1 | 2 | 3 | 4;
export type OperandVisualMode = 'number' | 'symbol';

export interface OperationProblem {
  a: number;
  op: string;
  b: number;
  ans: number;
  opts: number[];
}

export interface OperationOptionCard {
  id: string;
  value: number;
}

export interface OperationVisualModes {
  level: OperationLevel;
  leftMode: OperandVisualMode;
  rightMode: OperandVisualMode;
  answerMode: OperandVisualMode;
}

export const OPERATIONS_PROBLEMS: Record<string, OperationProblem[]> = {
  Adição: [
    { a: 2, op: '+', b: 3, ans: 5, opts: [4, 5, 6, 7] },
    { a: 4, op: '+', b: 3, ans: 7, opts: [5, 7, 6, 8] },
    { a: 3, op: '+', b: 5, ans: 8, opts: [8, 6, 7, 9] }
  ],
  Subtração: [
    { a: 5, op: '−', b: 2, ans: 3, opts: [2, 3, 4, 5] },
    { a: 8, op: '−', b: 3, ans: 5, opts: [5, 4, 6, 7] },
    { a: 6, op: '−', b: 4, ans: 2, opts: [1, 2, 3, 4] }
  ],
  Multiplicação: [
    { a: 2, op: '×', b: 3, ans: 6, opts: [4, 6, 5, 8] },
    { a: 3, op: '×', b: 2, ans: 6, opts: [6, 5, 7, 9] },
    { a: 2, op: '×', b: 4, ans: 8, opts: [6, 8, 7, 10] }
  ],
  Divisão: [
    { a: 6, op: '÷', b: 2, ans: 3, opts: [2, 3, 4, 5] },
    { a: 8, op: '÷', b: 2, ans: 4, opts: [4, 2, 3, 6] },
    { a: 9, op: '÷', b: 3, ans: 3, opts: [2, 3, 4, 6] }
  ]
};

export function getOperationLevel(faseId?: string): OperationLevel {
  if (faseId === 'operacoes-nivel-2') return 2;
  if (faseId === 'operacoes-nivel-3') return 3;
  if (faseId === 'operacoes-nivel-4') return 4;
  return 1;
}

export function getOperationVisualModes(
  faseId: string | undefined,
  round: number
): OperationVisualModes {
  const level = getOperationLevel(faseId);
  const safeRound = Math.max(0, round);
  const leftMode: OperandVisualMode =
    level === 1 ? 'number' : level === 2 ? (safeRound % 2 === 0 ? 'number' : 'symbol') : 'symbol';
  const rightMode: OperandVisualMode =
    level === 1 ? 'number' : level === 2 ? (safeRound % 2 === 0 ? 'symbol' : 'number') : 'symbol';
  const answerMode: OperandVisualMode = level === 4 ? 'symbol' : 'number';

  return { level, leftMode, rightMode, answerMode };
}

export function getOperationProblem(subetapa: string, round: number): OperationProblem {
  const list = OPERATIONS_PROBLEMS[subetapa] ?? OPERATIONS_PROBLEMS['Adição'];
  return list[Math.max(0, round) % list.length];
}

export function buildOperationOptionCards(
  level: OperationLevel,
  round: number,
  problem: OperationProblem
): OperationOptionCard[] {
  const raw = problem.opts.map((value, idx) => ({
    id: `op-${level}-${round}-${idx}-${value}`,
    value
  }));
  const targetIdx = raw.findIndex((c) => c.value === problem.ans);
  if (targetIdx > 2 && raw.length >= 3) {
    const tmp = raw[1];
    raw[1] = raw[targetIdx];
    raw[targetIdx] = tmp;
  }
  return raw;
}

export function evaluateOperationAnswer(
  problem: OperationProblem,
  selectedValue: number
): { isSolved: boolean; hint: string } {
  if (selectedValue === problem.ans) {
    return { isSolved: true, hint: '' };
  }
  return {
    isSolved: false,
    hint: 'Quase lá! Toque ou arraste a resposta para tentar outro resultado.'
  };
}

// ============================================================================
// 3. ATIVIDADES DE GEOMETRIA PLANA (2D) E ESPACIAL (3D)
// ============================================================================

export type FlatShapeId = 'circulo' | 'quadrado' | 'triangulo' | 'retangulo';

export interface FlatShapeDef {
  id: FlatShapeId;
  label: string;
  sidesLabel: string;
  cornersLabel: string;
  hint: string;
  fill: string;
  stroke: string;
}

export type SolidKind =
  | 'cubo'
  | 'piramide'
  | 'piramide-quadrada'
  | 'prisma-triangular'
  | 'cone';

export interface GeometrySolidDef {
  kind: SolidKind;
  label: string;
  shortLabel: string;
  faces: number;
  edges: number;
  vertices: number;
  isConvexPolyhedron: boolean;
}

export const FLAT_SHAPES: FlatShapeDef[] = [
  {
    id: 'circulo',
    label: 'Círculo',
    sidesLabel: 'Linha curva fechada',
    cornersLabel: 'Sem pontas',
    hint: 'Observe o contorno: esta figura é redonda e não tem pontas.',
    fill: '#80CFF3',
    stroke: '#4699C4'
  },
  {
    id: 'quadrado',
    label: 'Quadrado',
    sidesLabel: '4 lados iguais',
    cornersLabel: '4 cantos',
    hint: 'Conte os lados: esta figura tem 4 lados do mesmo tamanho.',
    fill: '#B0DDC1',
    stroke: '#5B9D74'
  },
  {
    id: 'triangulo',
    label: 'Triângulo',
    sidesLabel: '3 lados',
    cornersLabel: '3 cantos',
    hint: 'Conte as pontas: esta figura tem 3 lados e 3 cantos.',
    fill: '#F5E07E',
    stroke: '#C5A83A'
  },
  {
    id: 'retangulo',
    label: 'Retângulo',
    sidesLabel: '4 lados (2 maiores e 2 menores)',
    cornersLabel: '4 cantos',
    hint: 'Veja o formato: tem 4 cantos, com dois lados mais compridos.',
    fill: '#F2B8C6',
    stroke: '#C4778B'
  }
];

export const FLAT_ROUND_ORDER: FlatShapeId[] = [
  'circulo',
  'triangulo',
  'retangulo',
  'quadrado'
];

export const GEOMETRY_SOLIDS: GeometrySolidDef[] = [
  {
    kind: 'cubo',
    label: 'Cubo',
    shortLabel: 'Cubo',
    faces: 6,
    edges: 12,
    vertices: 8,
    isConvexPolyhedron: true
  },
  {
    kind: 'piramide',
    label: 'Pirâmide triangular',
    shortLabel: 'Pirâmide 3',
    faces: 4,
    edges: 6,
    vertices: 4,
    isConvexPolyhedron: true
  },
  {
    kind: 'piramide-quadrada',
    label: 'Pirâmide quadrada',
    shortLabel: 'Pirâmide 4',
    faces: 5,
    edges: 8,
    vertices: 5,
    isConvexPolyhedron: true
  },
  {
    kind: 'prisma-triangular',
    label: 'Prisma triangular',
    shortLabel: 'Prisma',
    faces: 5,
    edges: 9,
    vertices: 6,
    isConvexPolyhedron: true
  },
  {
    kind: 'cone',
    label: 'Cone',
    shortLabel: 'Cone',
    faces: 2,
    edges: 1,
    vertices: 1,
    isConvexPolyhedron: false
  }
];

export function getFlatShapeForRound(round: number): FlatShapeDef {
  const targetId = FLAT_ROUND_ORDER[Math.max(0, round) % FLAT_ROUND_ORDER.length];
  return FLAT_SHAPES.find((item) => item.id === targetId) ?? FLAT_SHAPES[0];
}

export function evaluateFlatShapeSelection(
  targetShape: FlatShapeDef,
  selectedShapeId: FlatShapeId
): { isSolved: boolean; hint: string } {
  if (selectedShapeId === targetShape.id) {
    return { isSolved: true, hint: '' };
  }
  return { isSolved: false, hint: targetShape.hint };
}

export function getGeometrySolidForRound(round: number): GeometrySolidDef {
  return GEOMETRY_SOLIDS[Math.max(0, round) % GEOMETRY_SOLIDS.length];
}

export function normalizeUnfoldSliderValue(sliderPercent: number): number {
  if (!Number.isFinite(sliderPercent)) return 0;
  const clamped = Math.max(0, Math.min(100, sliderPercent));
  return clamped / 100;
}
