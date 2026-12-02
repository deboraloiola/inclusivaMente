import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import {
  buildModule1Exercise,
  getCanonicalDotRows,
  getCanonicalLineRows,
  isCardMatchForSlot,
  MODULE1_WORDS,
  type Module1CardSpec,
  type Module1SlotSpec,
  type RepresentationKind
} from '../../lib/module1Levels';
import { playUiSound } from '../../lib/uiSounds';
import { isNumberTracingPhase } from '../../lib/numberTracePaths';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { NumberTracingActivity } from './NumberTracingActivity';

interface Module1NumerosProps {
  faseId: string;
  round: number;
  sessionSeed?: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const CARD_BG_VAR: Record<RepresentationKind, string> = {
  numeral: 'var(--deck-card-lilac)',
  bolinhas: 'var(--deck-card-mint)',
  palavra: 'var(--deck-card-sky)',
  linhas: 'var(--deck-card-peach)'
};

function RepresentationVisual({
  kind,
  value,
  variant
}: {
  kind: RepresentationKind;
  value: number;
  variant: 'header' | 'card';
}) {
  if (kind === 'numeral') {
    const sizeClass =
      variant === 'header' ? 'text-4xl sm:text-5xl md:text-6xl' : 'text-3xl sm:text-4xl md:text-5xl';
    return (
      <span className={`${sizeClass} font-extrabold text-ink leading-none select-none`}>
        {value}
      </span>
    );
  }

  if (kind === 'palavra') {
    const word = MODULE1_WORDS[value] ?? String(value);
    const sizeClass =
      variant === 'header'
        ? word.length >= 6
          ? 'text-2xl sm:text-3xl'
          : 'text-3xl sm:text-4xl'
        : word.length >= 6
          ? 'text-lg sm:text-xl md:text-2xl'
          : 'text-xl sm:text-2xl md:text-3xl';
    return (
      <span className={`${sizeClass} font-extrabold text-ink leading-none select-none`}>
        {word}
      </span>
    );
  }

  if (kind === 'linhas') {
    const rows = getCanonicalLineRows(value);
    const isMultiRow = rows.length > 1;
    const barClass =
      variant === 'header'
        ? isMultiRow
          ? 'w-2 h-6 sm:w-2.5 sm:h-7'
          : 'w-2.5 h-10 sm:w-3 sm:h-12'
        : isMultiRow
          ? 'w-1.5 h-5 sm:w-2 sm:h-6'
          : 'w-2 h-9 sm:w-2.5 sm:h-10';
    const rowGapClass = variant === 'header' ? 'gap-1.5' : 'gap-1.5';
    const colGapClass =
      variant === 'header'
        ? isMultiRow
          ? 'gap-1.5'
          : 'gap-2.5'
        : isMultiRow
          ? 'gap-1.5'
          : 'gap-2';

    return (
      <span
        className={`inline-flex flex-col items-center justify-center ${rowGapClass}`}
        aria-hidden="true"
      >
        {rows.map((count, rowIdx) => (
          <span
            key={rowIdx}
            className={`inline-flex flex-nowrap items-center justify-center ${colGapClass}`}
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
    const dieBoxClass =
      variant === 'header'
        ? 'w-11 h-11 sm:w-14 sm:h-14'
        : 'w-10 h-10 sm:w-12 sm:h-12';
    const dieDotClass =
      variant === 'header'
        ? 'w-3.5 h-3.5 sm:w-4 sm:h-4'
        : 'w-3 h-3 sm:w-3.5 sm:h-3.5';

    return (
      <span
        className={`relative inline-block ${dieBoxClass} shrink-0`}
        aria-hidden="true"
      >
        <span className={`absolute top-0 left-0 ${dieDotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute top-0 right-0 ${dieDotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${dieDotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute bottom-0 left-0 ${dieDotClass} rounded-full bg-amber border-2 border-amber-b`} />
        <span className={`absolute bottom-0 right-0 ${dieDotClass} rounded-full bg-amber border-2 border-amber-b`} />
      </span>
    );
  }

  const dotRows = getCanonicalDotRows(value);
  const isThreeRows = dotRows.length >= 3;
  const dotClass =
    variant === 'header'
      ? isThreeRows
        ? 'w-3.5 h-3.5 sm:w-4 sm:h-4'
        : dotRows.length === 2
          ? 'w-4 h-4 sm:w-5 sm:h-5'
          : 'w-5 h-5 sm:w-6 sm:h-6'
      : isThreeRows
        ? 'w-3 h-3 sm:w-3.5 sm:h-3.5'
        : dotRows.length === 2
          ? 'w-3.5 h-3.5 sm:w-5 sm:h-5'
          : 'w-5 h-5 sm:w-6 sm:h-6';
  const dotGapClass =
    variant === 'header'
      ? isThreeRows
        ? 'gap-1'
        : 'gap-1.5'
      : 'gap-1';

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

function DeckRepresentationCard({
  kind,
  value,
  className = ''
}: {
  kind: RepresentationKind;
  value: number;
  className?: string;
}) {
  return (
    <div
      className={`w-full h-full rounded-2xl p-2 sm:p-2.5 flex items-center justify-center select-none ${className}`}
      style={{ backgroundColor: CARD_BG_VAR[kind] }}
    >
      <div className="w-full h-full rounded-xl bg-cream flex items-center justify-center px-2 py-2 shadow-[0_3px_8px_rgba(35,42,52,0.12)]">
        <RepresentationVisual kind={kind} value={value} variant="card" />
      </div>
    </div>
  );
}

function describeItem(kind: RepresentationKind, value: number): string {
  if (kind === 'numeral') return `número ${value}`;
  if (kind === 'palavra') return `palavra ${MODULE1_WORDS[value] ?? value}`;
  if (kind === 'linhas') return `${value} ${value === 1 ? 'linha' : 'linhas'}`;
  return `${value} ${value === 1 ? 'bolinha' : 'bolinhas'}`;
}

interface DragState {
  card: Module1CardSpec;
  sourceSlotId: string | null;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

interface SwapAnimationState {
  card: Module1CardSpec;
  targetSlotId: string;
  fromLeft: number;
  fromTop: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
  started: boolean;
}

export function Module1Numeros({
  faseId,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: Module1NumerosProps) {
  if (isNumberTracingPhase(faseId)) {
    return (
      <NumberTracingActivity
        faseId={faseId}
        round={round}
        sessionSeed={sessionSeed}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  return (
    <Module1MatchingBoard
      faseId={faseId}
      round={round}
      sessionSeed={sessionSeed}
      onHint={onHint}
      onRoundComplete={onRoundComplete}
    />
  );
}

function Module1MatchingBoard({
  faseId,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: Module1NumerosProps) {
  const { prefs } = useSensory();
  const exercise = useMemo(
    () => buildModule1Exercise(faseId, round, sessionSeed),
    [faseId, round, sessionSeed]
  );

  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [hoveredToolbar, setHoveredToolbar] = useState(false);
  const [swapAnim, setSwapAnim] = useState<SwapAnimationState | null>(null);

  const slotRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const toolbarRef = useRef<HTMLElement | null>(null);
  const suppressNextClickRef = useRef(false);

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
        return card ? isCardMatchForSlot(slot, card) : false;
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
      return c ? isCardMatchForSlot(s, c) : false;
    });

    if (allCorrect) {
      onHint('');
    } else if (allFilled) {
      onHint('Quase lá! Arraste uma peça para trocar de lugar ou devolver.');
    } else {
      onHint('');
    }
  }

  function triggerSwapAnimation(
    displacedCard: Module1CardSpec,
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

    let didSwap = false;
    if (sourceSlotId) {
      delete nextPlacements[sourceSlotId];
      if (existingInTarget && existingInTarget !== cardId) {
        nextPlacements[sourceSlotId] = existingInTarget;
        didSwap = true;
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
    playUiSound(didSwap ? 'swap' : 'slotPlace');
    evaluatePlacements(nextPlacements);
  }

  function returnSlotCardToToolbar(slotId: string) {
    if (!placements[slotId]) return;
    const nextPlacements = { ...placements };
    delete nextPlacements[slotId];
    setPlacements(nextPlacements);
    setActiveCardId(null);
    playUiSound('clickSoft');
    onHint('');
  }

  function handleSlotClick(slot: Module1SlotSpec) {
    if (isSolved) return;

    const currentCardId = placements[slot.id];

    if (!activeCardId) {
      if (currentCardId) {
        returnSlotCardToToolbar(slot.id);
      } else {
        onHint('Arraste uma carta lá de baixo ou toque nela e depois no espaço.');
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
          Boolean(dragState.sourceSlotId) && !overSlot && isPointOverToolbar(event.clientX, event.clientY)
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

  const isThreeCols = exercise.slots.length === 3;
  const gridColsClass = isThreeCols ? 'grid-cols-3' : 'grid-cols-2';
  const boardMaxWidthClass = isThreeCols ? 'max-w-4xl' : 'max-w-3xl';
  const slotSizeClass = isThreeCols
    ? 'w-[5.25rem] h-[5.25rem] sm:w-[7.5rem] sm:h-[7.5rem] md:w-[8.75rem] md:h-[8.75rem]'
    : 'w-[4.75rem] h-[4.75rem] sm:w-[7.25rem] sm:h-[7.25rem] md:w-[8.75rem] md:h-[8.75rem]';

  return (
    <div className="flex flex-col justify-between gap-2 flex-1 min-h-0">
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center py-0.5">
        <section
          aria-label={`Desafio de associação — Nível ${exercise.level}`}
          className={`w-full ${boardMaxWidthClass} bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-2xl overflow-hidden shadow-sm`}
        >
          <div className={`grid ${gridColsClass} bg-ink/70 gap-[2.5px]`}>
            {exercise.slots.map((slot) => {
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
              const slotDescription = describeItem(slot.targetKind, slot.targetValue);

              return (
                <div
                  key={slot.id}
                  className={`bg-cream ${
                    isThreeCols
                      ? 'px-2 py-2.5 sm:px-6 sm:py-5'
                      : 'px-3 py-2 sm:px-8 sm:py-4'
                  } flex flex-col items-center justify-between gap-1.5 sm:gap-3`}
                >
                  <div className="min-h-[2.75rem] sm:min-h-[3.5rem] flex items-center justify-center">
                    <RepresentationVisual
                      kind={slot.targetKind}
                      value={slot.targetValue}
                      variant="header"
                    />
                  </div>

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
                          ? `Carta ${describeItem(placedCard.kind, placedCard.value)} encaixada em ${slotDescription}`
                          : `Arrastar ou devolver carta ${describeItem(placedCard.kind, placedCard.value)} do espaço de ${slotDescription}`
                      }
                      className={`${slotSizeClass} rounded-2xl p-0 border-0 bg-transparent shadow-sm touch-none select-none transition-transform duration-150 ${
                        isHiddenForSwap
                          ? 'opacity-0'
                          : isDraggingThisSlot
                            ? 'opacity-25 scale-95 cursor-grabbing'
                            : isHovered
                              ? 'scale-105 ring-[3px] ring-hud-blue'
                              : isSolved
                                ? 'cursor-default'
                                : 'cursor-grab hover:scale-[1.02]'
                      }`}
                    >
                      <DeckRepresentationCard
                        kind={placedCard.kind}
                        value={placedCard.value}
                      />
                    </button>
                  ) : (
                    <button
                      ref={(node) => {
                        slotRefs.current.set(slot.id, node);
                      }}
                      type="button"
                      onClick={() => handleSlotClick(slot)}
                      aria-label={
                        activeCardId
                          ? `Colocar carta selecionada no espaço de ${slotDescription}`
                          : `Espaço vazio de ${slotDescription}`
                      }
                      className={`${slotSizeClass} rounded-2xl border-[2.5px] border-solid flex items-center justify-center cursor-pointer transition-all ${
                        isHovered
                          ? 'bg-sky-pastel/40 border-hud-blue scale-[1.04] shadow-md'
                          : isReady
                            ? 'bg-sky-pastel/20 border-hud-blue hover:bg-sky-pastel/35'
                            : 'bg-card border-soft-border hover:border-hud-blue'
                      }`}
                    >
                      <span className="sr-only">
                        {isReady ? 'Solte ou toque para encaixar aqui' : 'Espaço para encaixar'}
                      </span>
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
          aria-label="Cartas disponíveis para arrastar ou selecionar"
          onClick={(e) => e.stopPropagation()}
          className={`relative z-10 w-full min-h-[6.25rem] sm:min-h-[7.75rem] rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible transition-all duration-150 ${
            hoveredToolbar ? 'ring-4 ring-sky-pastel/80' : ''
          }`}
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="w-full max-w-4xl mx-auto flex flex-nowrap items-end justify-start sm:justify-center gap-2.5 sm:gap-3.5 overflow-visible">
            {unplacedCards.map((card) => {
              const isActive = activeCardId === card.id;
              const isBeingDragged =
                dragState?.isDragging && dragState.card.id === card.id;

              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={`Carta ${describeItem(card.kind, card.value)}`}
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
                  <DeckRepresentationCard kind={card.kind} value={card.value} />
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
          <DeckRepresentationCard kind={swapAnim.card.kind} value={swapAnim.card.value} />
        </div>
      )}

      {dragState?.isDragging && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none w-[6.75rem] h-[6.75rem] sm:w-[8.25rem] sm:h-[8.25rem]"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: prefs.lowSensory
              ? 'translate(-50%, -50%)'
              : 'translate(-50%, -50%) scale(1.06) rotate(-2deg)',
            filter: 'drop-shadow(0 16px 24px rgba(24, 30, 42, 0.28))'
          }}
        >
          <DeckRepresentationCard
            kind={dragState.card.kind}
            value={dragState.card.value}
          />
        </div>
      )}
    </div>
  );
}
