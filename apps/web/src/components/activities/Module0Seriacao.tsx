import React, { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  ProceduralCylinders3D,
  type CylinderSlot
} from '../three/ProceduralCylinders3D';

interface Module0SeriacaoProps {
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onExitVr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const ROUNDS = [
  [0.8, 1.4, 2.0],
  [0.7, 1.2, 1.7, 2.2],
  [0.6, 1.0, 1.4, 1.8, 2.2]
];

const CYL_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];

function CylinderSlotSvg({ heightRatio, color }: { heightRatio: number; color: string }) {
  const bodyHeight = Math.round(24 + heightRatio * 54);
  const topY = 82 - bodyHeight;
  return (
    <svg
      width="40"
      height="86"
      viewBox="0 0 40 86"
      fill="none"
      aria-hidden="true"
      className={heightRatio >= 0.65 ? '-mt-6 drop-shadow-sm' : 'drop-shadow-sm'}
    >
      <rect
        x="9"
        y={topY}
        width="22"
        height={bodyHeight}
        rx="4"
        fill={color}
        stroke="#2D3138"
        strokeWidth="2"
      />
      <ellipse
        cx="20"
        cy={topY}
        rx="11"
        ry="4"
        fill="#FAF7F2"
        fillOpacity="0.45"
        stroke="#2D3138"
        strokeWidth="1.8"
      />
      <ellipse
        cx="20"
        cy={82}
        rx="11"
        ry="3.5"
        fill={color}
        stroke="#2D3138"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function Module0Seriacao({
  round,
  modoVisual,
  onExitAr,
  onExitVr,
  onHint,
  onRoundComplete
}: Module0SeriacaoProps) {
  const heights = ROUNDS[round % ROUNDS.length];
  const [placed, setPlaced] = useState<(number | null)[]>(() => heights.map(() => null));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');

  const isSolved =
    placed.every((v) => v !== null) &&
    placed.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);

  const slots3D: CylinderSlot[] = heights.map((expected, idx) => ({
    index: idx,
    expectedHeight: expected,
    placedHeight: placed[idx]
  }));

  const hudItems: HudSlotItem[] = [...heights]
    .reverse()
    .map((h, i) => {
      const originalIndex = heights.length - 1 - i;
      return {
        id: `cyl-${h}`,
        label: `Cilindro ${i + 1}`,
        disabled: placed.includes(h),
        visual: (
          <CylinderSlotSvg
            heightRatio={h / 2.2}
            color={CYL_COLORS[originalIndex % CYL_COLORS.length]}
          />
        )
      };
    });

  function handleConfirmSlot(slotIndex: number) {
    if (isSolved) {
      return;
    }

    if (placed[slotIndex] !== null && !activeId) {
      const next = [...placed];
      next[slotIndex] = null;
      setPlaced(next);
      onHint('Cilindro devolvido. Escolha onde quer colocá-lo.');
      return;
    }

    if (!activeId) {
      onHint('Passo 1: escolha um cilindro no painel azul de baixo.');
      return;
    }

    const chosenHeight = Number(activeId.replace('cyl-', ''));
    const next = [...placed];
    next[slotIndex] = chosenHeight;
    setPlaced(next);
    setActiveId(null);

    if (next.every((v) => v !== null)) {
      const isCorrectOrder = next.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);
      if (isCorrectOrder) {
        onHint('');
      } else {
        onHint('Quase lá! Toque em um cilindro na base para tirar e organizar do menor para o maior.');
      }
    } else {
      onHint('');
    }
  }

  const hudElement = (
    <BottomHud
      slots={hudItems}
      activeSlotId={activeId}
      floating={modoVisual !== 'webar'}
      celebrating={isSolved}
      onContinue={onRoundComplete}
      onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
    />
  );

  return (
    <>
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onExitVr={onExitVr}
        onPlacedChange={setArPlaced}
        arOverlay={hudElement}
        cameraPosition={[0, 3.8, 6.4]}
      >
        <ProceduralCylinders3D
          slots={slots3D}
          onSelectSlot={handleConfirmSlot}
          hasActiveSelection={Boolean(activeId)}
          palette={CYL_COLORS}
        />
      </SensoryStage3D>

      {arPlaced && modoVisual !== 'webar' && hudElement}
    </>
  );
}
