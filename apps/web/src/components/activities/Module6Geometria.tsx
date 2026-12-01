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
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const SOLIDS: { kind: SolidKind; label: string; shortLabel: string; faces: number }[] = [
  { kind: 'cubo', label: 'Cubo', shortLabel: 'Cubo', faces: 6 },
  { kind: 'piramide', label: 'Pirâmide triangular', shortLabel: 'Pirâmide 3', faces: 4 },
  { kind: 'piramide-quadrada', label: 'Pirâmide quadrada', shortLabel: 'Pirâmide 4', faces: 5 },
  { kind: 'prisma-triangular', label: 'Prisma triangular', shortLabel: 'Prisma', faces: 5 },
  { kind: 'cone', label: 'Cone', shortLabel: 'Cone', faces: 2 }
];

export function Module6Geometria({
  faseId,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module6GeometriaProps) {
  const [selectedIndex, setSelectedIndex] = useState(round % SOLIDS.length);
  const solid = faseId === 'geometria-planificacao' ? SOLIDS[selectedIndex] : SOLIDS[round % SOLIDS.length];
  const [unfold, setUnfold] = useState(0);
  const [highlightMode, setHighlightMode] = useState<'none' | 'faces' | 'edges' | 'vertices'>('faces');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [placedFaces, setPlacedFaces] = useState<number | null>(null);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');

  if (faseId === 'geometria-planificacao') {
    const sliderCard = (
      <div className="w-full max-w-2xl md:max-w-3xl lg:max-w-4xl mx-auto card-tactile bg-cream p-3.5 sm:p-4 md:p-5 space-y-3 shadow-xl pointer-events-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3">
          <div className="flex flex-wrap gap-1.5 md:gap-2.5">
            {SOLIDS.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.kind}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedIndex(idx);
                    setUnfold(0);
                  }}
                  className={`btn-pill !min-h-[2.4rem] !py-1 !px-3 text-xs sm:text-sm md:!min-h-[3.1rem] md:!py-2 md:!px-5 md:text-base lg:!min-h-[3.35rem] lg:!px-6 lg:text-[1.06rem] ${
                    isSelected
                      ? 'bg-amber text-ink border-amber-b'
                      : 'bg-card text-ink border-soft-border'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>

          <span className="font-extrabold text-sm md:text-base text-ink">
            {Math.round(unfold * 100)}%
          </span>
        </div>

        <label className="block py-1">
          <span className="sr-only">Deslize para abrir ou fechar {solid.label}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(unfold * 100)}
            onChange={(e) => setUnfold(Number(e.target.value) / 100)}
          />
        </label>
      </div>
    );

    return (
      <>
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={sliderCard}
          cameraPosition={[0, 5.2, 6.2]}
        >
          <ProceduralUnfoldingSolid3D kind={solid.kind} unfoldProgress={unfold} />
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-2xl md:max-w-3xl lg:max-w-4xl">
            {sliderCard}
          </div>
        )}
      </>
    );
  }

  const isFacesSolved = placedFaces === solid.faces;
  const options = [2, 4, 5, 6];
  const hudSlots: HudSlotItem[] = options.map((n) => ({
    id: String(n),
    label: `${n} faces`,
    disabled: placedFaces === n,
    visual: <MontessoriNumberBlock value={n} />
  }));

  const quizOverlay = (
    <BottomHud
      slots={hudSlots}
      activeSlotId={activeId}
      floating={modoVisual !== 'webar'}
      celebrating={isFacesSolved}
      onContinue={onRoundComplete}
      onSelectSlot={(id) => {
        setActiveId((prev) => (prev === id ? null : id));
        onHint('');
      }}
    />
  );

  return (
    <>
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        arOverlay={quizOverlay}
        cameraPosition={[0, 4.6, 5.8]}
      >
        <ProceduralUnfoldingSolid3D
          kind={solid.kind}
          unfoldProgress={0.15}
          highlightMode={highlightMode}
        />
      </SensoryStage3D>

      {arPlaced && modoVisual !== 'webar' && (
        <>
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
              disabled={isFacesSolved}
              onClick={() => {
                if (!activeId) {
                  if (placedFaces !== null) {
                    setPlacedFaces(null);
                    onHint('');
                  } else {
                    onHint('Passo 1: escolha quantas faces tem este sólido no HUD abaixo.');
                  }
                  return;
                }
                const chosen = Number(activeId);
                setPlacedFaces(chosen);
                setActiveId(null);
                if (chosen === solid.faces) {
                  onHint('');
                } else {
                  onHint('Toque na resposta se quiser trocar por outro número.');
                }
              }}
              className={`btn-pill ${
                isFacesSolved
                  ? 'bg-mint-active text-ink border-mint-active-b cursor-default'
                  : 'bg-card text-ink border-hud-blue'
              }`}
            >
              {placedFaces !== null
                ? `${placedFaces} faces`
                : activeId
                  ? `Colocar ${activeId} faces`
                  : `Quantas faces tem o ${solid.label}?`}
            </button>
          </div>

          {quizOverlay}
        </>
      )}
    </>
  );
}
