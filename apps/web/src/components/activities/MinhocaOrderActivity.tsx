import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { getCanonicalDotRows } from '../../lib/module1Levels';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

type WormCardKind = 'numeral' | 'bolinhas' | 'linhas';

interface MinhocaOrderActivityProps {
  faseId: string;
  round: number;
  sessionSeed?: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

interface WormCardItem {
  id: string;
  value: number;
  kind: WormCardKind;
}

interface DragState {
  card: WormCardItem;
  sourceSlotIdx: number | null;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

interface SwapAnimationState {
  card: WormCardItem;
  targetSlotIdx: number;
  fromLeft: number;
  fromTop: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
  started: boolean;
}

const ASCENDING_POOLS: Record<WormCardKind, number[][]> = {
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

const DESCENDING_POOLS: Record<WormCardKind, number[][]> = {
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

const ROUND_KINDS: WormCardKind[] = ['numeral', 'bolinhas', 'linhas'];

const CARD_BG_VAR: Record<WormCardKind, string> = {
  numeral: 'var(--deck-card-lilac)',
  bolinhas: 'var(--deck-card-mint)',
  linhas: 'var(--deck-card-peach)'
};

const BAR_ROWS: Record<number, number[]> = {
  1: [1],
  2: [2],
  3: [3],
  4: [4],
  5: [3, 2],
  6: [3, 3]
};

function getBarRows(value: number): number[] {
  const clamped = Math.max(1, Math.min(6, Math.round(value)));
  return BAR_ROWS[clamped] ?? [1];
}

function describeWormCard(kind: WormCardKind, value: number): string {
  if (kind === 'bolinhas') return `${value} ${value === 1 ? 'bolinha' : 'bolinhas'}`;
  if (kind === 'linhas') return `${value} ${value === 1 ? 'barrinha' : 'barrinhas'}`;
  return `número ${value}`;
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

export function isMinhocaPhase(faseId: string | undefined): boolean {
  return faseId === 'minhoca-crescente' || faseId === 'minhoca-decrescente';
}

export function getMinhocaRoundKind(round: number): WormCardKind {
  return ROUND_KINDS[round % ROUND_KINDS.length];
}

export function getMinhocaTargetSequence(
  faseId: string,
  round: number,
  sessionSeed = 1
): number[] {
  const safeSeed = Math.max(0, Math.abs(sessionSeed - 1));
  const kind = getMinhocaRoundKind(round);
  const pools = faseId === 'minhoca-decrescente' ? DESCENDING_POOLS[kind] : ASCENDING_POOLS[kind];
  return pools[(safeSeed + round) % pools.length];
}

function WormHead({ facingRight }: { facingRight: boolean }) {
  return (
    <svg
      viewBox="0 0 112 116"
      className="w-[4.75rem] h-[4.9rem] sm:w-[6.5rem] sm:h-[6.75rem] md:w-[7.25rem] md:h-[7.5rem] shrink-0 select-none"
      aria-hidden="true"
      style={facingRight ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M 42 36 C 36 18, 22 14, 16 20"
        fill="none"
        stroke="#4A6B57"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="15" cy="20" r="5.5" fill="#4A6B57" />

      <path
        d="M 64 34 C 66 14, 80 8, 90 14"
        fill="none"
        stroke="#4A6B57"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="91" cy="14" r="5.5" fill="#4A6B57" />

      <circle cx="56" cy="70" r="41" fill="#B0DDC1" stroke="#4A6B57" strokeWidth="4" />

      <circle cx="48" cy="61" r="4" fill="#2D3138" />
      <circle cx="46.8" cy="59.6" r="1.2" fill="#FAF7F2" />

      <circle cx="64" cy="61" r="4" fill="#2D3138" />
      <circle cx="62.8" cy="59.6" r="1.2" fill="#FAF7F2" />

      <circle cx="33" cy="74" r="9.5" fill="#F2B8C6" fillOpacity="0.72" />
      <path
        d="M 29 73 C 29 69, 36 69, 36 74 C 36 78, 31 79, 28 77"
        fill="none"
        stroke="#C97C90"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      <circle cx="79" cy="74" r="9.5" fill="#F2B8C6" fillOpacity="0.72" />
      <path
        d="M 83 73 C 83 69, 76 69, 76 74 C 76 78, 81 79, 84 77"
        fill="none"
        stroke="#C97C90"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      <path
        d="M 35 76 C 42 93, 70 93, 77 76"
        fill="none"
        stroke="#2D3138"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WormTail({ pointingLeft }: { pointingLeft: boolean }) {
  return (
    <svg
      viewBox="0 0 58 96"
      className="w-[2.25rem] h-[3.8rem] sm:w-[3rem] sm:h-[5rem] md:w-[3.4rem] md:h-[5.6rem] shrink-0 select-none"
      aria-hidden="true"
      style={pointingLeft ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M 4 24 C 24 24, 42 36, 48 54 C 52 66, 44 78, 28 80 C 18 82, 10 80, 4 76 Z"
        fill="#B0DDC1"
        stroke="#4A6B57"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M 44 50 C 52 46, 54 38, 49 34"
        fill="none"
        stroke="#4A6B57"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="54" r="4.5" fill="#82BE99" />
    </svg>
  );
}

function WormLegs({ facingRight }: { facingRight: boolean }) {
  return (
    <svg
      viewBox="0 0 64 26"
      className="w-11 h-5 sm:w-14 sm:h-6 select-none pointer-events-none -mt-1"
      aria-hidden="true"
      style={facingRight ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M 22 2 L 22 20 L 12 20"
        fill="none"
        stroke="#4A6B57"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 42 2 L 42 20 L 32 20"
        fill="none"
        stroke="#4A6B57"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WormCardVisual({
  kind,
  value,
  compact = false
}: {
  kind: WormCardKind;
  value: number;
  compact?: boolean;
}) {
  if (kind === 'numeral') {
    return (
      <span
        className={`font-extrabold ${
          compact
            ? 'text-[1.65rem] sm:text-[2.35rem] md:text-[2.65rem]'
            : 'text-[1.85rem] sm:text-[2.5rem] md:text-[2.85rem]'
        } leading-none text-ink tabular-nums select-none`}
      >
        {value}
      </span>
    );
  }

  if (kind === 'linhas') {
    const rows = getBarRows(value);
    const isMultiRow = rows.length > 1;
    const barClass = compact
      ? isMultiRow
        ? 'w-1.5 h-3.5 sm:w-2 sm:h-5'
        : 'w-1.5 h-6 sm:w-2 sm:h-8'
      : isMultiRow
        ? 'w-1.5 h-4 sm:w-2 sm:h-6'
        : 'w-2 h-8 sm:w-2.5 sm:h-10';
    const gapClass = compact ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2';

    return (
      <span
        className={`inline-flex flex-col items-center justify-center ${gapClass}`}
        aria-hidden="true"
      >
        {rows.map((count, rowIdx) => (
          <span
            key={rowIdx}
            className={`inline-flex flex-nowrap items-center justify-center ${gapClass}`}
          >
            {Array.from({ length: count }).map((_, idx) => (
              <span key={idx} className={`${barClass} rounded-full bg-deep-blue shrink-0`} />
            ))}
          </span>
        ))}
      </span>
    );
  }

  if (value === 5) {
    const boxClass = compact
      ? 'w-8 h-8 sm:w-11 sm:h-11'
      : 'w-9 h-9 sm:w-12 sm:h-12';
    const dotClass = compact
      ? 'w-2.5 h-2.5 sm:w-3 sm:h-3'
      : 'w-3 h-3 sm:w-3.5 sm:h-3.5';

    return (
      <span className={`relative inline-block ${boxClass} shrink-0`} aria-hidden="true">
        <span className={`absolute top-0 left-0 ${dotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute top-0 right-0 ${dotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${dotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute bottom-0 left-0 ${dotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute bottom-0 right-0 ${dotClass} rounded-full bg-amber border-2 border-amber-b`} />
      </span>
    );
  }

  const dotRows = getCanonicalDotRows(value);
  const isThreeRows = dotRows.length >= 3;
  const dotClass = compact
    ? isThreeRows
      ? 'w-2 h-2 sm:w-3 sm:h-3'
      : dotRows.length === 2
        ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5'
        : 'w-3 h-3 sm:w-4 sm:h-4'
    : isThreeRows
      ? 'w-2.5 h-2.5 sm:w-3.5 sm:h-3.5'
      : dotRows.length === 2
        ? 'w-3 h-3 sm:w-4 sm:h-4'
        : 'w-4 h-4 sm:w-5 sm:h-5';
  const dotGapClass = compact ? 'gap-0.5 sm:gap-1' : 'gap-1 sm:gap-1.5';

  return (
    <span
      className={`inline-flex flex-col items-center justify-center ${dotGapClass}`}
      aria-hidden="true"
    >
      {dotRows.map((count, rowIdx) => (
        <span
          key={rowIdx}
          className={`inline-flex flex-nowrap items-center justify-center ${dotGapClass}`}
        >
          {Array.from({ length: count }).map((_, idx) => (
            <span
              key={idx}
              className={`${dotClass} rounded-full bg-amber border-2 border-amber-b shrink-0`}
            />
          ))}
        </span>
      ))}
    </span>
  );
}

function NumberDeckCard({
  kind,
  value,
  roundShape = false
}: {
  kind: WormCardKind;
  value: number;
  roundShape?: boolean;
}) {
  return (
    <div
      className={`w-full h-full ${
        roundShape ? 'rounded-full p-1.5 sm:p-2' : 'rounded-2xl p-1.5 sm:p-2.5'
      } flex items-center justify-center select-none`}
      style={{ backgroundColor: CARD_BG_VAR[kind] }}
    >
      <div
        className={`w-full h-full ${
          roundShape ? 'rounded-full' : 'rounded-xl'
        } bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.12)]`}
      >
        <WormCardVisual kind={kind} value={value} compact={roundShape} />
      </div>
    </div>
  );
}

export function MinhocaOrderActivity({
  faseId,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: MinhocaOrderActivityProps) {
  const { prefs } = useSensory();
  const isDescending = faseId === 'minhoca-decrescente';

  const roundKind = getMinhocaRoundKind(round);

  const targetValues = useMemo(
    () => getMinhocaTargetSequence(faseId, round, sessionSeed),
    [faseId, round, sessionSeed]
  );

  const cards = useMemo<WormCardItem[]>(() => {
    const raw = targetValues.map((value, idx) => ({
      id: `worm-${faseId}-${sessionSeed}-${round}-${idx}-${value}`,
      value,
      kind: roundKind
    }));
    const shuffled = seededShuffle(raw, (round + 1) * 71 + sessionSeed * 29 + targetValues[0] * 13);
    const isAlreadyOrdered = shuffled.every((c, i) => c.value === targetValues[i]);
    if (isAlreadyOrdered && shuffled.length >= 2) {
      const tmp = shuffled[0];
      shuffled[0] = shuffled[shuffled.length - 1];
      shuffled[shuffled.length - 1] = tmp;
    }
    return shuffled;
  }, [faseId, round, roundKind, sessionSeed, targetValues]);

  const [placements, setPlacements] = useState<(string | null)[]>([null, null, null, null]);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredSlotIdx, setHoveredSlotIdx] = useState<number | null>(null);
  const [hoveredToolbar, setHoveredToolbar] = useState(false);
  const [swapAnim, setSwapAnim] = useState<SwapAnimationState | null>(null);

  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const toolbarRef = useRef<HTMLElement | null>(null);
  const suppressNextClickRef = useRef(false);

  const cardById = useMemo(() => new Map(cards.map((card) => [card.id, card])), [cards]);

  const placedIds = useMemo(
    () => new Set(placements.filter((id): id is string => Boolean(id))),
    [placements]
  );
  const unplacedCards = useMemo(
    () => cards.filter((card) => !placedIds.has(card.id)),
    [cards, placedIds]
  );

  const isSolved = useMemo(
    () =>
      placements.every((id, idx) => {
        if (!id) return false;
        const card = cardById.get(id);
        return card ? card.value === targetValues[idx] : false;
      }),
    [placements, cardById, targetValues]
  );

  useEffect(() => {
    setPlacements([null, null, null, null]);
    setWrongAttempts(0);
    setActiveCardId(null);
    setDragState(null);
    setHoveredSlotIdx(null);
    setHoveredToolbar(false);
    setSwapAnim(null);
    onHint('');
  }, [faseId, round, sessionSeed, onHint]);

  useEffect(() => {
    if (!swapAnim) return;
    if (!swapAnim.started) {
      const frame = window.requestAnimationFrame(() => {
        setSwapAnim((prev) => (prev ? { ...prev, started: true } : null));
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const timeout = window.setTimeout(() => setSwapAnim(null), 260);
    return () => window.clearTimeout(timeout);
  }, [swapAnim]);

  function evaluateOrder(next: (string | null)[]) {
    const allFilled = next.every(Boolean);
    const allCorrect = next.every((id, idx) => {
      if (!id) return false;
      const c = cardById.get(id);
      return c ? c.value === targetValues[idx] : false;
    });
    if (allCorrect) {
      onHint('');
    } else if (allFilled) {
      onHint(
        isDescending
          ? 'Quase lá! A cabeça está na direita: coloque do maior na cauda até o menor na cabeça.'
          : 'Quase lá! Arraste as peças para organizar do menor na cabeça até o maior na cauda.'
      );
    } else {
      onHint('');
    }
  }

  function triggerSwap(displaced: WormCardItem, fromIdx: number, toIdx: number) {
    if (prefs.lowSensory) return;
    const fromEl = slotRefs.current[fromIdx];
    const toEl = slotRefs.current[toIdx];
    if (!fromEl || !toEl) return;
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    setSwapAnim({
      card: displaced,
      targetSlotIdx: toIdx,
      fromLeft: fromRect.left,
      fromTop: fromRect.top,
      width: fromRect.width,
      height: fromRect.height,
      dx: toRect.left - fromRect.left,
      dy: toRect.top - fromRect.top,
      started: false
    });
  }

  function moveOrSwap(targetIdx: number, cardId: string, sourceIdx: number | null) {
    if (sourceIdx === targetIdx) {
      setActiveCardId(null);
      return;
    }
    const next = [...placements];
    const existingTarget = next[targetIdx];

    let didSwap = false;
    if (sourceIdx !== null) {
      next[sourceIdx] = null;
      if (existingTarget && existingTarget !== cardId) {
        next[sourceIdx] = existingTarget;
        didSwap = true;
        const displaced = cardById.get(existingTarget);
        if (displaced) {
          triggerSwap(displaced, targetIdx, sourceIdx);
        }
      }
    } else {
      for (let i = 0; i < next.length; i += 1) {
        if (next[i] === cardId) next[i] = null;
      }
    }

    next[targetIdx] = cardId;
    const placedCard = cardById.get(cardId);
    if (placedCard && placedCard.value !== targetValues[targetIdx]) {
      setWrongAttempts((prev) => prev + 1);
    }
    setPlacements(next);
    setActiveCardId(null);
    playUiSound(didSwap ? 'swap' : 'slotPlace');
    evaluateOrder(next);
  }

  function returnSlotToToolbar(slotIdx: number) {
    if (!placements[slotIdx]) return;
    const next = [...placements];
    next[slotIdx] = null;
    setPlacements(next);
    setActiveCardId(null);
    playUiSound('clickSoft');
    onHint('');
  }

  function handleSlotClick(idx: number) {
    if (isSolved) return;
    const currentId = placements[idx];
    if (!activeCardId) {
      if (currentId) {
        returnSlotToToolbar(idx);
      } else {
        onHint('Arraste um número lá de baixo ou toque nele e depois no espaço da minhoquinha.');
      }
      return;
    }
    const sourceIdx = placements.findIndex((id) => id === activeCardId);
    moveOrSwap(idx, activeCardId, sourceIdx >= 0 ? sourceIdx : null);
  }

  function findSlotAtPoint(clientX: number, clientY: number): number | null {
    for (let i = 0; i < targetValues.length; i += 1) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - 10 &&
        clientX <= rect.right + 10 &&
        clientY >= rect.top - 10 &&
        clientY <= rect.bottom + 10
      ) {
        return i;
      }
    }
    return null;
  }

  function isPointOverToolbar(clientX: number, clientY: number): boolean {
    const el = toolbarRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      clientX >= rect.left - 16 &&
      clientX <= rect.right + 16 &&
      clientY >= rect.top - 24 &&
      clientY <= rect.bottom + 16
    );
  }

  useEffect(() => {
    if (!dragState) return;

    function handlePointerMove(event: PointerEvent) {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const dx = event.clientX - dragState.startX;
      const dy = event.clientY - dragState.startY;
      const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 8;

      if (movedEnough) {
        event.preventDefault();
        const overIdx = findSlotAtPoint(event.clientX, event.clientY);
        setHoveredSlotIdx(overIdx);
        setHoveredToolbar(
          dragState.sourceSlotIdx !== null &&
            overIdx === null &&
            isPointOverToolbar(event.clientX, event.clientY)
        );
      }

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: event.clientX,
              y: event.clientY,
              isDragging: movedEnough
            }
          : null
      );
    }

    function handlePointerUp(event: PointerEvent) {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      if (dragState.isDragging) {
        suppressNextClickRef.current = true;
        const targetIdx = findSlotAtPoint(event.clientX, event.clientY);
        if (!isSolved) {
          if (targetIdx !== null) {
            moveOrSwap(targetIdx, dragState.card.id, dragState.sourceSlotIdx);
          } else if (dragState.sourceSlotIdx !== null) {
            returnSlotToToolbar(dragState.sourceSlotIdx);
          }
        }
      }
      setDragState(null);
      setHoveredSlotIdx(null);
      setHoveredToolbar(false);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragState, isSolved, placements, prefs.lowSensory]);

  return (
    <div
      className="flex flex-col justify-between gap-2 flex-1 min-h-0"
      onClick={() => {
        if (!suppressNextClickRef.current && activeCardId !== null) {
          setActiveCardId(null);
        }
      }}
    >
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-2 py-2">
        <section
          aria-label={
            isDescending
              ? 'Minhoquinha virada ao contrário para ordenar do maior para o menor'
              : 'Minhoquinha para ordenar do menor para o maior'
          }
          className="w-full max-w-4xl px-2 py-4 sm:px-6 sm:py-6 flex flex-col items-center gap-4"
        >
          {wrongAttempts >= 2 && (
            <div className="w-full max-w-3xl flex items-center justify-between gap-3 px-2 sm:px-6">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-cream border-2 border-soft-border shadow-sm text-xs sm:text-sm font-extrabold text-ink">
                {isDescending ? 'Maior (cauda)' : 'Menor (cabeça)'}
              </span>
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-cream border-2 border-soft-border shadow-sm text-xs sm:text-sm font-extrabold text-ink">
                {isDescending ? 'Menor (cabeça)' : 'Maior (cauda)'}
              </span>
            </div>
          )}

          <div className="w-full flex flex-nowrap items-end justify-center overflow-x-auto pb-1">
            <div className="inline-flex items-end justify-center">
              {!isDescending ? (
                <div className="-mr-2 sm:-mr-3 mb-4 sm:mb-5 z-10">
                  <WormHead facingRight={false} />
                </div>
              ) : (
                <div className="-mr-2 sm:-mr-3 mb-6 sm:mb-7 z-0">
                  <WormTail pointingLeft={true} />
                </div>
              )}

              <div className="inline-flex items-end">
                {targetValues.map((_, idx) => {
                  const placedId = placements[idx];
                  const placedCard = placedId ? cardById.get(placedId) : undefined;
                  const isDraggingThis =
                    dragState?.isDragging && dragState.sourceSlotIdx === idx;
                  const isHiddenForSwap = swapAnim?.targetSlotIdx === idx;
                  const isHovered =
                    hoveredSlotIdx === idx &&
                    Boolean(dragState?.isDragging) &&
                    dragState?.sourceSlotIdx !== idx;
                  const isReady = (Boolean(activeCardId) && !placedCard) || isHovered;
                  const verticalOffset = idx % 2 === 0 ? 'translate-y-0' : '-translate-y-1.5';

                  return (
                    <div
                      key={idx}
                      className={`flex flex-col items-center -mx-0.5 sm:-mx-1 ${verticalOffset}`}
                    >
                      {placedCard ? (
                        <button
                          ref={(node) => {
                            slotRefs.current[idx] = node;
                          }}
                          type="button"
                          disabled={isSolved}
                          onPointerDown={(e) => {
                            if (isSolved || e.button !== 0) return;
                            setDragState({
                              card: placedCard,
                              sourceSlotIdx: idx,
                              pointerId: e.pointerId,
                              startX: e.clientX,
                              startY: e.clientY,
                              x: e.clientX,
                              y: e.clientY,
                              isDragging: false
                            });
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (suppressNextClickRef.current) {
                              suppressNextClickRef.current = false;
                              return;
                            }
                            handleSlotClick(idx);
                          }}
                          aria-label={`${describeWormCard(placedCard.kind, placedCard.value)} na posição ${idx + 1} da minhoquinha`}
                          className={`relative z-10 w-[4.35rem] h-[4.35rem] sm:w-[6.25rem] sm:h-[6.25rem] md:w-[7rem] md:h-[7rem] rounded-full p-0 border-[3.5px] ${
                            isSolved ? 'border-[#39A96B]' : 'border-[#4A6B57]'
                          } bg-cream shadow-sm touch-none select-none transition-transform duration-150 ${
                            isHiddenForSwap
                              ? 'opacity-0'
                              : isDraggingThis
                                ? 'opacity-25 scale-95 cursor-grabbing'
                                : isHovered
                                  ? 'scale-105 ring-[3px] ring-hud-blue'
                                  : isSolved
                                    ? 'cursor-default'
                                    : 'cursor-grab hover:scale-[1.03]'
                          }`}
                        >
                          <NumberDeckCard
                            kind={placedCard.kind}
                            value={placedCard.value}
                            roundShape
                          />
                        </button>
                      ) : (
                        <button
                          ref={(node) => {
                            slotRefs.current[idx] = node;
                          }}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSlotClick(idx);
                          }}
                          aria-label={`Espaço vazio ${idx + 1} da minhoquinha`}
                          className={`relative z-10 w-[4.35rem] h-[4.35rem] sm:w-[6.25rem] sm:h-[6.25rem] md:w-[7rem] md:h-[7rem] rounded-full border-[3.5px] flex items-center justify-center cursor-pointer transition-all ${
                            isHovered
                              ? 'bg-sky-pastel/45 border-hud-blue scale-[1.05] shadow-md'
                              : isReady
                                ? 'bg-sky-pastel/25 border-hud-blue border-dashed hover:bg-sky-pastel/40'
                                : 'bg-[#F4F9F5] border-[#4A6B57] hover:border-hud-blue'
                          }`}
                        >
                          <span className="font-extrabold text-2xl sm:text-3xl text-[#8A9D91] select-none">
                            ?
                          </span>
                        </button>
                      )}

                      <WormLegs facingRight={isDescending} />
                    </div>
                  );
                })}
              </div>

              {!isDescending ? (
                <div className="-ml-2 sm:-ml-3 mb-6 sm:mb-7 z-0">
                  <WormTail pointingLeft={false} />
                </div>
              ) : (
                <div className="-ml-2 sm:-ml-3 mb-4 sm:mb-5 z-10">
                  <WormHead facingRight={true} />
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          ref={toolbarRef}
          aria-label="Números disponíveis para colocar na minhoquinha"
          onClick={(e) => e.stopPropagation()}
          className={`relative z-10 w-full min-h-[6.25rem] sm:min-h-[7.75rem] rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible transition-all duration-150 ${
            hoveredToolbar ? 'ring-4 ring-sky-pastel/80' : ''
          }`}
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="w-full max-w-4xl mx-auto flex flex-nowrap items-end justify-center gap-2.5 sm:gap-3.5 overflow-visible">
            {unplacedCards.map((card) => {
              const isActive = activeCardId === card.id;
              const isBeingDragged =
                dragState?.isDragging && dragState.card.id === card.id;

              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isSolved}
                  aria-pressed={isActive}
                  aria-label={`Carta ${describeWormCard(card.kind, card.value)}`}
                  onPointerDown={(e) => {
                    if (isSolved || e.button !== 0) return;
                    setDragState({
                      card,
                      sourceSlotIdx: null,
                      pointerId: e.pointerId,
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      isDragging: false
                    });
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (suppressNextClickRef.current || isSolved) return;
                    playUiSound('click');
                    setActiveCardId((prev) => (prev === card.id ? null : card.id));
                    onHint('');
                  }}
                  className={`flex-1 min-w-0 max-w-[6rem] sm:max-w-[7.5rem] md:max-w-[8.25rem] aspect-square -mt-3 sm:-mt-4 rounded-2xl p-0 border-0 bg-transparent touch-none select-none transition-all duration-150 ${
                    isBeingDragged
                      ? 'opacity-30 scale-95 cursor-grabbing'
                      : isActive
                        ? '-translate-y-2.5 ring-[3px] ring-cream shadow-lg cursor-grab'
                        : 'hover:-translate-y-1 shadow-md cursor-grab'
                  }`}
                >
                  <NumberDeckCard kind={card.kind} value={card.value} />
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {swapAnim && (
        <div
          aria-hidden="true"
          className="fixed z-40 pointer-events-none"
          style={{
            left: swapAnim.fromLeft,
            top: swapAnim.fromTop,
            width: swapAnim.width,
            height: swapAnim.height,
            transform: swapAnim.started
              ? `translate(${swapAnim.dx}px, ${swapAnim.dy}px)`
              : 'translate(0px, 0px)',
            transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          <NumberDeckCard kind={swapAnim.card.kind} value={swapAnim.card.value} roundShape />
        </div>
      )}

      {dragState?.isDragging && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none w-[5.5rem] h-[5.5rem] sm:w-[7rem] sm:h-[7rem]"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: prefs.lowSensory
              ? 'translate(-50%, -50%)'
              : 'translate(-50%, -50%) scale(1.06) rotate(-2deg)',
            filter: 'drop-shadow(0 16px 24px rgba(24, 30, 42, 0.28))'
          }}
        >
          <NumberDeckCard
            kind={dragState.card.kind}
            value={dragState.card.value}
            roundShape={dragState.sourceSlotIdx !== null}
          />
        </div>
      )}
    </div>
  );
}
