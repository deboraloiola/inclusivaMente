import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { CheckIcon } from '../hud/AppIcons';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  ProceduralCylinders3D,
  type CylinderSlot,
  type SlotScreenRect
} from '../three/ProceduralCylinders3D';
import { renderCylinderCardSnapshot } from '../three/cylinderPreview';

interface Module0SeriacaoProps {
  faseId: string;
  comCor?: boolean;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

type CylinderCount = 2 | 3 | 4 | 5;

const HEIGHTS_BY_COUNT: Record<CylinderCount, number[]> = {
  2: [0.95, 2.05],
  3: [0.75, 1.4, 2.05],
  4: [0.65, 1.15, 1.65, 2.15],
  5: [0.6, 1.0, 1.4, 1.8, 2.2]
};

const YES_NO_ROUNDS: { heights: [number, number]; isOrdered: boolean }[] = [
  { heights: [0.95, 2.05], isOrdered: true },
  { heights: [2.05, 0.95], isOrdered: false },
  { heights: [0.8, 1.9], isOrdered: true }
];

const CYL_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];
const NEUTRAL_COLOR = '#C8B59B';
const DRAG_THRESHOLD_PX = 8;

function parseCountFromFaseId(faseId: string): CylinderCount {
  if (faseId === 'seriacao-2-cilindros') return 2;
  if (faseId === 'seriacao-3-cilindros') return 3;
  if (faseId === 'seriacao-4-cilindros') return 4;
  if (faseId === 'seriacao-5-cilindros') return 5;
  return 2;
}

function getDeckOrder(heights: number[], round: number): number[] {
  const n = heights.length;
  if (n === 2) return [heights[1], heights[0]];
  if (n === 3) {
    const patterns = [
      [2, 0, 1],
      [1, 2, 0],
      [2, 1, 0]
    ];
    return patterns[round % patterns.length].map((i) => heights[i]);
  }
  if (n === 4) {
    const patterns = [
      [2, 0, 3, 1],
      [3, 1, 0, 2],
      [1, 3, 2, 0]
    ];
    return patterns[round % patterns.length].map((i) => heights[i]);
  }
  const patterns = [
    [3, 0, 4, 1, 2],
    [4, 2, 0, 3, 1],
    [2, 4, 1, 3, 0]
  ];
  return patterns[round % patterns.length].map((i) => heights[i]);
}

function Cylinder3DCardVisual({ height, color }: { height: number; color: string }) {
  const src = useMemo(() => renderCylinderCardSnapshot(height, color), [height, color]);

  if (!src) {
    return <div className="w-full h-full" aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="w-full h-full object-contain select-none pointer-events-none"
    />
  );
}

interface DragState {
  height: number;
  color: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  active: boolean;
}

