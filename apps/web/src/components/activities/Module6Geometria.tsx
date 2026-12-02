import { useEffect, useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import {
  playSliderTickSound,
  playToggleSound,
  playUiSound,
  resetSliderTickState
} from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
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

type FlatShapeId = 'circulo' | 'quadrado' | 'triangulo' | 'retangulo';

interface FlatShapeDef {
  id: FlatShapeId;
  label: string;
  sidesLabel: string;
  cornersLabel: string;
  hint: string;
  fill: string;
  stroke: string;
}

const FLAT_SHAPES: FlatShapeDef[] = [
  {
    id: 'circulo',
    label: 'Círculo',
    sidesLabel: 'Linha curva fechada',
    cornersLabel: 'Sem pontas',
    hint: 'Observe o contorno: esta figura é redonda e não tem pontas.',
    fill: '#80CFF3',
    stroke: '#4699C4'
  },
  {
    id: 'quadrado',
    label: 'Quadrado',
    sidesLabel: '4 lados iguais',
    cornersLabel: '4 cantos',
    hint: 'Conte os lados: esta figura tem 4 lados do mesmo tamanho.',
    fill: '#B0DDC1',
    stroke: '#5B9D74'
  },
  {
    id: 'triangulo',
    label: 'Triângulo',
    sidesLabel: '3 lados',
    cornersLabel: '3 cantos',
    hint: 'Conte as pontas: esta figura tem 3 lados e 3 cantos.',
    fill: '#F5E07E',
    stroke: '#C5A83A'
  },
  {
    id: 'retangulo',
    label: 'Retângulo',
    sidesLabel: '4 lados (2 maiores e 2 menores)',
    cornersLabel: '4 cantos',
    hint: 'Veja o formato: tem 4 cantos, com dois lados mais compridos.',
    fill: '#F2B8C6',
    stroke: '#C4778B'
  }
];

const FLAT_ROUND_ORDER: FlatShapeId[] = ['circulo', 'triangulo', 'retangulo', 'quadrado'];

function FlatShapeGraphic({ shape, size = 'lg' }: { shape: FlatShapeDef; size?: 'lg' | 'sm' }) {
  const isLarge = size === 'lg';
  const svgClass = isLarge
    ? 'w-28 h-28 sm:w-36 sm:h-36'
    : 'w-[4.75rem] h-[4.75rem] sm:w-[5.5rem] sm:h-[5.5rem] shrink-0';
  const cornerFill = '#FFFDF9';

  return (
    <svg
      viewBox="0 0 200 200"
      className={svgClass}
      role="img"
      aria-label={shape.label}
    >
      {shape.id === 'circulo' && (
        <circle
          cx="100"
          cy="100"
          r="66"
          fill={shape.fill}
          stroke={shape.stroke}
          strokeWidth={isLarge ? 7 : 10}
        />
      )}

      {shape.id === 'quadrado' && (
        <>
          <rect
            x="40"
            y="40"
            width="120"
            height="120"
            rx="10"
            fill={shape.fill}
            stroke={shape.stroke}
            strokeWidth={isLarge ? 7 : 10}
          />
          {isLarge && (
            <>
              <circle cx="40" cy="40" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="160" cy="40" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="40" cy="160" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="160" cy="160" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
            </>
          )}
        </>
      )}

      {shape.id === 'triangulo' && (
        <>
          <polygon
            points="100,32 168,158 32,158"
            strokeLinejoin="round"
            fill={shape.fill}
            stroke={shape.stroke}
            strokeWidth={isLarge ? 7 : 10}
          />
          {isLarge && (
            <>
              <circle cx="100" cy="34" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="166" cy="157" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="34" cy="157" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
            </>
          )}
        </>
      )}

      {shape.id === 'retangulo' && (
        <>
          <rect
            x="24"
            y="56"
            width="152"
            height="88"
            rx="10"
            fill={shape.fill}
            stroke={shape.stroke}
            strokeWidth={isLarge ? 7 : 10}
          />
          {isLarge && (
            <>
              <circle cx="24" cy="56" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="176" cy="56" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="24" cy="144" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
              <circle cx="176" cy="144" r="7" fill={cornerFill} stroke={shape.stroke} strokeWidth="4" />
            </>
          )}
        </>
      )}
    </svg>
  );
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
  onHint,
  onRoundComplete
}: Module6GeometriaProps) {
  const [selectedIndex, setSelectedIndex] = useState(round % SOLIDS.length);
  const solid = SOLIDS[selectedIndex];
  const [unfold, setUnfold] = useState(0);
  const [showFaces, setShowFaces] = useState(true);
  const [showEdges, setShowEdges] = useState(true);
  const [showVertices, setShowVertices] = useState(true);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');
  const [selectedShapeId, setSelectedShapeId] = useState<FlatShapeId | null>(null);

  useEffect(() => {
    setSelectedShapeId(null);
    setSelectedIndex(round % SOLIDS.length);
    setUnfold(0);
    resetSliderTickState();
  }, [faseId, round]);

  if (faseId === 'geometria-figuras-2d') {
    const targetId = FLAT_ROUND_ORDER[round % FLAT_ROUND_ORDER.length];
    const targetShape = FLAT_SHAPES.find((item) => item.id === targetId) ?? FLAT_SHAPES[0];
    const isSolved = selectedShapeId === targetShape.id;

    function handleSelectShape(shapeId: FlatShapeId) {
      if (isSolved) return;
      playUiSound('click');
      setSelectedShapeId(shapeId);
      if (shapeId === targetShape.id) {
        onHint('');
      } else {
        onHint(targetShape.hint);
      }
    }

    return (
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex-1 flex flex-col items-center justify-center px-3 pt-1 pb-[17rem] sm:pb-[19rem]">
          <div
            className={`w-full max-w-[34rem] rounded-[1.75rem] px-5 py-4 sm:px-8 sm:py-5 shadow-md border-2 flex flex-col items-center gap-2.5 transition-colors ${
              isSolved ? 'border-[#4E8C5B] bg-[#E8F6EC]' : 'border-[#D9CCB4] bg-[#FFFDF9]'
            }`}
          >
            <FlatShapeGraphic shape={targetShape} size="lg" />

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#F7F3EA] border-2 border-[#D9CCB4] text-sm sm:text-base font-extrabold text-[#262A30]">
                {targetShape.sidesLabel}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#F7F3EA] border-2 border-[#D9CCB4] text-sm sm:text-base font-extrabold text-[#262A30]">
                {targetShape.cornersLabel}
              </span>
            </div>

            {isSolved && (
              <p className="m-0 text-lg sm:text-xl font-extrabold text-[#2B6B3A]">
                Isso mesmo! É um {targetShape.label.toLowerCase()}.
              </p>
            )}
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible">
          <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
          <nav
            aria-label="Opções de figuras planas"
            className="relative z-10 w-full rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1.5 sm:px-6 sm:pb-4 shadow-xl overflow-visible transition-all duration-150"
            style={{ backgroundColor: 'var(--deck-navy)' }}
          >
            <div className="w-full max-w-lg mx-auto -mt-5 sm:-mt-6 grid grid-cols-2 gap-2 overflow-visible">
              {FLAT_SHAPES.map((option) => {
                const isSelected = selectedShapeId === option.id;
                const isCorrectSelected = isSolved && option.id === targetShape.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isSolved}
                    aria-pressed={isSelected}
                    aria-label={option.label}
                    onClick={() => handleSelectShape(option.id)}
                    className={`w-full h-[min(14.5dvh,7.75rem)] sm:h-[8.5rem] rounded-2xl p-1.5 sm:p-2 transition-all duration-150 select-none cursor-pointer ${
                      isCorrectSelected
                        ? '-translate-y-1.5 ring-[3px] ring-[#4E8C5B] shadow-xl'
                        : isSelected
                          ? '-translate-y-1.5 ring-[3px] ring-cream shadow-lg'
                          : 'hover:-translate-y-1 shadow-md'
                    }`}
                    style={{ backgroundColor: 'var(--deck-card-lilac)' }}
                  >
                    <span
                      className={`w-full h-full rounded-xl flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 shadow-[0_3px_8px_rgba(35,42,52,0.12)] ${
                        isCorrectSelected ? 'bg-[#E8F6EC]' : 'bg-cream'
                      }`}
                    >
                      <FlatShapeGraphic shape={option} size="sm" />
                      <span className="font-extrabold text-base sm:text-lg md:text-xl leading-none text-ink text-center">
                        {option.label}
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
                    playUiSound('click');
                    setSelectedIndex(idx);
                    setUnfold(0);
                    resetSliderTickState();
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

          <div className="flex items-center gap-2.5">
            <span className="font-extrabold text-sm md:text-base text-ink">
              {Math.round(unfold * 100)}%
            </span>
            <button
              type="button"
              onClick={onRoundComplete}
              className="btn-pill bg-mint-active text-ink border-mint-active-b !min-h-[2.4rem] !py-1 !px-4 text-xs sm:text-sm md:!min-h-[3rem] md:!py-1.5 md:!px-5 md:text-base"
            >
              Continuar →
            </button>
          </div>
        </div>

        <label className="block py-1">
          <span className="sr-only">Deslize para abrir ou fechar {solid.label}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(unfold * 100)}
            onChange={(e) => {
              const nextUnfold = Number(e.target.value) / 100;
              setUnfold(nextUnfold);
              playSliderTickSound(nextUnfold);
            }}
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
          <div className="fixed bottom-0 left-0 right-0 z-20 w-full">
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
                onClick={() => {
                  playUiSound('click');
                  setSelectedIndex(idx);
                }}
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
            onClick={() => {
              playToggleSound(!showFaces);
              setShowFaces((v) => !v);
            }}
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
            onClick={() => {
              playToggleSound(!showEdges);
              setShowEdges((v) => !v);
            }}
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
            onClick={() => {
              playToggleSound(!showVertices);
              setShowVertices((v) => !v);
            }}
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
        <div className="fixed bottom-0 left-0 right-0 z-20 w-full">
          {explorerControls}
        </div>
      )}
    </>
  );
}
