import React, { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { BottomHud, type HudSlotItem } from '../hud/BottomHud';
import { MontessoriNumberBlock } from '../hud/MontessoriNumberBlock';
import { SensoryStage3D } from '../three/SensoryStage3D';
import { ProceduralUnfoldingSolid3D, type SolidKind } from '../three/ProceduralUnfoldingSolid3D';

interface Module6GeometriaProps {
  faseId: string;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onExitVr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const SOLIDS: { kind: SolidKind; label: string; faces: number }[] = [
  { kind: 'cubo', label: 'Cubo', faces: 6 },
  { kind: 'piramide', label: 'Pirâmide triangular', faces: 4 },
  { kind: 'cone', label: 'Cone', faces: 2 }
];

export function Module6Geometria({
  faseId,
  round,
  modoVisual,
  onExitAr,
  onExitVr,
  onHint,
  onRoundComplete
}: Module6GeometriaProps) {
  const solid = SOLIDS[round % SOLIDS.length];
  const [unfold, setUnfold] = useState(0);
  const [highlightMode, setHighlightMode] = useState<'none' | 'faces' | 'edges' | 'vertices'>('faces');
  const [activeId, setActiveId] = useState<string | null>(null);

  if (faseId === 'geometria-planificacao') {
    return (
      <>
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onExitVr={onExitVr}
          cameraPosition={[0, 5.2, 6.2]}
        >
          <ProceduralUnfoldingSolid3D kind={solid.kind} unfoldProgress={unfold} />
        </SensoryStage3D>

        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-2xl card-tactile bg-cream/95 p-4 space-y-3 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-base">
              {solid.label} — Deslize para abrir e fechar ({Math.round(unfold * 100)}%)
            </span>
            <button
              type="button"
              onClick={() => {
                setUnfold(0);
                onRoundComplete();
              }}
              className="btn-pill bg-mint-active text-ink border-mint-active-b"
            >
              Próximo sólido →
            </button>
          </div>
          <label className="block">
            <span className="sr-only">Controle de planificação do sólido</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(unfold * 100)}
              onChange={(e) => setUnfold(Number(e.target.value) / 100)}
              className="w-full min-h-[2.75rem]"
            />
          </label>
        </div>
      </>
    );
  }

  const options = [2, 4, 6, 8];
  const hudSlots: HudSlotItem[] = options.map((n) => ({
    id: String(n),
    label: `${n} faces`,
    visual: <MontessoriNumberBlock value={n} />
  }));

  return (
    <div className="flex flex-col justify-between gap-4 flex-1">
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onExitVr={onExitVr}
        cameraPosition={[0, 4.6, 5.8]}
      >
        <ProceduralUnfoldingSolid3D
          kind={solid.kind}
          unfoldProgress={0.15}
          highlightMode={highlightMode}
        />
      </SensoryStage3D>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(['faces', 'edges', 'vertices'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={highlightMode === mode}
              onClick={() => setHighlightMode(mode)}
              className={`btn-pill ${
                highlightMode === mode
                  ? 'bg-sky-pastel text-ink border-sky-pastel-b'
                  : 'bg-card text-ink border-soft-border'
              }`}
            >
              {mode === 'faces' ? 'Destacar faces' : mode === 'edges' ? 'Destacar arestas' : 'Destacar vértices'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (!activeId) {
              onHint('Passo 1: escolha quantas faces tem este sólido no HUD abaixo.');
              return;
            }
            if (Number(activeId) !== solid.faces) {
              onHint(`Observe o sólido ${solid.label}: ele possui ${solid.faces} faces.`);
              return;
            }
            onHint('');
            setActiveId(null);
            onRoundComplete();
          }}
          className="btn-pill bg-mint-active text-ink border-mint-active-b"
        >
          {activeId ? `Confirmar ${activeId} faces` : `Quantas faces tem o ${solid.label}?`}
        </button>
      </div>

      <BottomHud
        slots={hudSlots}
        activeSlotId={activeId}
        onSelectSlot={(id) => setActiveId((prev) => (prev === id ? null : id))}
      />
    </div>
  );
}
