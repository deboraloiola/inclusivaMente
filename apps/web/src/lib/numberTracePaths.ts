export interface TracePoint {
  x: number;
  y: number;
}

export interface SampledStroke {
  points: TracePoint[];
  cumLengths: number[];
  totalLength: number;
  dots: { x: number; y: number; dist: number; pointIndex: number }[];
  svgPath: string;
}

export interface DigitTraceLayout {
  digit: string;
  offsetX: number;
  strokes: SampledStroke[];
}

export interface NumberTraceExercise {
  value: number;
  digits: DigitTraceLayout[];
  viewBoxWidth: number;
  viewBoxHeight: number;
  totalStrokes: number;
}

type PathSegment =
  | { type: 'line'; from: TracePoint; to: TracePoint }
  | { type: 'cubic'; p0: TracePoint; p1: TracePoint; p2: TracePoint; p3: TracePoint };

const DIGIT_WIDTH = 120;
const DIGIT_HEIGHT = 160;
const DIGIT_GAP = 14;
const DOT_SPACING = 17;

function evalCubic(
  p0: TracePoint,
  p1: TracePoint,
  p2: TracePoint,
  p3: TracePoint,
  t: number
): TracePoint {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
}

function sampleSegments(segments: PathSegment[], offsetX: number): SampledStroke {
  const rawPoints: TracePoint[] = [];
  for (let s = 0; s < segments.length; s += 1) {
    const seg = segments[s];
    const steps = seg.type === 'line' ? 24 : 40;
    const startIdx = s === 0 ? 0 : 1;
    for (let i = startIdx; i <= steps; i += 1) {
      const t = i / steps;
      const pt =
        seg.type === 'line'
          ? {
              x: seg.from.x + (seg.to.x - seg.from.x) * t,
              y: seg.from.y + (seg.to.y - seg.from.y) * t
            }
          : evalCubic(seg.p0, seg.p1, seg.p2, seg.p3, t);
      rawPoints.push({ x: pt.x + offsetX, y: pt.y });
    }
  }

  const cumLengths: number[] = [0];
  let totalLength = 0;
  for (let i = 1; i < rawPoints.length; i += 1) {
    const dx = rawPoints[i].x - rawPoints[i - 1].x;
    const dy = rawPoints[i].y - rawPoints[i - 1].y;
    totalLength += Math.hypot(dx, dy);
    cumLengths.push(totalLength);
  }

  const dotCount = Math.max(4, Math.round(totalLength / DOT_SPACING) + 1);
  const dots: SampledStroke['dots'] = [];
  let cursor = 0;
  for (let d = 0; d < dotCount; d += 1) {
    const targetDist = (d / (dotCount - 1)) * totalLength;
    while (cursor < cumLengths.length - 1 && cumLengths[cursor] < targetDist) {
      cursor += 1;
    }
    const prevIdx = Math.max(0, cursor - 1);
    const segLen = Math.max(0.0001, cumLengths[cursor] - cumLengths[prevIdx]);
    const ratio = Math.min(1, Math.max(0, (targetDist - cumLengths[prevIdx]) / segLen));
    const x = rawPoints[prevIdx].x + (rawPoints[cursor].x - rawPoints[prevIdx].x) * ratio;
    const y = rawPoints[prevIdx].y + (rawPoints[cursor].y - rawPoints[prevIdx].y) * ratio;
    dots.push({ x, y, dist: targetDist, pointIndex: cursor });
  }

  const svgPath = rawPoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  return {
    points: rawPoints,
    cumLengths,
    totalLength,
    dots,
    svgPath
  };
}

export function buildPartialSvgPath(stroke: SampledStroke, upToDist: number): string {
  if (upToDist <= 0 || stroke.points.length === 0) return '';
  if (upToDist >= stroke.totalLength) return stroke.svgPath;

  const parts: string[] = [
    `M ${stroke.points[0].x.toFixed(1)} ${stroke.points[0].y.toFixed(1)}`
  ];
  for (let i = 1; i < stroke.points.length; i += 1) {
    if (stroke.cumLengths[i] <= upToDist) {
      parts.push(`L ${stroke.points[i].x.toFixed(1)} ${stroke.points[i].y.toFixed(1)}`);
    } else {
      const prevLen = stroke.cumLengths[i - 1];
      const segLen = Math.max(0.0001, stroke.cumLengths[i] - prevLen);
      const ratio = Math.min(1, Math.max(0, (upToDist - prevLen) / segLen));
      const x = stroke.points[i - 1].x + (stroke.points[i].x - stroke.points[i - 1].x) * ratio;
      const y = stroke.points[i - 1].y + (stroke.points[i].y - stroke.points[i - 1].y) * ratio;
      parts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
      break;
    }
  }
  return parts.join(' ');
}

