import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

interface DecimalOrderActivityProps {
  faseId: string;
  subetapa: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

interface OrderCardItem {
  id: string;
  value: number;
}

interface DragState {
  card: OrderCardItem;
  sourceSlotIdx: number | null;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

interface SwapAnimationState {
  card: OrderCardItem;
  targetSlotIdx: number;
  fromLeft: number;
  fromTop: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
  started: boolean;
}

const SEQUENCES_1_4: number[][] = [
  [1, 2, 3, 4],
  [2, 3, 4, 5],
  [3, 4, 5, 6]
];

const SEQUENCES_POTENCIAS: number[][] = [
  [1, 10, 100, 1000],
  [2, 20, 200, 2000],
  [5, 50, 500, 5000]
];

const SEQUENCES_ALEATORIO: number[][] = [
  [2, 13, 150, 1200],
  [4, 27, 310, 1450],
  [7, 45, 280, 2100]
];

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

function getTargetSequence(faseId: string, subetapa: string, round: number): number[] {
  if (faseId === 'decimal-ordem-potencias' || subetapa === '1, 10, 100, 1000') {
    return SEQUENCES_POTENCIAS[round % SEQUENCES_POTENCIAS.length];
  }
  if (faseId === 'decimal-ordem-aleatorio' || subetapa === 'Aleatório') {
    return SEQUENCES_ALEATORIO[round % SEQUENCES_ALEATORIO.length];
  }
  return SEQUENCES_1_4[round % SEQUENCES_1_4.length];
}

function OrderNumberCard({ value }: { value: number }) {
  const textSize =
    value >= 1000
      ? 'text-xl sm:text-2xl md:text-3xl'
      : value >= 100
        ? 'text-2xl sm:text-3xl md:text-4xl'
        : 'text-3xl sm:text-4xl md:text-5xl';

  return (
    <div
      className="w-full h-full rounded-2xl p-2 sm:p-2.5 flex items-center justify-center select-none"
      style={{ backgroundColor: 'var(--deck-card-lilac)' }}
    >
      <div className="w-full h-full rounded-xl bg-cream flex items-center justify-center px-1 shadow-[0_3px_8px_rgba(35,42,52,0.12)]">
        <span className={`${textSize} font-extrabold text-ink leading-none select-none`}>
          {value}
        </span>
      </div>
    </div>
  );
}

export function DecimalOrderActivity({
  faseId,
  subetapa,
  round,
  onHint,
  onRoundComplete
}: DecimalOrderActivityProps) {
  const { prefs } = useSensory();
  const targetValues = useMemo(
    () => getTargetSequence(faseId, subetapa, round),
    [faseId, subetapa, round]
  );

  const cards = useMemo<OrderCardItem[]>(() => {
    const raw = targetValues.map((value, idx) => ({
      id: `ord-${faseId}-${round}-${idx}-${value}`,
      value
    }));
    const shuffled = seededShuffle(raw, (round + 1) * 53 + targetValues[0] * 17);
    const isAlreadyOrdered = shuffled.every((c, i) => c.value === targetValues[i]);
    if (isAlreadyOrdered && shuffled.length >= 2) {
      const tmp = shuffled[0];
      shuffled[0] = shuffled[shuffled.length - 1];
      shuffled[shuffled.length - 1] = tmp;
    }
    return shuffled;
  }, [faseId, round, targetValues]);

  const [placements, setPlacements] = useState<(string | null)[]>([null, null, null, null]);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredSlotIdx, setHoveredSlotIdx] = useState<number | null>(null);
  const [hoveredToolbar, setHoveredToolbar] = useState(false);
  const [swapAnim, setSwapAnim] = useState<SwapAnimationState | null>(null);

  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const toolbarRef = useRef<HTMLElement | null>(null);
  const suppressNextClickRef = useRef(false);

