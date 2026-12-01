import { useEffect, useMemo, useRef, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';

interface TenFrameActivityProps {
  faseId: string;
  subetapa: string;
  round: number;
  sessionSeed?: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

interface NumberCardItem {
  id: string;
  value: number;
}

interface DragState {
  card: NumberCardItem;
  fromSlot: boolean;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

const TARGETS_1_TO_10 = [6, 9, 4, 8, 7, 10, 5, 3];
const TARGETS_11_TO_20 = [12, 16, 14, 17, 13, 19, 15, 11];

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

function buildOptions(
  target: number,
  minVal: number,
  maxVal: number,
  seed: number
): NumberCardItem[] {
  const candidates = [target - 2, target - 1, target + 1, target + 2, target - 3, target + 3];
  const distractors: number[] = [];
  for (const c of candidates) {
    if (c >= minVal && c <= maxVal && c !== target && !distractors.includes(c)) {
      distractors.push(c);
    }
    if (distractors.length === 3) break;
  }

  const raw: NumberCardItem[] = [
    { id: `tf-target-${target}`, value: target },
    ...distractors.map((value, idx) => ({ id: `tf-dist-${idx}-${value}`, value }))
  ];

  const shuffled = seededShuffle(raw, seed);
  const targetIdx = shuffled.findIndex((item) => item.value === target);
  if (targetIdx > 2 && shuffled.length >= 3) {
    const pos = seed % 3;
    const tmp = shuffled[pos];
    shuffled[pos] = shuffled[targetIdx];
    shuffled[targetIdx] = tmp;
  }
  return shuffled;
}

function NumberDeckCard({ value, inSlot = false }: { value: number; inSlot?: boolean }) {
  if (inSlot) {
    return (
      <div className="w-full h-full rounded-[1.25rem] bg-[#FFFDF9] border-[4px] border-[#4E8C5B] flex items-center justify-center shadow-sm select-none">
        <span className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-[#23272E] leading-none select-none">
          {value}
        </span>
      </div>
    );
  }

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

function TenFrameGrid({
  filledCount,
  startNumber,
  starSrc,
  showNumbers
}: {
  filledCount: number;
  startNumber: number;
  starSrc: string;
  showNumbers: boolean;
}) {
  return (
    <div className="grid grid-cols-5 border-[3px] border-[#262A30] bg-[#FFFDF9] overflow-visible rounded-[4px]">
      {Array.from({ length: 10 }).map((_, idx) => {
        const isFilled = idx < filledCount;
        const isLastCol = idx % 5 === 4;
        const isBottomRow = idx >= 5;
        return (
          <div
            key={idx}
            className={`relative w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 flex items-center justify-center overflow-visible ${
              !isLastCol ? 'border-r-[3px] border-[#262A30]' : ''
            } ${!isBottomRow ? 'border-b-[3px] border-[#262A30]' : ''}`}
          >
            {isFilled && (
              <>
                <img
                  src={starSrc}
                  alt=""
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[132%] h-[132%] max-w-none object-contain z-10 pointer-events-none select-none drop-shadow-sm"
                />
                {showNumbers && (
                  <span className="relative z-20 text-xs sm:text-sm font-extrabold text-[#23272E] bg-[#FFFDF9]/92 rounded-full px-1.5 leading-tight shadow-sm select-none pointer-events-none">
                    {startNumber + idx}
                  </span>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function TenFrameActivity({
  faseId,
  subetapa,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: TenFrameActivityProps) {
  const { prefs } = useSensory();
  const level = faseId === 'estrelas-nivel-2' ? 2 : 1;
  const showNumbers = level === 1;
  const useDoubleFrame = subetapa === '11 a 20';

  const target = useMemo(() => {
    const pool = useDoubleFrame ? TARGETS_11_TO_20 : TARGETS_1_TO_10;
    const idx = (round + (sessionSeed - 1) * 3) % pool.length;
    return pool[idx];
  }, [useDoubleFrame, round, sessionSeed]);

  const minOpt = useDoubleFrame ? 11 : 1;
  const maxOpt = useDoubleFrame ? 20 : 10;

  const cards = useMemo(
    () => buildOptions(target, minOpt, maxOpt, target * 37 + round * 19 + sessionSeed * 13),
    [target, minOpt, maxOpt, round, sessionSeed]
  );

  const [showIntro, setShowIntro] = useState(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [placedCardId, setPlacedCardId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [isHoveringSlot, setIsHoveringSlot] = useState(false);
  const [hoveredToolbar, setHoveredToolbar] = useState(false);

  const slotRef = useRef<HTMLButtonElement | null>(null);
  const toolbarRef = useRef<HTMLElement | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    setShowIntro(true);
    const timeout = window.setTimeout(() => {
      setShowIntro(false);
    }, 3000);
    return () => window.clearTimeout(timeout);
  }, [faseId, subetapa, round, sessionSeed]);

  useEffect(() => {
    setActiveCardId(null);
    setPlacedCardId(null);
    onHint('');
  }, [target]);

  const cardById = useMemo(
    () => new Map(cards.map((card) => [card.id, card])),
    [cards]
  );

  const placedCard = placedCardId ? cardById.get(placedCardId) : undefined;
  const unplacedCards = useMemo(
    () => cards.filter((card) => card.id !== placedCardId),
    [cards, placedCardId]
  );
  const isSolved = placedCard?.value === target;

  const starSrc =
    prefs.temaVisual === 'cartoon'
      ? '/images/stars/star_draw.webp'
      : '/images/stars/star_solid.webp';

  function placeCard(cardId: string) {
    const card = cardById.get(cardId);
    if (!card) return;
    setPlacedCardId(cardId);
    setActiveCardId(null);
    if (card.value === target) {
      onHint('');
    } else {
      onHint('Quase lá! Conte as estrelas com calma e troque o número se precisar.');
    }
  }

  function returnCardToToolbar() {
    setPlacedCardId(null);
    setActiveCardId(null);
    onHint('');
  }

  function handleSlotClick() {
    if (isSolved) return;
    if (!activeCardId) {
      if (placedCardId) {
        returnCardToToolbar();
      } else {
        onHint('Arraste um número lá de baixo ou toque nele e depois no quadrado.');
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
        const overSlot = isPointOverSlot(event.clientX, event.clientY);
        if (!isSolved) {
          if (overSlot && !dragState.fromSlot) {
            placeCard(dragState.card.id);
          } else if (!overSlot && dragState.fromSlot) {
            returnCardToToolbar();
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
  }, [dragState, isSolved, target, cardById]);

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
            Nível {level} · {round + 1} de 3
          </p>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-ink m-0 leading-tight">
            Quantas estrelas você vê?
          </h2>
        </div>
      </div>
    );
  }

  const topFrameCount = Math.min(10, target);
  const bottomFrameCount = Math.max(0, target - 10);

  return (
    <div className="flex flex-col justify-between gap-3 flex-1">
      <div className="flex-1 flex flex-col items-center justify-center gap-3 py-1">
        <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold bg-cream text-ink border-2 border-soft-border shadow-sm">
          Nível {level} · {round + 1} de 3
        </span>

        <section
          aria-label="Cartão Ten-Frame com estrelas"
          className="w-full max-w-3xl bg-[#FFFDF9] rounded-[2rem] p-2.5 sm:p-3.5 shadow-[0_12px_28px_rgba(30,36,46,0.16)] overflow-visible"
        >
          <div className="w-full rounded-[1.5rem] border-[4px] border-[#DF8B8B] bg-[#FFFDF9] px-5 py-6 sm:px-8 sm:py-7 overflow-visible">
            <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-6 sm:gap-8 overflow-visible">
              <div className="flex flex-col items-center shrink-0">
                <div className="relative p-1.5 rounded-[1.5rem] border-[3px] border-[#262A30] bg-[#F7F0D4]">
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
                      aria-label={
                        isSolved
                          ? `Resposta ${placedCard.value} estrelas`
                          : `Devolver ou trocar número ${placedCard.value}`
                      }
                      className={`w-[7.5rem] h-[7.5rem] sm:w-[9.5rem] sm:h-[9.5rem] md:w-[10.5rem] md:h-[10.5rem] rounded-[1.25rem] p-0 border-0 bg-transparent touch-none select-none transition-transform duration-150 ${
                        dragState?.isDragging && dragState.fromSlot
                          ? 'opacity-25 scale-95 cursor-grabbing'
                          : isSolved
                            ? 'cursor-default'
                            : 'cursor-grab hover:scale-[1.02]'
                      }`}
                    >
                      <NumberDeckCard value={placedCard.value} inSlot />
                    </button>
                  ) : (
                    <button
                      ref={slotRef}
                      type="button"
                      onClick={handleSlotClick}
                      aria-label="Espaço para colocar a quantidade de estrelas"
                      className={`w-[7.5rem] h-[7.5rem] sm:w-[9.5rem] sm:h-[9.5rem] md:w-[10.5rem] md:h-[10.5rem] rounded-[1.25rem] border-0 flex items-center justify-center cursor-pointer transition-all ${
                        isHoveringSlot
                          ? 'bg-sky-pastel/45 scale-[1.03] shadow-inner'
                          : activeCardId
                            ? 'bg-sky-pastel/25 hover:bg-sky-pastel/40'
                            : 'bg-[#F7F0D4] hover:bg-[#EFE5BF]'
                      }`}
                    >
                      <span className="sr-only">Colocar quantidade de estrelas aqui</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center gap-4 sm:gap-5 overflow-visible">
                <TenFrameGrid
                  filledCount={topFrameCount}
                  startNumber={1}
                  starSrc={starSrc}
                  showNumbers={showNumbers}
                />
                {useDoubleFrame && (
                  <TenFrameGrid
                    filledCount={bottomFrameCount}
                    startNumber={11}
                    starSrc={starSrc}
                    showNumbers={showNumbers}
                  />
                )}
              </div>
            </div>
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
                  <NumberDeckCard value={card.value} />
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
          <NumberDeckCard value={dragState.card.value} />
        </div>
      )}
    </div>
  );
}
