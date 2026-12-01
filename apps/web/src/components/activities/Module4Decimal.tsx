import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { DezenaRod, UnidadeBlock } from '../hud/GoldenBeadVisuals';
import { SensoryStage3D } from '../three/SensoryStage3D';
import { ProceduralAbacus3D } from '../three/ProceduralAbacus3D';
import { DezenaMesh, UnidadeMesh } from '../three/ProceduralGoldenBeads3D';
import { DecimalOrderActivity } from './DecimalOrderActivity';

type GoldenPieceKind = 'dezena' | 'unidade';

interface PlacedGoldenPiece {
  id: string;
  piece: GoldenPieceKind;
  position: [number, number, number];
}

type TableProjectorFn = (
  clientX: number,
  clientY: number,
  piece: GoldenPieceKind
) => [number, number, number] | null;

function GoldenDropProjector({
  projectorRef
}: {
  projectorRef: React.RefObject<TableProjectorFn | null>;
}) {
  const { camera, gl } = useThree();

  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();
    const upNormal = new THREE.Vector3(0, 1, 0);
    const horizontalPlane = new THREE.Plane();

    projectorRef.current = (clientX, clientY, piece) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointer, camera);

      const centerY = piece === 'dezena' ? 1.2 : 0.16;
      horizontalPlane.set(upNormal, -centerY);

      const hit = raycaster.ray.intersectPlane(horizontalPlane, hitPoint);
      if (!hit) {
        const fallbackX = Math.max(-5.2, Math.min(5.2, pointer.x * 4.5));
        return [fallbackX, centerY, -3.5];
      }

      const clampedX = Math.max(-5.5, Math.min(5.5, hitPoint.x));
      const clampedZ = Math.max(-4.5, Math.min(4.2, hitPoint.z));
      return [clampedX, centerY, clampedZ];
    };

    return () => {
      projectorRef.current = null;
    };
  }, [camera, gl, projectorRef]);

  return null;
}

function getDefaultPiecePosition(
  piece: GoldenPieceKind,
  existing: PlacedGoldenPiece[]
): [number, number, number] {
  const countOfKind = existing.filter((item) => item.piece === piece).length;
  if (piece === 'dezena') {
    return [-2.1 + countOfKind * 0.55, 1.2, 0];
  }
  return [
    0.85 + (countOfKind % 3) * 0.55,
    0.16,
    Math.floor(countOfKind / 3) * 0.55 - 0.5
  ];
}