const DIGIT_SEGMENTS: Record<string, PathSegment[][]> = {
  '0': [
    [
      {
        type: 'cubic',
        p0: { x: 60, y: 24 },
        p1: { x: 24, y: 24 },
        p2: { x: 24, y: 136 },
        p3: { x: 60, y: 136 }
      },
      {
        type: 'cubic',
        p0: { x: 60, y: 136 },
        p1: { x: 96, y: 136 },
        p2: { x: 96, y: 24 },
        p3: { x: 60, y: 24 }
      }
    ]
  ],
  '1': [
    [
      { type: 'line', from: { x: 38, y: 46 }, to: { x: 64, y: 24 } },
      { type: 'line', from: { x: 64, y: 24 }, to: { x: 64, y: 136 } }
    ]
  ],
  '2': [
    [
      {
        type: 'cubic',
        p0: { x: 32, y: 50 },
        p1: { x: 34, y: 20 },
        p2: { x: 88, y: 20 },
        p3: { x: 88, y: 52 }
      },
      {
        type: 'cubic',
        p0: { x: 88, y: 52 },
        p1: { x: 88, y: 78 },
        p2: { x: 52, y: 102 },
        p3: { x: 30, y: 134 }
      },
      { type: 'line', from: { x: 30, y: 134 }, to: { x: 92, y: 134 } }
    ]
  ],
  '3': [
    [
      {
        type: 'cubic',
        p0: { x: 34, y: 40 },
        p1: { x: 46, y: 20 },
        p2: { x: 88, y: 24 },
        p3: { x: 86, y: 52 }
      },
      {
        type: 'cubic',
        p0: { x: 86, y: 52 },
        p1: { x: 84, y: 68 },
        p2: { x: 68, y: 76 },
        p3: { x: 54, y: 78 }
      },
      {
        type: 'cubic',
        p0: { x: 54, y: 78 },
        p1: { x: 74, y: 80 },
        p2: { x: 92, y: 92 },
        p3: { x: 90, y: 112 }
      },
      {
        type: 'cubic',
        p0: { x: 90, y: 112 },
        p1: { x: 88, y: 138 },
        p2: { x: 44, y: 142 },
        p3: { x: 30, y: 120 }
      }
    ]
  ],
  '4': [
    [
      { type: 'line', from: { x: 94, y: 98 }, to: { x: 28, y: 98 } },
      { type: 'line', from: { x: 28, y: 98 }, to: { x: 76, y: 26 } }
    ],
    [{ type: 'line', from: { x: 76, y: 136 }, to: { x: 76, y: 26 } }]
  ],
  '5': [
    [
      { type: 'line', from: { x: 88, y: 26 }, to: { x: 38, y: 26 } },
      { type: 'line', from: { x: 38, y: 26 }, to: { x: 34, y: 74 } },
      {
        type: 'cubic',
        p0: { x: 34, y: 74 },
        p1: { x: 58, y: 60 },
        p2: { x: 92, y: 76 },
        p3: { x: 90, y: 106 }
      },
      {
        type: 'cubic',
        p0: { x: 90, y: 106 },
        p1: { x: 88, y: 138 },
        p2: { x: 46, y: 142 },
        p3: { x: 30, y: 122 }
      }
    ]
  ],
  '6': [
    [
      {
        type: 'cubic',
        p0: { x: 82, y: 30 },
        p1: { x: 46, y: 22 },
        p2: { x: 28, y: 66 },
        p3: { x: 30, y: 104 }
      },
      {
        type: 'cubic',
        p0: { x: 30, y: 104 },
        p1: { x: 32, y: 140 },
        p2: { x: 90, y: 140 },
        p3: { x: 90, y: 104 }
      },
      {
        type: 'cubic',
        p0: { x: 90, y: 104 },
        p1: { x: 90, y: 74 },
        p2: { x: 46, y: 72 },
        p3: { x: 32, y: 98 }
      }
    ]
  ],
  '7': [
    [
      { type: 'line', from: { x: 30, y: 26 }, to: { x: 90, y: 26 } },
      { type: 'line', from: { x: 90, y: 26 }, to: { x: 46, y: 136 } }
    ]
  ],
  '8': [
    [
      {
        type: 'cubic',
        p0: { x: 60, y: 24 },
        p1: { x: 28, y: 24 },
        p2: { x: 28, y: 74 },
        p3: { x: 60, y: 78 }
      },
      {
        type: 'cubic',
        p0: { x: 60, y: 78 },
        p1: { x: 94, y: 82 },
        p2: { x: 94, y: 136 },
        p3: { x: 60, y: 136 }
      },
      {
        type: 'cubic',
        p0: { x: 60, y: 136 },
        p1: { x: 26, y: 136 },
        p2: { x: 26, y: 82 },
        p3: { x: 60, y: 78 }
      },
      {
        type: 'cubic',
        p0: { x: 60, y: 78 },
        p1: { x: 92, y: 74 },
        p2: { x: 92, y: 24 },
        p3: { x: 60, y: 24 }
      }
    ]
  ],
  '9': [
    [
      {
        type: 'cubic',
        p0: { x: 86, y: 54 },
        p1: { x: 86, y: 20 },
        p2: { x: 32, y: 20 },
        p3: { x: 32, y: 54 }
      },
      {
        type: 'cubic',
        p0: { x: 32, y: 54 },
        p1: { x: 32, y: 86 },
        p2: { x: 84, y: 86 },
        p3: { x: 86, y: 54 }
      },
      {
        type: 'cubic',
        p0: { x: 86, y: 54 },
        p1: { x: 88, y: 98 },
        p2: { x: 78, y: 136 },
        p3: { x: 42, y: 134 }
      }
    ]
  ]
};

