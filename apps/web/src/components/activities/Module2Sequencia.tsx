import { useEffect, useMemo, useRef, useState } from 'react';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { isMinhocaPhase, MinhocaOrderActivity } from './MinhocaOrderActivity';

interface Module2SequenciaProps {
  faseId?: string;
  subetapa: string;
  round: number;
  sessionSeed?: number;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

interface SequenceRound {
  seq: (number | null)[];
  answer: number;
  options: number[];
}

interface DragState {
  value: number;
  source: 'deck' | 'slot';
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
}

function resolveRange(faseId: string | undefined, subetapa: string): '1-5' | '1-10' | '1-20' {
  if (faseId === 'sequencia-1-20' || subetapa === '1 a 20') return '1-20';
  if (faseId === 'sequencia-1-10' || subetapa === '1 a 10') return '1-10';
  return '1-5';
}

function getSequenceConfig(faseId: string | undefined, subetapa: string, round: number): SequenceRound {
  const range = resolveRange(faseId, subetapa);
  if (range === '1-20') {
    const sets: SequenceRound[] = [
      { seq: [11, 12, null, 14, 15], answer: 13, options: [12, 13, 16, 18] },
      { seq: [16, null, 18, 19, 20], answer: 17, options: [15, 17, 18, 20] },
      { seq: [10, 11, 12, 13, null], answer: 14, options: [14, 15, 16, 12] }
    ];
    return sets[round % sets.length];
  }
  if (range === '1-10') {
    const sets: SequenceRound[] = [
      { seq: [5, 6, null, 8, 9], answer: 7, options: [6, 7, 8, 10] },
      { seq: [4, null, 6, 7, 8], answer: 5, options: [3, 5, 6, 9] },
      { seq: [6, 7, 8, null, 10], answer: 9, options: [7, 9, 8, 10] }
    ];
    return sets[round % sets.length];
  }
  const sets: SequenceRound[] = [
    { seq: [1, 2, null, 4, 5], answer: 3, options: [2, 3, 4, 5] },
    { seq: [1, null, 3, 4, 5], answer: 2, options: [1, 2, 4, 5] },
    { seq: [1, 2, 3, 4, null], answer: 5, options: [2, 5, 3, 4] }
  ];
  return sets[round % sets.length];
}

export function Module2Sequencia({
  faseId,
  subetapa,
  round,
  sessionSeed = 1,
  onHint,
  onRoundComplete
}: Module2SequenciaProps) {
  if (isMinhocaPhase(faseId) && faseId) {
    return (
      <MinhocaOrderActivity
        faseId={faseId}
        round={round}
        sessionSeed={sessionSeed}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  return (
    <Module2SequenceGap
      faseId={faseId}
      subetapa={subetapa}
      round={round}
      onHint={onHint}
      onRoundComplete={onRoundComplete}
    />
  );
}

function Module2SequenceGap({
  faseId,
  subetapa,
  round,
  onHint,
  onRoundComplete
}: Module2SequenciaProps) {
  const config = useMemo(
    () => getSequenceConfig(faseId, subetapa, round),
    [faseId, subetapa, round]
  );

  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [placedValue, setPlacedValue] = useState<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState(false);

  const slotRef = useRef<HTMLButtonElement | null>(null);
  const deckRef = useRef<HTMLElement | null>(null);
  const suppressClickRef = useRef(false);

  const isSolved = placedValue === config.answer;

  useEffect(() => {
    setSelectedValue(null);
    setPlacedValue(null);
    setDragState(null);
    setHoveredSlot(false);
  }, [faseId, subetapa, round]);

  function placeValue(value: number) {
    setPlacedValue(value);
    setSelectedValue(null);
    playUiSound('slotPlace');
    if (value === config.answer) {
      onHint('');
    } else {
      onHint('Você pode arrastar outro número ou tocar para trocar.');
    }
  }

  function clearSlot() {
    setPlacedValue(null);
    setSelectedValue(null);
    playUiSound('clickSoft');
    onHint('');
  }

  function isPointInElement(el: HTMLElement | null, clientX: number, clientY: number, pad = 20): boolean {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    );
  }

  useEffect(() => {
    if (!dragState) return;

    function handlePointerMove(e: PointerEvent) {
      setDragState((prev) => {
        if (!prev) return null;
        const moved = Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 8;
        const active = prev.active || moved;
        if (active) {
          setHoveredSlot(isPointInElement(slotRef.current, e.clientX, e.clientY, 24));
        }
        return { ...prev, x: e.clientX, y: e.clientY, active };
      });
    }

    function handlePointerUp(e: PointerEvent) {
      const current = dragState;
      setDragState(null);
      setHoveredSlot(false);
      if (!current || !current.active) return;

      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (isPointInElement(slotRef.current, e.clientX, e.clientY, 24)) {
        placeValue(current.value);
        return;
      }

      if (
        current.source === 'slot' &&
        isPointInElement(deckRef.current, e.clientX, e.clientY, 36)
      ) {
        clearSlot();
      }
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragState, config.answer]);

  function handleSlotClick() {
    if (suppressClickRef.current || isSolved) return;
    if (selectedValue !== null) {
      placeValue(selectedValue);
      return;
    }
    if (placedValue !== null) {
      clearSlot();
      return;
    }
    onHint('Arraste um número ou toque em uma carta lá embaixo.');
  }

  const availableOptions = config.options.filter((n) => n !== placedValue);

  return (
    <div
      className="flex flex-col flex-1 min-h-0"
      onClick={() => {
        if (!suppressClickRef.current && selectedValue !== null) {
          setSelectedValue(null);
        }
      }}
    >
      <div className="flex-1 flex flex-col items-center justify-center px-3 pt-2 pb-36 sm:pb-44">
        <div
          className="w-full max-w-[44rem] rounded-[1.75rem] px-5 py-8 sm:px-8 sm:py-10 shadow-md border-2 border-[#D9CCB4]"
          style={{ backgroundColor: '#FFFDF9' }}
        >
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {config.seq.map((val, idx) =>
              val !== null ? (
                <div
                  key={idx}
                  className="w-[4.75rem] h-[4.75rem] sm:w-[6rem] sm:h-[6rem] rounded-[1.25rem] border-[3px] border-[#D9CCB4] bg-[#F7F3EA] flex items-center justify-center shadow-sm select-none"
                >
                  <span className="font-extrabold text-[2.25rem] sm:text-[2.75rem] leading-none text-[#262A30] tabular-nums">
                    {val}
                  </span>
                </div>
              ) : (
                <button
                  key={idx}
                  ref={slotRef}
                  type="button"
                  disabled={isSolved}
                  aria-label={
                    placedValue !== null
                      ? `Lacuna com número ${placedValue}`
                      : 'Lacuna vazia para completar a sequência'
                  }
                  onPointerDown={(e) => {
                    if (isSolved || placedValue === null || e.button !== 0) return;
                    setDragState({
                      value: placedValue,
                      source: 'slot',
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      active: false
                    });
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSlotClick();
                  }}
                  className={`relative w-[4.75rem] h-[4.75rem] sm:w-[6rem] sm:h-[6rem] rounded-[1.25rem] border-[3px] flex items-center justify-center transition-all touch-none select-none ${
                    isSolved
                      ? 'border-[#4E8C5B] bg-[#E8F6EC] shadow-md cursor-default'
                      : hoveredSlot
                        ? 'border-[#53B0DC] bg-[#E9F5FC] scale-[1.05] shadow-lg'
                        : placedValue !== null
                          ? 'border-[#8D72C8] bg-[#F3EEFC] shadow-sm cursor-grab active:cursor-grabbing'
                          : selectedValue !== null
                            ? 'border-[#53B0DC] border-dashed bg-[#F7F0D4] ring-4 ring-[#80CFF3]/40 cursor-pointer'
                            : 'border-[#262A30] border-dashed bg-[#F7F0D4] cursor-pointer hover:brightness-[0.98]'
                  }`}
                >
                  {placedValue !== null ? (
                    <span
                      className={`font-extrabold text-[2.25rem] sm:text-[2.75rem] leading-none tabular-nums ${
                        isSolved ? 'text-[#2B6B3A]' : 'text-[#262A30]'
                      }`}
                    >
                      {placedValue}
                    </span>
                  ) : (
                    <span className="font-extrabold text-[2rem] sm:text-[2.5rem] leading-none text-[#8C8577]">
                      ?
                    </span>
                  )}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {dragState?.active && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
          style={{ left: dragState.x, top: dragState.y }}
        >
          <div
            className="w-[6rem] h-[6rem] sm:w-[7.5rem] sm:h-[7.5rem] rounded-[1.25rem] p-2 sm:p-2.5 shadow-2xl scale-105"
            style={{ backgroundColor: 'var(--deck-card-lilac)' }}
          >
            <div className="w-full h-full rounded-[0.875rem] bg-[#FFFDF9] flex items-center justify-center">
              <span className="font-extrabold text-[2.25rem] sm:text-[2.75rem] leading-none text-[#262A30] tabular-nums">
                {dragState.value}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          ref={deckRef}
          aria-label="Números disponíveis para completar a sequência"
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 w-full min-h-[6.25rem] sm:min-h-[7.75rem] rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible transition-all duration-150"
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="w-full max-w-4xl mx-auto flex flex-nowrap items-end justify-center gap-2 sm:gap-3.5 overflow-visible">
            {availableOptions.map((n) => {
              const isSelected = selectedValue === n;
              const isDraggingThis =
                dragState?.active && dragState.source === 'deck' && dragState.value === n;
              return (
                <button
                  key={n}
                  type="button"
                  disabled={isSolved}
                  aria-pressed={isSelected}
                  aria-label={`Número ${n}`}
                  onPointerDown={(e) => {
                    if (isSolved || e.button !== 0) return;
                    setDragState({
                      value: n,
                      source: 'deck',
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      active: false
                    });
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (suppressClickRef.current || isSolved) return;
                    playUiSound('click');
                    setSelectedValue((prev) => (prev === n ? null : n));
                    onHint('');
                  }}
                  className={`flex-1 min-w-0 max-w-[6rem] sm:max-w-[7.5rem] md:max-w-[8.25rem] aspect-square -mt-3 sm:-mt-4 rounded-2xl p-1.5 sm:p-2.5 transition-all duration-150 touch-none select-none cursor-grab active:cursor-grabbing ${
                    isDraggingThis
                      ? 'opacity-30 scale-95 cursor-grabbing'
                      : isSelected
                        ? '-translate-y-2.5 ring-[3px] ring-cream shadow-lg'
                        : 'hover:-translate-y-1 shadow-md'
                  }`}
                  style={{ backgroundColor: 'var(--deck-card-lilac)' }}
                >
                  <span className="w-full h-full rounded-xl bg-cream flex items-center justify-center shadow-[0_3px_8px_rgba(35,42,52,0.12)]">
                    <span className="font-extrabold text-[clamp(1.6rem,6vw,2.5rem)] sm:text-[2.75rem] md:text-[3rem] leading-none text-ink tabular-nums">
                      {n}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
