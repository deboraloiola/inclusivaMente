import React, { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { SensoryStage3D } from '../three/SensoryStage3D';
import { ProceduralCylinders3D, type CylinderSlot } from '../three/ProceduralCylinders3D';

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

function CylinderPreviewSvg({ heightRatio }: { heightRatio: number }) {
  const h = Math.round(24 + heightRatio * 52);
  return (
    <svg width="36" height="84" viewBox="0 0 36 84" fill="none" aria-hidden="true" className="-mt-4">
      <rect x="8" y={80 - h} width="20" height={h} rx="4" fill="#80CFF3" stroke="#2D3138" strokeWidth="2" />
      <ellipse cx="18" cy={80 - h} rx="10" ry="3.5" fill="#B6E4FA" stroke="#2D3138" strokeWidth="1.6" />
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

  const slots3D: CylinderSlot[] = heights.map((expected, idx) => ({
    index: idx,
    expectedHeight: expected,
    placedHeight: placed[idx]
  }));

  const hudItems: HudSlotItem[] = [...heights]
    .reverse()
    .map((h, i) => ({
      id: `cyl-${h}`,
      label: `Peça ${i + 1}`,
      disabled: placed.includes(h),
      visual: <CylinderPreviewSvg heightRatio={h / 2.2} />
    }));

  function handleConfirmSlot(slotIndex: number) {
    if (!activeId) {
      onHint('Passo 1: escolha um cilindro no painel azul de baixo.');
      return;
    }
    const chosenHeight = Number(activeId.replace('cyl-', ''));
    const expected = heights[slotIndex];

    if (Math.abs(chosenHeight - expected) > 0.05) {
      onHint('Quase lá! Compare as alturas: o menor vai na esquerda e o maior na direita.');
      return;
    }

    const next = [...placed];
    next[slotIndex] = chosenHeight;
    setPlaced(next);
    setActiveId(null);
    onHint('');

    if (next.every((v) => v !== null)) {
      window.setTimeout(() => onRoundComplete(), 450);
    }
  }

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <SensoryStage3D modoVisual={modoVisual} onExitAr={onExitAr} onExitVr={onExitVr}>
        <ProceduralCylinders3D slots={slots3D} onSelectSlot={handleConfirmSlot} />
      </SensoryStage3D>

      <div className="flex flex-wrap justify-center gap-2">
        {heights.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleConfirmSlot(idx)}
            className={`btn-pill ${
              placed[idx] !== null
                ? 'bg-mint-active text-ink border-mint-active-b'
                : 'bg-cream text-ink border-soft-border'
            }`}
          >
            {placed[idx] !== null ? `Espaço ${idx + 1} ✓` : `Colocar no espaço ${idx + 1}`}
          </button>
        ))}
      </div>

      <BottomHud
        slots={hudItems}
        activeSlotId={activeId}
        onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
      />
    </div>
  );
}
