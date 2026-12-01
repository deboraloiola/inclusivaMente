import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { getCanonicalDotRows } from '../../lib/module1Levels';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

interface Module5OperacoesProps {
  faseId?: string;
  subetapa: string;
  round: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

interface OperationProblem {
  a: number;
  op: string;
  b: number;
  ans: number;
  opts: number[];
}

interface OptionCard {
  id: string;
  value: number;
}

interface DragState {
  card: OptionCard;
  fromSlot: boolean;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

const PROBLEMS: Record<string, OperationProblem[]> = {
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

function getOperationLevel(faseId?: string): 1 | 2 | 3 | 4 {
  if (faseId === 'operacoes-nivel-2') return 2;
  if (faseId === 'operacoes-nivel-3') return 3;
  if (faseId === 'operacoes-nivel-4') return 4;
  return 1;
}

function SymbolDotsVisual({ value, size = 'board' }: { value: number; size?: 'board' | 'card' }) {
  const rows = getCanonicalDotRows(value);
  const maxCols = Math.max(...rows);
  const isDense = rows.length >= 3 || maxCols >= 5;
  const dotClass =
    size === 'board'
      ? isDense
        ? 'w-4 h-4 sm:w-5 sm:h-5'
        : rows.length === 2
          ? 'w-5 h-5 sm:w-6 sm:h-6'
          : 'w-6 h-6 sm:w-7 sm:h-7'
      : isDense
        ? 'w-3.5 h-3.5 sm:w-4 sm:h-4'
        : rows.length === 2
          ? 'w-4 h-4 sm:w-5 sm:h-5'
          : 'w-5 h-5 sm:w-6 sm:h-6';

  return (
    <span className="inline-flex flex-col items-center justify-center gap-1" aria-hidden="true">
      {rows.map((count, rowIdx) => (
        <span key={rowIdx} className="inline-flex flex-nowrap items-center justify-center gap-1">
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

function OperandTile({ value, mode }: { value: number; mode: 'number' | 'symbol' }) {
  return (
    <div
      className="w-[6.25rem] h-[6.25rem] sm:w-[7.75rem] sm:h-[7.75rem] md:w-[8.75rem] md:h-[8.75rem] rounded-2xl p-2 sm:p-2.5 flex items-center justify-center shadow-sm"
      style={{
        backgroundColor: mode === 'symbol' ? 'var(--deck-card-mint)' : 'var(--deck-card-lilac)'
      }}
    >
      <div className="w-full h-full rounded-xl bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.1)]">
        {mode === 'symbol' ? (
          <SymbolDotsVisual value={value} size="board" />
        ) : (
          <span className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-ink leading-none select-none">
            {value}
          </span>
        )}
      </div>
    </div>
  );
}

function AnswerDeckCard({ value, mode }: { value: number; mode: 'number' | 'symbol' }) {
  return (
    <div
      className="w-full h-full rounded-2xl p-2 sm:p-2.5 flex items-center justify-center select-none"
      style={{
        backgroundColor: mode === 'symbol' ? 'var(--deck-card-mint)' : 'var(--deck-card-lilac)'
      }}
    >
      <div className="w-full h-full rounded-xl bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.12)]">
        {mode === 'symbol' ? (
          <SymbolDotsVisual value={value} size="card" />
        ) : (
          <span className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-ink leading-none select-none">
            {value}
          </span>
        )}
      </div>
    </div>
  );
}

export function Module5Operacoes({
  faseId,
  subetapa,
  round,
  onHint,
  onRoundComplete
}: Module5OperacoesProps) {
  const { prefs } = useSensory();
  const level = getOperationLevel(faseId);
  const list = PROBLEMS[subetapa] ?? PROBLEMS['Adição'];
  const problem = list[round % list.length];

  const leftMode: 'number' | 'symbol' =
    level === 1 ? 'number' : level === 2 ? (round % 2 === 0 ? 'number' : 'symbol') : 'symbol';
  const rightMode: 'number' | 'symbol' =
    level === 1 ? 'number' : level === 2 ? (round % 2 === 0 ? 'symbol' : 'number') : 'symbol';
  const answerMode: 'number' | 'symbol' = level === 4 ? 'symbol' : 'number';

  const cards = useMemo<OptionCard[]>(() => {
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
  }, [level, round, problem]);

  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [placedCardId, setPlacedCardId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [isHoveringSlot, setIsHoveringSlot] = useState(false);
  const [hoveredToolbar, setHoveredToolbar] = useState(false);

  const slotRef = useRef<HTMLButtonElement | null>(null);
  const toolbarRef = useRef<HTMLElement | null>(null);
  const suppressNextClickRef = useRef(false);

  const cardById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const placedCard = placedCardId ? cardById.get(placedCardId) : undefined;
  const unplacedCards = useMemo(
    () => cards.filter((c) => c.id !== placedCardId),
    [cards, placedCardId]
  );
  const isSolved = placedCard?.value === problem.ans;

  function placeCard(cardId: string) {
    const card = cardById.get(cardId);
    if (!card) return;
    setPlacedCardId(cardId);
    setActiveCardId(null);
    if (card.value === problem.ans) {
      onHint('');
    } else {
      onHint('Quase lá! Toque ou arraste a resposta para tentar outro resultado.');
    }
  }

  function returnToToolbar() {
    setPlacedCardId(null);
    setActiveCardId(null);
    onHint('');
  }

  function handleSlotClick() {
    if (isSolved) return;
    if (!activeCardId) {
      if (placedCardId) {
        returnToToolbar();
      } else {
        onHint('Arraste a resposta lá de baixo ou toque nela e depois no quadrado.');
      }
      return;
    }
    placeCard(activeCardId);
  }

  function isPointOverSlot(clientX: number, clientY: number): boolean {
    const el = slotRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      clientX >= rect.left - 12 &&
      clientX <= rect.right + 12 &&
      clientY >= rect.top - 12 &&
      clientY <= rect.bottom + 12
    );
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
        const overSlot = isPointOverSlot(event.clientX, event.clientY);
        setIsHoveringSlot(overSlot && !dragState.fromSlot);
        setHoveredToolbar(
          dragState.fromSlot && !overSlot && isPointOverToolbar(event.clientX, event.clientY)
        );
      }
      setDragState((prev) =>
        prev ? { ...prev, x: event.clientX, y: event.clientY, isDragging: movedEnough } : null
      );
    }

    function handlePointerUp(event: PointerEvent) {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      if (dragState.isDragging) {
        suppressNextClickRef.current = true;
        const overSlot = isPointOverSlot(event.clientX, event.clientY);
        if (!isSolved) {
          if (overSlot && !dragState.fromSlot) {
            placeCard(dragState.card.id);
          } else if (!overSlot && dragState.fromSlot) {
            returnToToolbar();
          }
        }
      }
      setDragState(null);
      setIsHoveringSlot(false);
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
  }, [dragState, isSolved, cardById, problem.ans]);

  return (
    <div className="flex flex-col justify-between gap-3 flex-1">
      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
        <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold bg-cream text-ink border-2 border-soft-border shadow-sm">
          {subetapa || 'Adição'} · Nível {level} · {round + 1} de 3
        </span>

        <section
          aria-label="Quadro de operação matemática"
          className="w-full max-w-4xl bg-cream border-[3px] border-b-[5px] border-ink/75 rounded-[1.75rem] px-4 py-8 sm:px-8 sm:py-12 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 md:gap-6">
            <OperandTile value={problem.a} mode={leftMode} />

            <span className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-ink select-none">
              {problem.op}
            </span>

            <OperandTile value={problem.b} mode={rightMode} />

            <span className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-ink select-none">
              =
            </span>

            {placedCard ? (
              <button
                ref={slotRef}
                type="button"
                disabled={isSolved}
                onPointerDown={(e) => {
                  if (isSolved || e.button !== 0) return;
                  setDragState({
                    card: placedCard,
                    fromSlot: true,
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
                  handleSlotClick();
                }}
                aria-label={`Resposta colocada: ${placedCard.value}`}
                className={`w-[6.25rem] h-[6.25rem] sm:w-[7.75rem] sm:h-[7.75rem] md:w-[8.75rem] md:h-[8.75rem] rounded-2xl p-0 border-0 bg-transparent shadow-sm touch-none select-none transition-transform duration-150 ${
                  dragState?.isDragging && dragState.fromSlot
                    ? 'opacity-25 scale-95 cursor-grabbing'
                    : isSolved
                      ? 'cursor-default ring-4 ring-mint-active'
                      : 'cursor-grab hover:scale-[1.03]'
                }`}
              >
                <AnswerDeckCard value={placedCard.value} mode={answerMode} />
              </button>
            ) : (
              <button
                ref={slotRef}
                type="button"
                onClick={handleSlotClick}
                aria-label="Espaço para colocar o resultado da operação"
                className={`w-[6.25rem] h-[6.25rem] sm:w-[7.75rem] sm:h-[7.75rem] md:w-[8.75rem] md:h-[8.75rem] rounded-2xl border-[3px] border-solid flex items-center justify-center cursor-pointer transition-all ${
                  isHoveringSlot
                    ? 'bg-sky-pastel/40 border-hud-blue scale-[1.04] shadow-md'
                    : activeCardId
                      ? 'bg-sky-pastel/20 border-hud-blue hover:bg-sky-pastel/35'
                      : 'bg-card border-ink/50 hover:border-hud-blue'
                }`}
              >
                <span className="text-4xl font-extrabold text-ink-muted/60 select-none">?</span>
              </button>
            )}
          </div>
        </section>
      </div>

      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1rem)] max-w-4xl pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          ref={toolbarRef}
          aria-label="Respostas disponíveis para arrastar ou selecionar"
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
                  aria-label={`Resposta ${card.value}`}
                  onPointerDown={(e) => {
                    if (isSolved || e.button !== 0) return;
                    setDragState({
                      card,
                      fromSlot: false,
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
                  <AnswerDeckCard value={card.value} mode={answerMode} />
                </button>
              );
            })}
          </div>
        </nav>
      </div>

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
          <AnswerDeckCard value={dragState.card.value} mode={answerMode} />
        </div>
      )}
    </div>
  );
}
