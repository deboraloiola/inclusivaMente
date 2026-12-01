import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  ProceduralCylinders3D,
  type CylinderSlot,
  type SlotScreenRect
} from '../three/ProceduralCylinders3D';

interface Module0SeriacaoProps {
  subetapa?: string;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

type CylinderCount = 2 | 3 | 4 | 5;
type ViewMode = '3d' | '2d';

const DIFFICULTY_COUNTS: CylinderCount[] = [2, 3, 4, 5];

const HEIGHTS_BY_COUNT: Record<CylinderCount, number[]> = {
  2: [0.95, 2.05],
  3: [0.75, 1.4, 2.05],
  4: [0.65, 1.15, 1.65, 2.15],
  5: [0.6, 1.0, 1.4, 1.8, 2.2]
};

const MAX_CYL_HEIGHT = 2.2;
const CYL_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];
const NEUTRAL_COLOR = '#C8B59B';
const DRAG_THRESHOLD_PX = 8;

function parseCountFromSubetapa(subetapa: string | undefined, round: number): CylinderCount {
  if (subetapa?.startsWith('2')) return 2;
  if (subetapa?.startsWith('3')) return 3;
  if (subetapa?.startsWith('4')) return 4;
  if (subetapa?.startsWith('5')) return 5;
  const fallback: CylinderCount[] = [2, 3, 4];
  return fallback[round % fallback.length];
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

function CylinderGraphic({
  height,
  color,
  variant
}: {
  height: number;
  color: string;
  variant: 'card' | 'stage';
}) {
  const maxPx = variant === 'stage' ? 168 : 74;
  const widthPx = variant === 'stage' ? 56 : 30;
  const bodyPx = Math.max(18, Math.round((height / MAX_CYL_HEIGHT) * maxPx));
  const capRy = variant === 'stage' ? 7 : 4;

  return (
    <div
      aria-hidden="true"
      className="flex items-end justify-center select-none"
      style={{ height: `${maxPx + capRy * 2}px`, width: `${widthPx + 8}px` }}
    >
      <div
        className="relative rounded-b-lg transition-colors duration-150"
        style={{
          width: `${widthPx}px`,
          height: `${bodyPx}px`,
          backgroundColor: color,
          border: '2px solid #2D3138',
          boxShadow: 'inset -6px 0 0 rgba(45, 49, 56, 0.14), inset 5px 0 0 rgba(250, 247, 242, 0.35)'
        }}
      >
        <span
          className="block absolute -left-[2px] -right-[2px] rounded-full"
          style={{
            top: `-${capRy}px`,
            height: `${capRy * 2}px`,
            backgroundColor: color,
            border: '2px solid #2D3138',
            boxShadow: 'inset 0 2px 0 rgba(250, 247, 242, 0.55)'
          }}
        />
      </div>
    </div>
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
  subetapa,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module0SeriacaoProps) {
  const [cylinderCount, setCylinderCount] = useState<CylinderCount>(() =>
    parseCountFromSubetapa(subetapa, round)
  );
  const [withColor, setWithColor] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>(modoVisual === 'webar' ? '3d' : '3d');

  const heights = HEIGHTS_BY_COUNT[cylinderCount];
  const deckHeights = useMemo(() => getDeckOrder(heights, round), [heights, round]);

  const [placed, setPlaced] = useState<(number | null)[]>(() => heights.map(() => null));
  const [activeHeight, setActiveHeight] = useState<number | null>(null);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredDropSlot, setHoveredDropSlot] = useState<number | null>(null);

  const slotBoundsRef = useRef<SlotScreenRect[]>([]);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const handlersRef = useRef({
    findDropSlotAtPoint: (_x: number, _y: number): number | null => null,
    placeCylinderAtSlot: (_idx: number, _h: number) => {}
  });

  const isWebAr = modoVisual === 'webar';
  const effectiveView: ViewMode = isWebAr ? '3d' : viewMode;

  useEffect(() => {
    setPlaced(HEIGHTS_BY_COUNT[cylinderCount].map(() => null));
    setActiveHeight(null);
    setDragState(null);
    setHoveredDropSlot(null);
    onHint('');
  }, [cylinderCount, onHint]);

  function getColorForHeight(h: number): string {
    if (!withColor) return NEUTRAL_COLOR;
    const idx = heights.findIndex((item) => Math.abs(item - h) < 0.01);
    return CYL_COLORS[(idx >= 0 ? idx : 0) % CYL_COLORS.length];
  }

  const isSolved =
    placed.length === heights.length &&
    placed.every((v) => v !== null) &&
    placed.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);

  function placeCylinderAtSlot(slotIndex: number, chosenHeight: number) {
    if (isSolved) return;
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

  function handleSlotClick(slotIndex: number) {
    if (isSolved) return;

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

  function findDropSlotAtPoint(clientX: number, clientY: number): number | null {
    if (effectiveView === '2d') {
      const elements = document.elementsFromPoint(clientX, clientY);
      for (const el of elements) {
        const slotEl = (el as HTMLElement).closest?.('[data-seriacao-slot]');
        if (slotEl) {
          const idx = Number(slotEl.getAttribute('data-seriacao-slot'));
          if (!Number.isNaN(idx)) return idx;
        }
      }
      return null;
    }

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

  const slots3D: CylinderSlot[] = heights.map((expected, idx) => {
    const placedH = placed[idx];
    return {
      index: idx,
      expectedHeight: expected,
      placedHeight: placedH,
      placedColor: placedH !== null ? getColorForHeight(placedH) : undefined
    };
  });

  const controlsBar = (
    <div className="relative z-20 w-full max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-2 pointer-events-auto">
      <div
        role="group"
        aria-label="Quantidade de cilindros"
        className="inline-flex items-center gap-1 p-1 rounded-2xl bg-cream border-2 border-soft-border shadow-sm"
      >
        <span className="px-2 text-xs sm:text-sm font-extrabold text-ink-muted">Cilindros:</span>
        {DIFFICULTY_COUNTS.map((count) => {
          const selected = cylinderCount === count;
          return (
            <button
              key={count}
              type="button"
              aria-pressed={selected}
              onClick={() => setCylinderCount(count)}
              className={`min-w-[2.75rem] min-h-[2.75rem] px-2.5 rounded-xl font-extrabold text-sm cursor-pointer border-2 transition-colors ${
                selected
                  ? 'bg-mint-active text-ink border-mint-active-b'
                  : 'bg-card text-ink border-transparent hover:border-soft-border'
              }`}
            >
              {count}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        aria-pressed={withColor}
        onClick={() => setWithColor((prev) => !prev)}
        className={`btn-pill !min-h-[2.75rem] !py-1.5 !px-3.5 text-sm shadow-sm ${
          withColor
            ? 'bg-cream text-ink border-soft-border'
            : 'bg-amber text-ink border-amber-b'
        }`}
      >
        {withColor ? 'Com cor' : 'Sem cor'}
      </button>

      {!isWebAr && (
        <div
          role="group"
          aria-label="Modo de visualização"
          className="inline-flex items-center gap-1 p-1 rounded-2xl bg-cream border-2 border-soft-border shadow-sm"
        >
          <button
            type="button"
            aria-pressed={effectiveView === '2d'}
            onClick={() => setViewMode('2d')}
            className={`min-h-[2.75rem] px-3 rounded-xl font-extrabold text-sm cursor-pointer border-2 transition-colors ${
              effectiveView === '2d'
                ? 'bg-sky-pastel text-ink border-sky-pastel-b'
                : 'bg-card text-ink border-transparent hover:border-soft-border'
            }`}
          >
            2D
          </button>
          <button
            type="button"
            aria-pressed={effectiveView === '3d'}
            onClick={() => setViewMode('3d')}
            className={`min-h-[2.75rem] px-3 rounded-xl font-extrabold text-sm cursor-pointer border-2 transition-colors ${
              effectiveView === '3d'
                ? 'bg-sky-pastel text-ink border-sky-pastel-b'
                : 'bg-card text-ink border-transparent hover:border-soft-border'
            }`}
          >
            3D travado
          </button>
        </div>
      )}
    </div>
  );

  const cardDeck = (
    <div
      className={
        isWebAr
          ? 'relative w-full pointer-events-auto overflow-visible'
          : 'fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)] pointer-events-auto overflow-visible'
      }
    >
      <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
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
            const color = getColorForHeight(h);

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
                aria-pressed={isActive}
                aria-label={`Cilindro carta ${i + 1}`}
                onPointerDown={(e) => {
                  if (isSolved || e.button !== 0) return;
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
                  if (suppressClickRef.current || isSolved) return;
                  setActiveHeight((prev) =>
                    prev !== null && Math.abs(prev - h) < 0.01 ? null : h
                  );
                  onHint('');
                }}
                style={{ touchAction: 'none' }}
                className={`w-[4.75rem] h-[7.25rem] sm:w-[6rem] sm:h-[8.5rem] shrink-0 -mt-3 sm:-mt-4 rounded-2xl p-2 bg-cream border-[2.5px] border-b-[4px] border-ink/75 flex flex-col items-center justify-end cursor-grab active:cursor-grabbing select-none transition-transform duration-150 ${
                  isDraggingThis
                    ? 'opacity-35 scale-95'
                    : isActive
                    ? '-translate-y-2.5 ring-[3px] ring-mint-active border-mint-active-b shadow-lg'
                    : 'hover:-translate-y-1 shadow-md'
                }`}
              >
                <div className="w-full flex-1 rounded-xl bg-card/70 flex items-end justify-center pb-1.5 border border-soft-border/60">
                  <CylinderGraphic height={h} color={color} variant="card" />
                </div>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  const stage2D = (
    <div className="relative z-10 w-full flex-1 flex flex-col items-center justify-center py-2 pointer-events-auto">
      <div className="card-tactile bg-cream w-full max-w-3xl px-4 py-6 sm:px-8 sm:py-8 flex flex-col items-center gap-4 shadow-md">
        <div className="w-full flex items-end justify-center gap-3 sm:gap-5 pt-2">
          {heights.map((_, idx) => {
            const placedH = placed[idx];
            const isDropTarget = hoveredDropSlot === idx;
            const isReady = (activeHeight !== null || dragState?.active) && placedH === null;

            return (
              <button
                key={idx}
                type="button"
                data-seriacao-slot={idx}
                disabled={isSolved}
                onClick={() => handleSlotClick(idx)}
                aria-label={
                  placedH !== null
                    ? `Encaixe ${idx + 1} preenchido. Toque para devolver o cilindro`
                    : `Encaixe ${idx + 1} vazio`
                }
                className={`flex flex-col items-center justify-end min-w-[4.5rem] sm:min-w-[6.25rem] min-h-[13.5rem] p-2 rounded-2xl border-2 transition-colors ${
                  isSolved
                    ? 'border-mint-active-b bg-mint/25 cursor-default'
                    : isDropTarget
                    ? 'border-mint-active-b bg-mint/45 ring-2 ring-mint-active cursor-pointer'
                    : isReady
                    ? 'border-hud-blue border-dashed bg-sky-pastel/20 hover:bg-sky-pastel/35 cursor-pointer'
                    : 'border-soft-border border-dashed bg-card/65 hover:border-hud-blue cursor-pointer'
                }`}
              >
                {placedH !== null ? (
                  <CylinderGraphic
                    height={placedH}
                    color={getColorForHeight(placedH)}
                    variant="stage"
                  />
                ) : (
                  <span className="text-xs sm:text-sm font-extrabold text-ink-muted pb-3">
                    {idx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="w-full max-w-2xl h-5 rounded-xl border-2 border-[#8A6D4B]"
          style={{ backgroundColor: '#D5BC94' }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col justify-between gap-3 flex-1">
      {controlsBar}

      {effectiveView === '3d' ? (
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={cardDeck}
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
            palette={withColor ? CYL_COLORS : [NEUTRAL_COLOR]}
          />
        </SensoryStage3D>
      ) : (
        stage2D
      )}

      {arPlaced && !isWebAr && cardDeck}

      {dragState?.active && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none z-50 w-[5.25rem] h-[7.75rem] rounded-2xl p-2 bg-cream border-[3px] border-mint-active-b shadow-2xl flex items-end justify-center"
          style={{
            left: `${dragState.x}px`,
            top: `${dragState.y}px`,
            transform: 'translate(-50%, -60%) scale(1.06)'
          }}
        >
          <div className="w-full h-full rounded-xl bg-card/70 flex items-end justify-center pb-1.5 border border-soft-border/60">
            <CylinderGraphic height={dragState.height} color={dragState.color} variant="card" />
          </div>
        </div>
      )}
    </div>
  );
}