const SINGLE_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const TWO_DIGIT_BUCKETS: number[][] = [
  [10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
  [20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 38, 39],
  [40, 41, 42, 43, 45, 46, 47, 48, 49, 50, 51, 52, 54, 56, 57, 58, 59],
  [60, 61, 63, 64, 65, 67, 68, 69, 70, 72, 74, 75, 78, 80, 81, 84, 86, 89, 90, 92, 95]
];

function seededShuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = Math.abs(Math.floor(seed)) % 2147483647;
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

export function isNumberTracingPhase(faseId: string): boolean {
  return faseId === 'numeros-tracar-1' || faseId === 'numeros-tracar-2';
}

export function getNumberTracingTotalRounds(faseId: string): number {
  if (faseId === 'numeros-tracar-1' || faseId === 'numeros-tracar-2') {
    return 4;
  }
  return 0;
}

export function getNumberTracingTarget(
  faseId: string,
  round: number,
  sessionSeed = 1
): number {
  const safeSeed = Math.max(1, Math.abs(Math.floor(sessionSeed)));
  if (faseId === 'numeros-tracar-2') {
    const picked = TWO_DIGIT_BUCKETS.map((bucket, idx) => {
      const shuffled = seededShuffle(bucket, safeSeed * 97 + idx * 31 + 17);
      return shuffled[0];
    });
    const ordered = seededShuffle(picked, safeSeed * 53 + 11);
    return ordered[round % ordered.length];
  }
  const shuffled = seededShuffle(SINGLE_DIGITS, safeSeed * 41 + 7);
  const pool = shuffled.slice(0, 4);
  return pool[round % pool.length];
}

export function buildNumberTraceExercise(
  faseId: string,
  round: number,
  sessionSeed = 1
): NumberTraceExercise {
  const value = getNumberTracingTarget(faseId, round, sessionSeed);
  const chars = String(value).split('');
  const viewBoxWidth = chars.length * DIGIT_WIDTH + Math.max(0, chars.length - 1) * DIGIT_GAP;
  const digits: DigitTraceLayout[] = [];
  let totalStrokes = 0;

  chars.forEach((ch, idx) => {
    const offsetX = idx * (DIGIT_WIDTH + DIGIT_GAP);
    const rawStrokes = DIGIT_SEGMENTS[ch] ?? DIGIT_SEGMENTS['1'];
    const strokes = rawStrokes.map((segs) => sampleSegments(segs, offsetX));
    totalStrokes += strokes.length;
    digits.push({
      digit: ch,
      offsetX,
      strokes
    });
  });

  return {
    value,
    digits,
    viewBoxWidth,
    viewBoxHeight: DIGIT_HEIGHT,
    totalStrokes
  };
}
