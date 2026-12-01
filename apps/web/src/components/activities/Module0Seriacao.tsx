import React, { useMemo, useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { CheckIcon } from '../hud/AppIcons';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  ProceduralCylinders3D,
  type CylinderSlot
} from '../three/ProceduralCylinders3D';
import { renderCylinderCardSnapshot } from '../three/cylinderPreview';

interface Module0SeriacaoProps {
  subetapa?: string;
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

function parseCountFromSubetapa(subetapa: string | undefined): CylinderCount {
  if (subetapa?.startsWith('2')) return 2;
  if (subetapa?.startsWith('3')) return 3;
  if (subetapa?.startsWith('4')) return 4;
  if (subetapa?.startsWith('5')) return 5;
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

export function Module0Seriacao({
  subetapa,
  comCor = true,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module0SeriacaoProps) {
  const isYesNoStage = !subetapa || subetapa.startsWith('Sim ou Não');
  const isWebAr = modoVisual === 'webar';
  const [arPlaced, setArPlaced] = useState(!isWebAr);
  const [yesNoAnswer, setYesNoAnswer] = useState<'sim' | 'nao' | null>(null);

  const cylinderCount = parseCountFromSubetapa(subetapa);
  const heights = HEIGHTS_BY_COUNT[cylinderCount];
  const deckHeights = useMemo(() => getDeckOrder(heights, round), [heights, round]);

  const [placed, setPlaced] = useState<(number | null)[]>(() => heights.map(() => null));
  const [activeHeight, setActiveHeight] = useState<number | null>(null);

  function getColorForHeight(h: number, referenceHeights: number[]): string {
    if (!comCor) return NEUTRAL_COLOR;
    const sorted = [...referenceHeights].sort((a, b) => a - b);
    const idx = sorted.findIndex((item) => Math.abs(item - h) < 0.01);
    return CYL_COLORS[(idx >= 0 ? idx : 0) % CYL_COLORS.length];
  }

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

    return (
      <>
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={yesNoDeck}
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

        {arPlaced && !isWebAr && yesNoDeck}
      </>
    );
  }

  const isSolved =
    placed.length === heights.length &&
    placed.every((v) => v !== null) &&
    placed.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);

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
      onHint('Passo 1: toque em uma carta de cilindro lá embaixo.');
      return;
    }

    const next = [...placed];
    const existingIdx = next.findIndex((v) => v !== null && Math.abs(v - activeHeight) < 0.01);
    if (existingIdx >= 0) {
      next[existingIdx] = null;
    }
    next[slotIndex] = activeHeight;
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
                disabled={isSolved}
                aria-pressed={isActive}
                aria-label={`Cilindro carta ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isSolved) return;
                  setActiveHeight((prev) =>
                    prev !== null && Math.abs(prev - h) < 0.01 ? null : h
                  );
                  onHint('');
                }}
                className={`w-[4.75rem] h-[7.25rem] sm:w-[6rem] sm:h-[8.5rem] shrink-0 -mt-3 sm:-mt-4 rounded-2xl p-1.5 bg-cream border-[2.5px] border-b-[4px] border-ink/75 flex items-center justify-center cursor-pointer select-none transition-transform duration-150 ${
                  isActive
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

  return (
    <>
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
          hasActiveSelection={activeHeight !== null}
          palette={comCor ? CYL_COLORS : [NEUTRAL_COLOR]}
        />
      </SensoryStage3D>

      {arPlaced && !isWebAr && cardDeck}
    </>
  );
}
