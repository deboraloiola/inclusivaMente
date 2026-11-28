import React, { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { SensoryStage3D } from '../three/SensoryStage3D';
import { HudModel3D } from '../three/HudModel3D';
import {
  CylinderPieceMesh,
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
          <HudModel3D cameraPosition={[1.6, 1.0, 2.2]} tall={h >= 1.5}>
            <CylinderPieceMesh
              height={h * 0.85}
              color={CYL_COLORS[originalIndex % CYL_COLORS.length]}
              position={[0, 0, 0]}
            />
          </HudModel3D>
        )
      };
    });

  function handleConfirmSlot(slotIndex: number) {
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
        window.setTimeout(() => onRoundComplete(), 450);
      } else {
        onHint('Quase lá! Toque em um cilindro na base para tirar e organizar do menor para o maior.');
      }
    } else {
      onHint('');
    }
  }

  return (
    <>
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onExitVr={onExitVr}
        cameraPosition={[0, 3.8, 6.4]}
      >
        <ProceduralCylinders3D
          slots={slots3D}
          onSelectSlot={handleConfirmSlot}
          hasActiveSelection={Boolean(activeId)}
          palette={CYL_COLORS}
        />
      </SensoryStage3D>

      <BottomHud
        slots={hudItems}
        activeSlotId={activeId}
        onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
      />
    </>
  );
}
