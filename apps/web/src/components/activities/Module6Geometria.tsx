import { useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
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

const SOLIDS: {
  kind: SolidKind;
  label: string;
  shortLabel: string;
  faces: number;
  edges: number;
  vertices: number;
}[] = [
  { kind: 'cubo', label: 'Cubo', shortLabel: 'Cubo', faces: 6, edges: 12, vertices: 8 },
  { kind: 'piramide', label: 'Pirâmide triangular', shortLabel: 'Pirâmide 3', faces: 4, edges: 6, vertices: 4 },
  { kind: 'piramide-quadrada', label: 'Pirâmide quadrada', shortLabel: 'Pirâmide 4', faces: 5, edges: 8, vertices: 5 },
  { kind: 'prisma-triangular', label: 'Prisma triangular', shortLabel: 'Prisma', faces: 5, edges: 9, vertices: 6 },
  { kind: 'cone', label: 'Cone', shortLabel: 'Cone', faces: 2, edges: 1, vertices: 1 }
];

export function Module6Geometria({
  faseId,
  round,
  modoVisual,
  onExitAr,
  onRoundComplete
}: Module6GeometriaProps) {
  const [selectedIndex, setSelectedIndex] = useState(round % SOLIDS.length);
  const solid = SOLIDS[selectedIndex];
  const [unfold, setUnfold] = useState(0);
  const [showFaces, setShowFaces] = useState(true);
  const [showEdges, setShowEdges] = useState(true);
  const [showVertices, setShowVertices] = useState(true);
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
                      ? 'btn-geo-solid is-active'
                      : 'btn-geo-inactive'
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
          <ProceduralUnfoldingSolid3D
            key={solid.kind}
            kind={solid.kind}
            unfoldProgress={unfold}
          />
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-2xl md:max-w-3xl lg:max-w-4xl">
            {sliderCard}
          </div>
        )}
      </>
    );
  }

  const explorerControls = (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto card-tactile bg-cream p-3.5 sm:p-5 space-y-3.5 shadow-xl pointer-events-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 md:gap-2.5">
          {SOLIDS.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={item.kind}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(idx)}
                className={`btn-pill !min-h-[2.4rem] !py-1 !px-3 text-xs sm:text-sm md:!min-h-[3rem] md:!py-1.5 md:!px-5 md:text-base ${
                  isSelected
                    ? 'btn-geo-solid is-active'
                    : 'btn-geo-inactive'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={showFaces}
            onClick={() => setShowFaces((v) => !v)}
            className={`btn-pill !min-h-[2.6rem] !py-1.5 !px-4 text-sm md:text-base ${
              showFaces
                ? 'btn-geo-faces is-active'
                : 'btn-geo-inactive'
            }`}
          >
            <span aria-hidden="true">{showFaces ? '✓' : '○'}</span>
            Faces ({solid.faces}): {showFaces ? 'Visíveis' : 'Ocultas'}
          </button>

          <button
            type="button"
            aria-pressed={showEdges}
            onClick={() => setShowEdges((v) => !v)}
            className={`btn-pill !min-h-[2.6rem] !py-1.5 !px-4 text-sm md:text-base ${
              showEdges
                ? 'btn-geo-edges is-active'
                : 'btn-geo-inactive'
            }`}
          >
            <span aria-hidden="true">{showEdges ? '✓' : '○'}</span>
            Arestas ({solid.edges}): {showEdges ? 'Visíveis' : 'Ocultas'}
          </button>

          <button
            type="button"
            aria-pressed={showVertices}
            onClick={() => setShowVertices((v) => !v)}
            className={`btn-pill !min-h-[2.6rem] !py-1.5 !px-4 text-sm md:text-base ${
              showVertices
                ? 'btn-geo-vertices is-active'
                : 'btn-geo-inactive'
            }`}
          >
            <span aria-hidden="true">{showVertices ? '✓' : '○'}</span>
            Vértices ({solid.vertices}): {showVertices ? 'Visíveis' : 'Ocultos'}
          </button>
        </div>

        <button
          type="button"
          onClick={onRoundComplete}
          className="btn-pill bg-mint-active text-ink border-mint-active-b !min-h-[2.6rem] !py-1.5 !px-5 text-sm md:text-base"
        >
          Continuar →
        </button>
      </div>
    </div>
  );

  return (
    <>
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        arOverlay={explorerControls}
        cameraPosition={[0, 3.6, 5.2]}
        cameraTarget={[0, 0.85, 0]}
      >
        <ProceduralUnfoldingSolid3D
          key={`faces-${solid.kind}`}
          kind={solid.kind}
          unfoldProgress={0}
          showFaces={showFaces}
          showEdges={showEdges}
          showVertices={showVertices}
        />
      </SensoryStage3D>

      {arPlaced && modoVisual !== 'webar' && (
        <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-3xl lg:max-w-4xl">
          {explorerControls}
        </div>
      )}
    </>
  );
}