interface Module4DecimalProps {
  faseId: string;
  subetapa: string;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

interface GoldenDragState {
  piece: 'dezena' | 'unidade';
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

export function Module4Decimal({
  faseId,
  subetapa,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module4DecimalProps) {
  const [activeId, setActiveId] = useState<GoldenPieceKind | null>(null);
  const [dezenasCount, setDezenasCount] = useState(0);
  const [unidadesCount, setUnidadesCount] = useState(0);
  const [centenasCount, setCentenasCount] = useState(0);
  const [placedPieces, setPlacedPieces] = useState<PlacedGoldenPiece[]>([]);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');
  const [dragState, setDragState] = useState<GoldenDragState | null>(null);
  const projectorRef = useRef<TableProjectorFn | null>(null);
  const nextPieceIdRef = useRef(0);

  useEffect(() => {
    setPlacedPieces([]);
    setDezenasCount(0);
    setUnidadesCount(0);
    setCentenasCount(0);
    setActiveId(null);
  }, [faseId, round]);

  const addGoldenPiece = useCallback(
    (piece: GoldenPieceKind, customPosition?: [number, number, number] | null) => {
      setPlacedPieces((prev) => {
        const countOfKind = prev.filter((item) => item.piece === piece).length;
        if (countOfKind >= 9) return prev;
        const position = customPosition ?? getDefaultPiecePosition(piece, prev);
        nextPieceIdRef.current += 1;
        return [
          ...prev,
          {
            id: `${piece}-${nextPieceIdRef.current}`,
            piece,
            position
          }
        ];
      });
    },
    []
  );

  useEffect(() => {
    if (!dragState) return;

    function handlePointerMove(event: PointerEvent) {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const dx = event.clientX - dragState.startX;
      const dy = event.clientY - dragState.startY;
      const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 8;
      if (movedEnough) event.preventDefault();
      setDragState((prev) =>
        prev
          ? { ...prev, x: event.clientX, y: event.clientY, isDragging: movedEnough }
          : null
      );
    }

    function handlePointerUp(event: PointerEvent) {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      if (dragState.isDragging) {
        const droppedOnStage = event.clientY < window.innerHeight - 150;
        if (droppedOnStage) {
          const projectedPosition = projectorRef.current?.(
            event.clientX,
            event.clientY,
            dragState.piece
          );
          addGoldenPiece(dragState.piece, projectedPosition);
          onHint('');
        }
      }
      setDragState(null);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragState, addGoldenPiece, onHint]);

  if (
    faseId === 'decimal-cilindros' ||
    faseId.startsWith('decimal-ordem-')
  ) {
    return (
      <DecimalOrderActivity
        faseId={faseId}
        subetapa={subetapa}
        round={round}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  if (faseId === 'decimal-abaco') {
    const target = [13, 24, 121][round % 3];
    const currentTotal = centenasCount * 100 + dezenasCount * 10 + unidadesCount;
    const isSolved = currentTotal === target;

    const abacusControls = (
      <div className="relative overflow-visible w-full max-w-2xl mx-auto pointer-events-auto">
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <div className="relative z-10 card-tactile bg-cream p-4 space-y-3 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-base sm:text-lg text-ink">
              Meta: <span className="text-deep-blue">{target}</span> · No ábaco:{' '}
              <span>{currentTotal}</span>
            </span>
            <span className="text-xs font-bold text-ink-muted">
              Toque nas hastes ou use − / +
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                {
                  key: 'centena',
                  label: 'Centena',
                  value: centenasCount,
                  tone: 'bg-sky-pastel border-sky-pastel-b',
                  dec: () => setCentenasCount((v) => Math.max(0, v - 1)),
                  inc: () => setCentenasCount((v) => Math.min(9, v + 1))
                },
                {
                  key: 'dezena',
                  label: 'Dezena',
                  value: dezenasCount,
                  tone: 'bg-amber border-amber-b',
                  dec: () => setDezenasCount((v) => Math.max(0, v - 1)),
                  inc: () => setDezenasCount((v) => Math.min(9, v + 1))
                },
                {
                  key: 'unidade',
                  label: 'Unidade',
                  value: unidadesCount,
                  tone: 'bg-mint border-mint-b',
                  dec: () => setUnidadesCount((v) => Math.max(0, v - 1)),
                  inc: () => setUnidadesCount((v) => Math.min(9, v + 1))
                }
              ] as const
            ).map((col) => (
              <div
                key={col.key}
                className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-1.5 ${col.tone}`}
              >
                <span className="text-xs sm:text-sm font-extrabold text-ink">
                  {col.label}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSolved || col.value === 0}
                    aria-label={`Diminuir ${col.label}`}
                    onClick={col.dec}
                    className="w-9 h-9 rounded-xl bg-cream border-2 border-soft-border font-extrabold text-lg text-ink cursor-pointer disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="min-w-[1.5rem] text-center font-extrabold text-xl text-ink">
                    {col.value}
                  </span>
                  <button
                    type="button"
                    disabled={isSolved || col.value === 9}
                    aria-label={`Aumentar ${col.label}`}
                    onClick={col.inc}
                    className="w-9 h-9 rounded-xl bg-cream border-2 border-soft-border font-extrabold text-lg text-ink cursor-pointer disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={abacusControls}
          cameraPosition={[0, 2.8, 7.2]}
          cameraTarget={[0, 1.3, 0]}
        >
          <ProceduralAbacus3D
            centenas={centenasCount}
            dezenas={dezenasCount}
            unidades={unidadesCount}
            onIncrementRod={(rod) => {
              if (isSolved) return;
              if (rod === 'unidade') setUnidadesCount((v) => Math.min(9, v + 1));
              if (rod === 'dezena') setDezenasCount((v) => Math.min(9, v + 1));
              if (rod === 'centena') setCentenasCount((v) => Math.min(9, v + 1));
            }}
            onDecrementRod={(rod) => {
              if (isSolved) return;
              if (rod === 'unidade') setUnidadesCount((v) => Math.max(0, v - 1));
              if (rod === 'dezena') setDezenasCount((v) => Math.max(0, v - 1));
              if (rod === 'centena') setCentenasCount((v) => Math.max(0, v - 1));
            }}
          />
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-2xl pointer-events-none">
            {abacusControls}
          </div>
        )}
      </div>
    );
  }

  const target = [13, 24, 31][round % 3];
  const goldenDezenasCount = placedPieces.filter((item) => item.piece === 'dezena').length;
  const goldenUnidadesCount = placedPieces.filter((item) => item.piece === 'unidade').length;
  const current = goldenDezenasCount * 10 + goldenUnidadesCount;
  const isDouradoSolved = current === target;

  const scoreboard = (
    <div className="card-tactile bg-cream px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg pointer-events-auto">
      <div className="space-y-0.5">
        <div className="font-extrabold text-base sm:text-lg text-ink">
          Monte <span className="text-deep-blue">{target}</span> · Total na mesa:{' '}
          <span>{current}</span>
        </div>
        <div className="text-xs sm:text-sm font-bold text-ink-muted">
          {goldenDezenasCount} {goldenDezenasCount === 1 ? 'dezena' : 'dezenas'} ({goldenDezenasCount * 10}) +{' '}
          {goldenUnidadesCount} {goldenUnidadesCount === 1 ? 'unidade' : 'unidades'} ({goldenUnidadesCount}) ={' '}
          {current}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isDouradoSolved}
          onClick={() => {
            if (activeId === 'dezena' || activeId === 'unidade') {
              addGoldenPiece(activeId);
              onHint('');
            } else {
              onHint('Arraste Dezena ou Unidade para a mesa, ou toque na peça e depois aqui.');
            }
          }}
          className="btn-pill bg-sky-pastel text-ink border-sky-pastel-b !min-h-[2.4rem] !py-1 !px-3.5 text-sm"
        >
          Adicionar na mesa
        </button>
        {placedPieces.length > 0 && !isDouradoSolved && (
          <button
            type="button"
            onClick={() => {
              setPlacedPieces([]);
              onHint('');
            }}
            className="btn-pill bg-card text-ink border-soft-border !min-h-[2.4rem] !py-1 !px-3.5 text-sm"
          >
            Limpar
          </button>
        )}
      </div>
    </div>
  );

  const goldenDock = (
    <div className="relative overflow-visible pointer-events-auto">
      <CelebrationBunnyPeek visible={isDouradoSolved} onContinue={onRoundComplete} />
      <nav
        aria-label="Peças do Material Dourado para arrastar ou selecionar"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 rounded-[1.35rem] px-4 pb-3 pt-1 sm:px-7 sm:pb-3.5 shadow-xl overflow-visible"
        style={{ backgroundColor: 'var(--deck-navy)' }}
      >
        <div className="flex items-end justify-center gap-3.5 sm:gap-5">
          {(
            [
              { id: 'dezena', label: 'Dezena (10)', icon: <DezenaRod /> },
              { id: 'unidade', label: 'Unidade (1)', icon: <UnidadeBlock /> }
            ] as const
          ).map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isDouradoSolved}
                aria-pressed={isActive}
                onPointerDown={(e) => {
                  if (isDouradoSolved || e.button !== 0) return;
                  setDragState({
                    piece: item.id,
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                    x: e.clientX,
                    y: e.clientY,
                    isDragging: false
                  });
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveId((prev) => (prev === item.id ? null : item.id));
                  onHint('');
                }}
                className={`w-[7.5rem] h-[6.25rem] sm:w-[9rem] sm:h-[7rem] -mt-3 sm:-mt-4 rounded-2xl p-2 bg-cream border-[2.5px] border-b-[4px] border-ink/75 flex flex-col items-center justify-between touch-none select-none cursor-grab transition-transform duration-150 ${
                  isActive
                    ? '-translate-y-2.5 ring-[3px] ring-mint-active border-mint-active-b shadow-lg'
                    : 'hover:-translate-y-1 shadow-md'
                }`}
              >
                <div className="flex-1 flex items-center justify-center">{item.icon}</div>
                <span className="text-xs sm:text-sm font-extrabold text-ink leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  return (
    <div className="flex flex-col justify-between gap-4 flex-1 pointer-events-none">
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        arOverlay={
          <div className="space-y-3">
            {scoreboard}
            {goldenDock}
          </div>
        }
      >
        <GoldenDropProjector projectorRef={projectorRef} />
        {placedPieces.map((item) =>
          item.piece === 'dezena' ? (
            <DezenaMesh
              key={item.id}
              position={item.position}
              onClick={() => {
                if (!isDouradoSolved) {
                  setPlacedPieces((prev) => prev.filter((p) => p.id !== item.id));
                }
              }}
            />
          ) : (
            <UnidadeMesh
              key={item.id}
              position={item.position}
              onClick={() => {
                if (!isDouradoSolved) {
                  setPlacedPieces((prev) => prev.filter((p) => p.id !== item.id));
                }
              }}
            />
          )
        )}
      </SensoryStage3D>

      {arPlaced && modoVisual !== 'webar' && (
        <>
          <div className="relative z-20 w-full max-w-2xl mx-auto pointer-events-none">
            {scoreboard}
          </div>
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)] pointer-events-none">
            {goldenDock}
          </div>
        </>
      )}

      {dragState?.isDragging && (
        <div
          aria-hidden="true"
          className="fixed z-50 pointer-events-none w-24 h-24 rounded-2xl bg-cream border-[3px] border-mint-active-b shadow-2xl flex flex-col items-center justify-center gap-1"
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -50%) scale(1.06)'
          }}
        >
          {dragState.piece === 'dezena' ? <DezenaRod /> : <UnidadeBlock />}
          <span className="text-xs font-extrabold text-ink">
            {dragState.piece === 'dezena' ? '+10' : '+1'}
          </span>
        </div>
      )}
    </div>
  );
}
