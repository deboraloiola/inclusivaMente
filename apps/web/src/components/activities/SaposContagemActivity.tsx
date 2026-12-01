import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import {
  ANIMAL_META,
  buildSaposExercise,
  type SaposNumberCard,
  type SaposSlotSpec
} from '../../lib/saposLevels';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

interface SaposContagemActivityProps {
  faseId: string;
  round: number;
  sessionSeed?: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

function NumberDeckCard({ value }: { value: number }) {
  return (
    <div
      className="w-full h-full rounded-2xl p-2 sm:p-2.5 flex items-center justify-center select-none"
      style={{ backgroundColor: 'var(--deck-card-lilac)' }}
    >
      <div className="w-full h-full rounded-xl bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.12)]">
        <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-ink leading-none select-none">
          {value}
        </span>
      </div>
    </div>
  );
}

interface DragState {
  card: SaposNumberCard;
  sourceSlotId: string | null;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

interface SwapAnimationState {
  card: SaposNumberCard;
  targetSlotId: string;
  fromLeft: number;
  fromTop: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
  started: boolean;
}

export function SaposContagemActivity({
  faseId,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: SaposContagemActivityProps) {
  const { prefs } = useSensory();
  const exercise = useMemo(
    () => buildSaposExercise(faseId, round, sessionSeed),
    [faseId, round, sessionSeed]
  );

  const [showIntro, setShowIntro] = useState(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [hoveredToolbar, setHoveredToolbar] = useState(false);
  const [swapAnim, setSwapAnim] = useState<SwapAnimationState | null>(null);

  const slotRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const toolbarRef = useRef<HTMLElement | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    setShowIntro(true);
    const timeout = window.setTimeout(() => {
      setShowIntro(false);
    }, prefs.lowSensory ? 1200 : 1650);
    return () => window.clearTimeout(timeout);
  }, [faseId, round, sessionSeed, prefs.lowSensory]);

  const cardById = useMemo(
    () => new Map(exercise.cards.map((card) => [card.id, card])),
    [exercise.cards]
  );

  const placedCardIds = useMemo(() => new Set(Object.values(placements)), [placements]);
  const unplacedCards = useMemo(
    () => exercise.cards.filter((card) => !placedCardIds.has(card.id)),
    [exercise.cards, placedCardIds]
  );

  const isSolved = useMemo(
    () =>
      exercise.slots.every((slot) => {
        const cardId = placements[slot.id];
        if (!cardId) return false;
        const card = cardById.get(cardId);
        return card ? card.value === slot.expectedCount : false;
      }),
    [exercise.slots, placements, cardById]
  );

  useEffect(() => {
    if (!swapAnim) return;
    if (!swapAnim.started) {
      const frame = window.requestAnimationFrame(() => {
        setSwapAnim((prev) => (prev ? { ...prev, started: true } : null));
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const timeout = window.setTimeout(() => {
      setSwapAnim(null);
    }, 260);
    return () => window.clearTimeout(timeout);
  }, [swapAnim]);

  function evaluatePlacements(nextPlacements: Record<string, string>) {
    const allFilled = exercise.slots.every((s) => Boolean(nextPlacements[s.id]));
    const allCorrect = exercise.slots.every((s) => {
      const cId = nextPlacements[s.id];
      if (!cId) return false;
      const c = cardById.get(cId);
      return c ? c.value === s.expectedCount : false;
    });

    if (allCorrect) {
      onHint('');
    } else if (allFilled) {
      onHint('Quase lá! Conte com calma e troque o número se precisar.');
    } else {
      onHint('');
    }
  }

  function triggerSwapAnimation(
    displacedCard: SaposNumberCard,
    fromSlotId: string,
    toSlotId: string
  ) {
    if (prefs.lowSensory) return;
    const fromEl = slotRefs.current.get(fromSlotId);
    const toEl = slotRefs.current.get(toSlotId);
    if (!fromEl || !toEl) return;
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = toEl.getBoundingClientRect();
    setSwapAnim({
      card: displacedCard,
      targetSlotId: toSlotId,
      fromLeft: fromRect.left,
      fromTop: fromRect.top,
      width: fromRect.width,
      height: fromRect.height,
      dx: toRect.left - fromRect.left,
      dy: toRect.top - fromRect.top,
      started: false
    });
  }

  function moveOrSwapCard(
    targetSlotId: string,
    cardId: string,
    sourceSlotId: string | null
  ) {
    if (sourceSlotId === targetSlotId) {
      setActiveCardId(null);
      return;
    }

    const nextPlacements: Record<string, string> = { ...placements };
    const existingInTarget = nextPlacements[targetSlotId];

    if (sourceSlotId) {
      delete nextPlacements[sourceSlotId];
      if (existingInTarget && existingInTarget !== cardId) {
        nextPlacements[sourceSlotId] = existingInTarget;
        const displacedCard = cardById.get(existingInTarget);
        if (displacedCard) {
          triggerSwapAnimation(displacedCard, targetSlotId, sourceSlotId);
        }
      }
    } else {
      for (const [sId, cId] of Object.entries(nextPlacements)) {
        if (cId === cardId) {
          delete nextPlacements[sId];
        }
      }
    }

    nextPlacements[targetSlotId] = cardId;
    setPlacements(nextPlacements);
    setActiveCardId(null);
    evaluatePlacements(nextPlacements);
  }

  function returnSlotCardToToolbar(slotId: string) {
    if (!placements[slotId]) return;
    const nextPlacements = { ...placements };
    delete nextPlacements[slotId];
    setPlacements(nextPlacements);
    setActiveCardId(null);
    onHint('');
  }

  function handleSlotClick(slot: SaposSlotSpec) {
    if (isSolved) return;

    const currentCardId = placements[slot.id];

    if (!activeCardId) {
      if (currentCardId) {
        returnSlotCardToToolbar(slot.id);
      } else {
        onHint('Arraste um número lá de baixo ou toque nele e depois no quadrado.');
      }
      return;
    }

    const activeSourceSlot =
      Object.entries(placements).find(([, cId]) => cId === activeCardId)?.[0] ?? null;
    moveOrSwapCard(slot.id, activeCardId, activeSourceSlot);
  }

  function findSlotAtPoint(clientX: number, clientY: number): string | null {
    for (const slot of exercise.slots) {
      const el = slotRefs.current.get(slot.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - 10 &&
        clientX <= rect.right + 10 &&
        clientY >= rect.top - 10 &&
        clientY <= rect.bottom + 10
      ) {
        return slot.id;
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
        const overSlot = findSlotAtPoint(event.clientX, event.clientY);
        setHoveredSlotId(overSlot);
        setHoveredToolbar(
          Boolean(dragState.sourceSlotId) &&
            !overSlot &&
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
        const targetSlotId = findSlotAtPoint(event.clientX, event.clientY);
        if (!isSolved) {
          if (targetSlotId) {
            moveOrSwapCard(targetSlotId, dragState.card.id, dragState.sourceSlotId);
          } else if (dragState.sourceSlotId) {
            returnSlotCardToToolbar(dragState.sourceSlotId);
          }
        }
      }

      setDragState(null);
      setHoveredSlotId(null);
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
  }, [dragState, isSolved, placements, exercise.slots, prefs.lowSensory]);

  if (showIntro) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => setShowIntro(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowIntro(false);
          }
        }}
        className="flex-1 flex flex-col items-center justify-center px-6 py-10 cursor-pointer select-none"
      >
        <div
          className="w-full max-w-3xl rounded-[2rem] px-8 py-14 sm:py-20 text-center shadow-lg border-[3px] border-soft-border"
          style={{ backgroundColor: 'var(--lilac)' }}
        >
          <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-ink-muted m-0 mb-4">
            Nível {exercise.level} · {exercise.exerciseInLevel} de {exercise.totalInLevel}
          </p>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-ink m-0 leading-tight">
            {exercise.introQuestion}
          </h2>
        </div>
      </div>
    );
  }

  const isMultiSlot = exercise.slots.length > 1;
  const slotBoxClass = isMultiSlot
    ? 'w-[4.5rem] h-[4.5rem] sm:w-[5.25rem] sm:h-[5.25rem] md:w-[5.75rem] md:h-[5.75rem]'
    : 'w-[5.5rem] h-[5.5rem] sm:w-[6.75rem] sm:h-[6.75rem] md:w-[7.25rem] md:h-[7.25rem]';

  const animalImgClass =
    exercise.animalRows.length >= 3
      ? 'w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20'
      : 'w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24';

  return (
    <div className="flex flex-col justify-between gap-3 flex-1">
      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
        <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold bg-cream text-ink border-2 border-soft-border shadow-sm">
          Nível {exercise.level} · {exercise.exerciseInLevel} de {exercise.totalInLevel}
        </span>

        <section
          aria-label="Quadro de contagem de animais"
          className="w-full max-w-4xl rounded-[1.75rem] p-4 sm:p-6 md:p-7 space-y-5 sm:space-y-6 border-[3px] border-b-[5px] border-yellow-b shadow-md"
          style={{ backgroundColor: 'var(--yellow)' }}
        >
          <div className="w-full bg-cream border-[2.5px] border-ink/75 rounded-2xl px-4 py-3.5 sm:px-6 sm:py-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-3 shadow-sm">
            <span className="text-xl sm:text-2xl md:text-3xl font-extrabold text-ink">
              Eu vejo
            </span>

            {exercise.slots.map((slot, idx) => {
              const placedCardId = placements[slot.id];
              const placedCard = placedCardId ? cardById.get(placedCardId) : undefined;
              const isDraggingThisSlot =
                dragState?.isDragging && dragState.sourceSlotId === slot.id;
              const isHiddenForSwap = swapAnim?.targetSlotId === slot.id;
              const isHovered =
                hoveredSlotId === slot.id &&
                Boolean(dragState?.isDragging) &&
                dragState?.sourceSlotId !== slot.id;
              const isReady = (Boolean(activeCardId) && !placedCard) || isHovered;
              const isLast = idx === exercise.slots.length - 1;
              const isSecondToLast = idx === exercise.slots.length - 2;
              const meta = ANIMAL_META[slot.animal];

              return (
                <div key={slot.id} className="inline-flex items-center gap-2.5 sm:gap-3">
                  {placedCard ? (
                    <button
                      ref={(node) => {
                        slotRefs.current.set(slot.id, node);
                      }}
                      type="button"
                      disabled={isSolved}
                      onPointerDown={(e) => {
                        if (isSolved || e.button !== 0) return;
                        setDragState({
                          card: placedCard,
                          sourceSlotId: slot.id,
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
                        handleSlotClick(slot);
                      }}
                      aria-label={
                        isSolved
                          ? `Número ${placedCard.value} para ${slot.label}`
                          : `Trocar ou devolver número ${placedCard.value} de ${slot.label}`
                      }
                      className={`${slotBoxClass} rounded-2xl p-0 border-0 bg-transparent shadow-sm touch-none select-none transition-transform duration-150 ${
                        isHiddenForSwap
                          ? 'opacity-0'
                          : isDraggingThisSlot
                            ? 'opacity-25 scale-95 cursor-grabbing'
                            : isHovered
                              ? 'scale-105 ring-[3px] ring-hud-blue'
                              : isSolved
                                ? 'cursor-default'
                                : 'cursor-grab hover:scale-[1.03]'
                      }`}
                    >
                      <NumberDeckCard value={placedCard.value} />
                    </button>
                  ) : (
                    <button
                      ref={(node) => {
                        slotRefs.current.set(slot.id, node);
                      }}
                      type="button"
                      onClick={() => handleSlotClick(slot)}
                      aria-label={`Espaço para quantidade de ${slot.label}`}
                      className={`${slotBoxClass} rounded-2xl border-[2.5px] border-solid flex items-center justify-center cursor-pointer transition-all ${
                        isHovered
                          ? 'bg-sky-pastel/40 border-hud-blue scale-[1.04] shadow-md'
                          : isReady
                            ? 'bg-sky-pastel/20 border-hud-blue hover:bg-sky-pastel/35'
                            : 'bg-card border-ink/50 hover:border-hud-blue'
                      }`}
                    >
                      <span className="sr-only">Colocar quantidade de {slot.label}</span>
                    </button>
                  )}

                  <span className="inline-flex flex-col items-center leading-none">
                    <img
                      src={meta.image}
                      alt=""
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-8 sm:h-8 object-contain mb-0.5 select-none pointer-events-none"
                    />
                    <span className="text-lg sm:text-2xl md:text-3xl font-extrabold text-ink">
                      {slot.label}
                      {isLast ? '.' : isSecondToLast ? '' : ','}
                    </span>
                  </span>

                  {isSecondToLast && (
                    <span className="text-lg sm:text-2xl md:text-3xl font-extrabold text-ink">
                      e
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-4 sm:space-y-5 py-1">
            {exercise.animalRows.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className="relative flex items-center justify-evenly gap-3 sm:gap-5 px-3 sm:px-6 min-h-[4.75rem] sm:min-h-[6rem]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-2 sm:inset-x-4 top-1/2 -translate-y-1/2 h-10 sm:h-12 rounded-xl bg-cream/95 shadow-sm"
                />
                {row.map((animal, colIdx) => {
                  const meta = ANIMAL_META[animal];
                  return (
                    <img
                      key={`${rowIdx}-${colIdx}`}
                      src={meta.image}
                      alt={meta.singular}
                      className={`relative z-10 ${animalImgClass} object-contain select-none pointer-events-none drop-shadow-sm`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1rem)] max-w-4xl pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          ref={toolbarRef}
          aria-label="Números disponíveis para arrastar ou selecionar"
          onClick={(e) => e.stopPropagation()}
          className={`relative z-10 w-full min-h-[6.25rem] sm:min-h-[7.75rem] rounded-[1.35rem] px-3 pb-3 pt-1 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible transition-all duration-150 ${
            hoveredToolbar ? 'ring-4 ring-sky-pastel/80 scale-[1.01]' : ''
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
                      sourceSlotId: null,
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
                  <NumberDeckCard value={card.value} />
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
          <NumberDeckCard value={swapAnim.card.value} />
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
          <NumberDeckCard value={dragState.card.value} />
        </div>
      )}
    </div>
  );
}