  const cardById = useMemo(
    () => new Map(cards.map((card) => [card.id, card])),
    [cards]
  );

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
      onHint('Quase lá! Arraste as peças para organizar do menor para o maior.');
    } else {
      onHint('');
    }
  }

  function triggerSwap(displaced: OrderCardItem, fromIdx: number, toIdx: number) {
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
    onHint('');
  }

  function handleSlotClick(idx: number) {
    if (isSolved) return;
    const currentId = placements[idx];
    if (!activeCardId) {
      if (currentId) {
        returnSlotToToolbar(idx);
      } else {
        onHint('Arraste um número lá de baixo ou toque nele e depois no espaço.');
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
    <div className="flex flex-col justify-between gap-3 flex-1">
      <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
        <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm sm:text-base font-extrabold bg-cream text-ink border-2 border-soft-border shadow-sm">
          Ordene os números do menor para o maior
        </span>

        <section
          aria-label="Espaços para ordenar os números"
          className="w-full max-w-4xl bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-[1.75rem] p-4 sm:p-7 shadow-sm"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 items-center justify-items-center">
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
              const orderText =
                idx === 0
                  ? '1º (menor)'
                  : idx === targetValues.length - 1
                    ? `${idx + 1}º (maior)`
                    : `${idx + 1}º`;

              return (
                <div key={idx} className="flex flex-col items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-ink-muted">
                    {orderText}
                  </span>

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
                      onClick={() => {
                        if (suppressNextClickRef.current) {
                          suppressNextClickRef.current = false;
                          return;
                        }
                        handleSlotClick(idx);
                      }}
                      aria-label={`Número ${placedCard.value} na posição ${idx + 1}`}
                      className={`w-[6.75rem] h-[6.75rem] sm:w-[8.25rem] sm:h-[8.25rem] md:w-[9rem] md:h-[9rem] rounded-2xl p-0 border-0 bg-transparent shadow-sm touch-none select-none transition-transform duration-150 ${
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
                      <OrderNumberCard value={placedCard.value} />
                    </button>
                  ) : (
                    <button
                      ref={(node) => {
                        slotRefs.current[idx] = node;
                      }}
                      type="button"
                      onClick={() => handleSlotClick(idx)}
                      aria-label={`Espaço vazio posição ${idx + 1}`}
                      className={`w-[6.75rem] h-[6.75rem] sm:w-[8.25rem] sm:h-[8.25rem] md:w-[9rem] md:h-[9rem] rounded-2xl border-[2.5px] border-solid flex items-center justify-center cursor-pointer transition-all ${
                        isHovered
                          ? 'bg-sky-pastel/40 border-hud-blue scale-[1.04] shadow-md'
                          : isReady
                            ? 'bg-sky-pastel/20 border-hud-blue hover:bg-sky-pastel/35'
                            : 'bg-card border-soft-border hover:border-hud-blue'
                      }`}
                    >
                      <span className="sr-only">Colocar número na posição {idx + 1}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          ref={toolbarRef}
          aria-label="Números disponíveis para ordenar"
          onClick={(e) => e.stopPropagation()}
          className={`relative z-10 w-full min-h-[6.25rem] sm:min-h-[7.75rem] rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible transition-all duration-150 ${
            hoveredToolbar ? 'ring-4 ring-sky-pastel/80' : ''
          }`}
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="w-full flex flex-nowrap items-end justify-start gap-2.5 sm:gap-3.5 overflow-visible">
            {unplacedCards.map((card) => {
              const isActive = activeCardId === card.id;
              const isBeingDragged =
                dragState?.isDragging && dragState.card.id === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={`Número ${card.value}`}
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
                    if (suppressNextClickRef.current) {
                      suppressNextClickRef.current = false;
                      return;
                    }
                    playUiSound('click');
                    setActiveCardId((prev) => (prev === card.id ? null : card.id));
                    onHint('');
                  }}
                  className={`w-[6rem] h-[6rem] sm:w-[7.5rem] sm:h-[7.5rem] md:w-[8.25rem] md:h-[8.25rem] shrink-0 -mt-3 sm:-mt-4 rounded-2xl p-0 border-0 bg-transparent touch-none select-none transition-all duration-150 ${
                    isBeingDragged
                      ? 'opacity-30 scale-95 cursor-grabbing'
                      : isActive
                        ? '-translate-y-2.5 ring-[3px] ring-cream shadow-lg cursor-grab'
                        : 'hover:-translate-y-1 shadow-md cursor-grab'
                  }`}
                >
                  <OrderNumberCard value={card.value} />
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
          <OrderNumberCard value={swapAnim.card.value} />
        </div>
      )}

      {dragState?.isDragging && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none w-[6rem] h-[6rem] sm:w-[7.5rem] sm:h-[7.5rem]"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: prefs.lowSensory
              ? 'translate(-50%, -50%)'
              : 'translate(-50%, -50%) scale(1.06) rotate(-2deg)',
            filter: 'drop-shadow(0 16px 24px rgba(24, 30, 42, 0.28))'
          }}
        >
          <OrderNumberCard value={dragState.card.value} />
        </div>
      )}
    </div>
  );
}