export function Module0Seriacao({
  faseId,
  comCor = true,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module0SeriacaoProps) {
  const isYesNoStage = faseId === 'seriacao-sim-nao';
  const isWebAr = modoVisual === 'webar';
  const [arPlaced, setArPlaced] = useState(!isWebAr);
  const [yesNoAnswer, setYesNoAnswer] = useState<'sim' | 'nao' | null>(null);

  const cylinderCount = parseCountFromFaseId(faseId);
  const heights = HEIGHTS_BY_COUNT[cylinderCount];
  const deckHeights = useMemo(() => getDeckOrder(heights, round), [heights, round]);

  const [placed, setPlaced] = useState<(number | null)[]>(() => heights.map(() => null));
  const [activeHeight, setActiveHeight] = useState<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredDropSlot, setHoveredDropSlot] = useState<number | null>(null);

  const slotBoundsRef = useRef<SlotScreenRect[]>([]);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const handlersRef = useRef({
    findDropSlotAtPoint: (_x: number, _y: number): number | null => null,
    placeCylinderAtSlot: (_idx: number, _h: number) => {}
  });

  function getColorForHeight(h: number, referenceHeights: number[]): string {
    if (!comCor) return NEUTRAL_COLOR;
    const sorted = [...referenceHeights].sort((a, b) => a - b);
    const idx = sorted.findIndex((item) => Math.abs(item - h) < 0.01);
    return CYL_COLORS[(idx >= 0 ? idx : 0) % CYL_COLORS.length];
  }

  const isSolvedOrdering =
    !isYesNoStage &&
    placed.length === heights.length &&
    placed.every((v) => v !== null) &&
    placed.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);

  function placeCylinderAtSlot(slotIndex: number, chosenHeight: number) {
    if (isSolvedOrdering) return;
    const next = [...placed];
    const existingIdx = next.findIndex((v) => v !== null && Math.abs(v - chosenHeight) < 0.01);
    if (existingIdx >= 0) {
      next[existingIdx] = null;
    }
    next[slotIndex] = chosenHeight;
    setPlaced(next);
    setActiveHeight(null);

    if (next.every((v) => v !== null)) {
      const isCorrectOrder = next.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);
      if (isCorrectOrder) {
        onHint('');
      } else {
        onHint('Quase lá! Toque em um cilindro na base para devolver e organizar do menor para o maior.');
      }
    } else {
      onHint('');
    }
  }

  function findDropSlotAtPoint(clientX: number, clientY: number): number | null {
    const rects = slotBoundsRef.current;
    let bestIdx: number | null = null;
    let bestDist = Infinity;
    for (const rect of rects) {
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        const cx = (rect.left + rect.right) / 2;
        const dist = Math.abs(clientX - cx);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = rect.index;
        }
      }
    }
    return bestIdx;
  }

  handlersRef.current = {
    findDropSlotAtPoint,
    placeCylinderAtSlot
  };

  const isTrackingPointer = dragState !== null;

  useEffect(() => {
    if (!isTrackingPointer) return;

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;
      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const movedEnough = current.active || Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX;
      const next: DragState = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        active: movedEnough
      };
      dragRef.current = next;
      setDragState(next);

      if (movedEnough) {
        const slotIdx = handlersRef.current.findDropSlotAtPoint(e.clientX, e.clientY);
        setHoveredDropSlot(slotIdx);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragRef.current;
      dragRef.current = null;
      setDragState(null);
      setHoveredDropSlot(null);

      if (!current) return;
      if (current.active) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
        const slotIdx = handlersRef.current.findDropSlotAtPoint(e.clientX, e.clientY);
        if (slotIdx !== null) {
          handlersRef.current.placeCylinderAtSlot(slotIdx, current.height);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isTrackingPointer]);

  if (isYesNoStage) {
    const scenario = YES_NO_ROUNDS[round % YES_NO_ROUNDS.length];
    const expectedAnswer: 'sim' | 'nao' = scenario.isOrdered ? 'sim' : 'nao';
    const isSolved = yesNoAnswer === expectedAnswer;

    const slots3D: CylinderSlot[] = scenario.heights.map((h, idx) => ({
      index: idx,
      expectedHeight: h,
      placedHeight: h,
      placedColor: getColorForHeight(h, scenario.heights)
    }));

    const yesNoDeck = (
      <div
        className={
          isWebAr
            ? 'relative w-full pointer-events-auto overflow-visible'
            : 'fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)] pointer-events-auto overflow-visible'
        }
      >
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          aria-label="Responder se os cilindros estão ordenados"
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 rounded-[1.25rem] px-4 py-3 sm:px-6 sm:py-3.5 shadow-xl overflow-visible"
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="flex flex-nowrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              disabled={isSolved}
              aria-pressed={yesNoAnswer === 'sim'}
              onClick={() => {
                setYesNoAnswer('sim');
                if (expectedAnswer === 'sim') {
                  onHint('');
                } else {
                  onHint('Olhe da esquerda para a direita: o menor cilindro está primeiro?');
                }
              }}
              className={`min-w-[8.5rem] sm:min-w-[10.5rem] min-h-[4.75rem] px-5 py-3 rounded-2xl border-[2.5px] border-b-[4px] font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 select-none transition-transform duration-150 ${
                yesNoAnswer === 'sim'
                  ? 'bg-mint-active text-ink border-mint-active-b -translate-y-1 shadow-lg'
                  : 'bg-cream text-ink border-ink/75 hover:-translate-y-1 shadow-md cursor-pointer'
              }`}
            >
              <CheckIcon className="w-6 h-6 shrink-0" />
              <span>Sim</span>
            </button>

            <button
              type="button"
              disabled={isSolved}
              aria-pressed={yesNoAnswer === 'nao'}
              onClick={() => {
                setYesNoAnswer('nao');
                if (expectedAnswer === 'nao') {
                  onHint('');
                } else {
                  onHint('Olhe da esquerda para a direita: o cilindro menor já vem antes do maior!');
                }
              }}
              className={`min-w-[8.5rem] sm:min-w-[10.5rem] min-h-[4.75rem] px-5 py-3 rounded-2xl border-[2.5px] border-b-[4px] font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 select-none transition-transform duration-150 ${
                yesNoAnswer === 'nao'
                  ? 'bg-amber text-ink border-amber-b -translate-y-1 shadow-lg'
                  : 'bg-cream text-ink border-ink/75 hover:-translate-y-1 shadow-md cursor-pointer'
              }`}
            >
              <span aria-hidden="true" className="text-xl leading-none font-extrabold">
                ✕
              </span>
              <span>Não</span>
            </button>
          </div>
        </nav>
      </div>
    );

    const yesNoQuestionBanner = (
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-xl flex justify-center pointer-events-none">
        <div className="card-tactile bg-cream px-5 py-2.5 text-center shadow-md pointer-events-auto">
          <p className="text-base sm:text-xl font-extrabold text-ink m-0">
            Os cilindros estão do menor para o maior?
          </p>
        </div>
      </div>
    );

    return (
      <>
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={
            <div className="w-full space-y-3">
              <div className="card-tactile bg-cream px-4 py-2 text-center shadow-md">
                <p className="text-sm sm:text-base font-extrabold text-ink m-0">
                  Os cilindros estão do menor para o maior?
                </p>
              </div>
              {yesNoDeck}
            </div>
          }
          cameraPosition={[0, 2.35, 6.4]}
          cameraTarget={[0, 0.85, 0]}
          lockCamera
        >
          <ProceduralCylinders3D
            slots={slots3D}
            onSelectSlot={() => {}}
            interactive={false}
            palette={comCor ? CYL_COLORS : [NEUTRAL_COLOR]}
          />
        </SensoryStage3D>

        {arPlaced && !isWebAr && yesNoQuestionBanner}
        {arPlaced && !isWebAr && yesNoDeck}
      </>
    );
  }

  function handleSlotClick(slotIndex: number) {
    if (isSolvedOrdering) return;

    if (placed[slotIndex] !== null && activeHeight === null) {
      const next = [...placed];
      next[slotIndex] = null;
      setPlaced(next);
      onHint('Cilindro devolvido. Escolha onde quer colocá-lo.');
      return;
    }

    if (activeHeight === null) {
      onHint('Arraste uma carta até a base ou toque em uma carta e depois no encaixe.');
      return;
    }

    placeCylinderAtSlot(slotIndex, activeHeight);
  }

  const slots3D: CylinderSlot[] = heights.map((expected, idx) => {
    const placedH = placed[idx];
    return {
      index: idx,
      expectedHeight: expected,
      placedHeight: placedH,
      placedColor: placedH !== null ? getColorForHeight(placedH, heights) : undefined
    };
  });

  const cardDeck = (
    <div
      className={
        isWebAr
          ? 'relative w-full pointer-events-auto overflow-visible'
          : 'fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)] pointer-events-auto overflow-visible'
      }
    >
      <CelebrationBunnyPeek visible={isSolvedOrdering} onContinue={onRoundComplete} />
      <nav
        aria-label="Cartas de cilindros disponíveis"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 rounded-[1.25rem] px-3 pb-3 pt-0 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible"
        style={{ backgroundColor: 'var(--deck-navy)' }}
      >
        <div className="flex flex-nowrap items-end justify-center gap-2 sm:gap-3.5 overflow-x-auto sm:overflow-visible pt-1">
          {deckHeights.map((h, i) => {
            const alreadyPlaced = placed.some((v) => v !== null && Math.abs(v - h) < 0.01);
            const isDraggingThis = dragState?.active && Math.abs(dragState.height - h) < 0.01;
            const isActive = activeHeight !== null && Math.abs(activeHeight - h) < 0.01;
            const color = getColorForHeight(h, heights);

            if (alreadyPlaced) {
              return (
                <div
                  key={h}
                  aria-hidden="true"
                  className="w-[4.75rem] h-[7.25rem] sm:w-[6rem] sm:h-[8.5rem] shrink-0 -mt-3 sm:-mt-4 pointer-events-none"
                />
              );
            }

            return (
              <button
                key={h}
                type="button"
                disabled={isSolvedOrdering}
                aria-pressed={isActive}
                aria-label={`Cilindro carta ${i + 1}`}
                onPointerDown={(e) => {
                  if (isSolvedOrdering || e.button !== 0) return;
                  const initial: DragState = {
                    height: h,
                    color,
                    x: e.clientX,
                    y: e.clientY,
                    startX: e.clientX,
                    startY: e.clientY,
                    active: false
                  };
                  dragRef.current = initial;
                  setDragState(initial);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (suppressClickRef.current || isSolvedOrdering) return;
                  setActiveHeight((prev) =>
                    prev !== null && Math.abs(prev - h) < 0.01 ? null : h
                  );
                  onHint('');
                }}
                style={{ touchAction: 'none' }}
                className={`w-[4.75rem] h-[7.25rem] sm:w-[6rem] sm:h-[8.5rem] shrink-0 -mt-3 sm:-mt-4 rounded-2xl p-1.5 bg-cream border-[2.5px] border-b-[4px] border-ink/75 flex items-center justify-center cursor-grab active:cursor-grabbing select-none transition-transform duration-150 ${
                  isDraggingThis
                    ? 'opacity-35 scale-95'
                    : isActive
                    ? '-translate-y-2.5 ring-[3px] ring-mint-active border-mint-active-b shadow-lg'
                    : 'hover:-translate-y-1 shadow-md'
                }`}
              >
                <div className="w-full h-full rounded-xl bg-card/75 overflow-hidden border border-soft-border/60">
                  <Cylinder3DCardVisual height={h} color={color} />
                </div>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  const orderingQuestionBanner = (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-xl flex justify-center pointer-events-none">
      <div className="card-tactile bg-cream px-5 py-2.5 text-center shadow-md pointer-events-auto">
        <p className="text-base sm:text-xl font-extrabold text-ink m-0">
          Organize os cilindros do menor para o maior
        </p>
      </div>
    </div>
  );

  return (
    <>
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        arOverlay={
          <div className="w-full space-y-3">
            <div className="card-tactile bg-cream px-4 py-2 text-center shadow-md">
              <p className="text-sm sm:text-base font-extrabold text-ink m-0">
                Organize os cilindros do menor para o maior
              </p>
            </div>
            {cardDeck}
          </div>
        }
        cameraPosition={[0, 2.45, cylinderCount >= 5 ? 8.2 : cylinderCount === 4 ? 7.4 : 6.6]}
        cameraTarget={[0, 0.85, 0]}
        lockCamera
      >
        <ProceduralCylinders3D
          slots={slots3D}
          onSelectSlot={handleSlotClick}
          hasActiveSelection={activeHeight !== null || Boolean(dragState?.active)}
          highlightedSlotIdx={hoveredDropSlot}
          slotBoundsRef={slotBoundsRef}
          palette={comCor ? CYL_COLORS : [NEUTRAL_COLOR]}
        />
      </SensoryStage3D>

      {arPlaced && !isWebAr && orderingQuestionBanner}
      {arPlaced && !isWebAr && cardDeck}

      {dragState?.active && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none z-50 w-[5.25rem] h-[7.75rem] rounded-2xl p-1.5 bg-cream border-[3px] border-mint-active-b shadow-2xl flex items-center justify-center"
          style={{
            left: `${dragState.x}px`,
            top: `${dragState.y}px`,
            transform: 'translate(-50%, -60%) scale(1.06)'
          }}
        >
          <div className="w-full h-full rounded-xl bg-card/75 overflow-hidden border border-soft-border/60">
            <Cylinder3DCardVisual height={dragState.height} color={dragState.color} />
          </div>
        </div>
      )}
    </>
  );
}
