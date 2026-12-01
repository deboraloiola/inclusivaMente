import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import {
  buildModule1Exercise,
  getCanonicalDotRows,
  getCanonicalLineRows,
  isCardMatchForSlot,
  MODULE1_WORDS,
  REPRESENTATION_LABELS,
  type Module1CardSpec,
  type Module1SlotSpec,
  type RepresentationKind
} from '../../lib/module1Levels';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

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
      variant === 'header' ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl';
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
          ? 'text-xl sm:text-2xl'
          : 'text-2xl sm:text-3xl'
        : word.length >= 6
          ? 'text-base sm:text-lg'
          : 'text-lg sm:text-xl';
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
          : 'w-2.5 h-10 sm:w-3 sm:h-11'
        : isMultiRow
          ? 'w-1.5 h-4 sm:w-1.5 sm:h-5'
          : 'w-2 h-7 sm:w-2 sm:h-8';
    const rowGapClass = variant === 'header' ? 'gap-1.5' : 'gap-1';
    const colGapClass =
      variant === 'header'
        ? isMultiRow
          ? 'gap-1.5'
          : 'gap-2'
        : isMultiRow
          ? 'gap-1'
          : 'gap-1.5';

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

  const dotRows = getCanonicalDotRows(value);
  const maxCols = Math.max(...dotRows);
  const isThreeRows = dotRows.length >= 3;
  const dotClass =
    variant === 'header'
      ? isThreeRows || maxCols >= 5
        ? 'w-4 h-4 sm:w-5 sm:h-5'
        : dotRows.length === 2
          ? 'w-5 h-5 sm:w-6 sm:h-6'
          : 'w-7 h-7 sm:w-8 sm:h-8'
      : isThreeRows || maxCols >= 5
        ? 'w-3 h-3 sm:w-3.5 sm:h-3.5'
        : dotRows.length === 2
          ? 'w-4 h-4 sm:w-4.5 sm:h-4.5'
          : 'w-5 h-5 sm:w-6 sm:h-6';
  const dotGapClass =
    variant === 'header'
      ? isThreeRows || maxCols >= 5
        ? 'gap-1'
        : 'gap-1.5'
      : isThreeRows || maxCols >= 5
        ? 'gap-0.5'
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
  const pillPadding = kind === 'bolinhas' || kind === 'linhas' ? 'px-2.5 py-2' : 'px-3 py-2.5';

  return (
    <div
      className={`w-full h-full rounded-2xl px-2 py-2.5 flex flex-col items-center justify-between select-none ${className}`}
      style={{ backgroundColor: CARD_BG_VAR[kind] }}
    >
      <div className="flex-1 w-full flex items-center justify-center">
        <div
          className={`min-w-[3.5rem] sm:min-w-[4.25rem] min-h-[3.1rem] sm:min-h-[3.6rem] ${pillPadding} rounded-2xl bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.12)]`}
        >
          <RepresentationVisual kind={kind} value={value} variant="card" />
        </div>
      </div>
      <span className="deck-card-label text-[0.84rem] sm:text-[0.96rem] font-extrabold tracking-tight leading-none pt-1">
        {REPRESENTATION_LABELS[kind]}
      </span>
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
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

export function Module1Numeros({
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

  const slotRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const suppressNextClickRef = useRef(false);

  const cardById = useMemo(
    () => new Map(exercise.cards.map((card) => [card.id, card])),
    [exercise.cards]
  );

  const placedCardIds = useMemo(() => new Set(Object.values(placements)), [placements]);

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
      onHint('Quase lá! Toque em uma peça que queira trocar para devolvê-la.');
    } else {
      onHint('');
    }
  }

  function placeCardInSlot(slotId: string, cardId: string) {
    const nextPlacements: Record<string, string> = { ...placements };
    for (const [existingSlotId, existingCardId] of Object.entries(nextPlacements)) {
      if (existingCardId === cardId) {
        delete nextPlacements[existingSlotId];
      }
    }
    nextPlacements[slotId] = cardId;
    setPlacements(nextPlacements);
    setActiveCardId(null);
    evaluatePlacements(nextPlacements);
  }

  function handleSlotClick(slot: Module1SlotSpec) {
    if (isSolved) return;

    const currentCardId = placements[slot.id];

    if (!activeCardId) {
      if (currentCardId) {
        const nextPlacements = { ...placements };
        delete nextPlacements[slot.id];
        setPlacements(nextPlacements);
        onHint('');
      } else {
        onHint('Arraste uma carta lá de baixo ou toque nela e depois no espaço.');
      }
      return;
    }

    placeCardInSlot(slot.id, activeCardId);
  }

  function findSlotAtPoint(clientX: number, clientY: number): string | null {
    for (const slot of exercise.slots) {
      const el = slotRefs.current.get(slot.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left - 8 &&
        clientX <= rect.right + 8 &&
        clientY >= rect.top - 8 &&
        clientY <= rect.bottom + 8
      ) {
        return slot.id;
      }
    }
    return null;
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
        setHoveredSlotId(findSlotAtPoint(event.clientX, event.clientY));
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
        if (targetSlotId && !isSolved) {
          placeCardInSlot(targetSlotId, dragState.card.id);
        }
      }

      setDragState(null);
      setHoveredSlotId(null);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragState, isSolved, placements, exercise.slots]);

  const gridColsClass = exercise.slots.length === 3 ? 'grid-cols-3' : 'grid-cols-2';
  const boardMaxWidthClass = exercise.slots.length === 3 ? 'max-w-2xl' : 'max-w-xl';
  const isThreeCols = exercise.slots.length === 3;
  const slotSizeClass = isThreeCols
    ? 'w-full max-w-[5.75rem] h-[6.6rem] sm:w-[6.75rem] sm:max-w-none sm:h-[8.35rem]'
    : 'w-[5.75rem] h-[7.15rem] sm:w-[6.75rem] sm:h-[8.35rem]';

  return (
    <div className="flex flex-col justify-between gap-3 flex-1">
      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
        <div className="flex flex-wrap items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold bg-cream text-ink border-2 border-soft-border shadow-sm">
            Nível {exercise.level} · {exercise.exerciseInLevel} de {exercise.totalInLevel}
          </span>
          <span className="text-sm sm:text-base font-extrabold text-ink bg-cream/85 px-3 py-1 rounded-full">
            {exercise.prompt}
          </span>
        </div>

        <section
          aria-label={`Desafio de associação — Nível ${exercise.level}`}
          className={`w-full ${boardMaxWidthClass} bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-2xl overflow-hidden shadow-sm`}
        >
          <div className={`grid ${gridColsClass} bg-ink/70 gap-[2.5px]`}>
            {exercise.slots.map((slot) => {
              const placedCardId = placements[slot.id];
              const placedCard = placedCardId ? cardById.get(placedCardId) : undefined;
              const isHovered = hoveredSlotId === slot.id && Boolean(dragState?.isDragging);
              const isReady = (Boolean(activeCardId) && !placedCard) || isHovered;
              const slotDescription = describeItem(slot.targetKind, slot.targetValue);

              return (
                <div
                  key={slot.id}
                  className={`bg-cream ${
                    isThreeCols ? 'px-2 py-3 sm:px-5 sm:py-4' : 'px-3 py-3.5 sm:px-5 sm:py-4'
                  } flex flex-col items-center justify-between gap-2.5`}
                >
                  <div className="min-h-[2.75rem] sm:min-h-[3.25rem] flex items-center justify-center">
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
                      onClick={() => handleSlotClick(slot)}
                      aria-label={
                        isSolved
                          ? `Carta ${describeItem(placedCard.kind, placedCard.value)} encaixada em ${slotDescription}`
                          : `Devolver carta ${describeItem(placedCard.kind, placedCard.value)} do espaço de ${slotDescription}`
                      }
                      className={`${slotSizeClass} rounded-2xl p-0 border-0 bg-transparent shadow-sm transition-transform ${
                        isHovered ? 'scale-105 ring-[3px] ring-hud-blue' : ''
                      } ${isSolved ? 'cursor-default' : 'cursor-pointer'}`}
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
                          ? 'bg-sky-pastel/40 border-hud-blue scale-[1.03] shadow-md'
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

      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-0.75rem)] pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          aria-label="Cartas disponíveis para arrastar ou selecionar"
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 rounded-[1.25rem] px-3 pb-2.5 pt-0 sm:px-7 sm:pb-3.5 shadow-xl overflow-visible"
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="flex flex-nowrap items-end gap-2 sm:gap-3.5 overflow-visible">
            {exercise.cards.map((card) => {
              const alreadyPlaced = placedCardIds.has(card.id);
              const isActive = activeCardId === card.id;
              const isBeingDragged =
                dragState?.isDragging && dragState.card.id === card.id;

              if (alreadyPlaced) {
                return (
                  <div
                    key={card.id}
                    aria-hidden="true"
                    className="w-[5.15rem] h-[6.5rem] sm:w-[6.5rem] sm:h-[8rem] shrink-0 -mt-3 sm:-mt-5 pointer-events-none"
                  />
                );
              }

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
                  className={`w-[5.15rem] h-[6.5rem] sm:w-[6.5rem] sm:h-[8rem] shrink-0 -mt-3 sm:-mt-5 rounded-2xl p-0 border-0 bg-transparent touch-none select-none transition-transform duration-150 ${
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

      {dragState?.isDragging && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none w-[5.75rem] h-[7.15rem] sm:w-[6.75rem] sm:h-[8.35rem]"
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
