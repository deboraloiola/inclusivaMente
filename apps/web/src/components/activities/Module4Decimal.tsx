import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { DezenaRod, UnidadeBlock } from '../hud/GoldenBeadVisuals';
import { SensoryStage3D } from '../three/SensoryStage3D';
import { ProceduralAbacus3D } from '../three/ProceduralAbacus3D';
import { DezenaMesh, UnidadeMesh } from '../three/ProceduralGoldenBeads3D';
import {
  DropShadowSpot3D,
  SmoothPositionedGroup,
  computeLiftNorm,
  resolveOverlapPositions
} from '../three/DropShadowSpot3D';
import { DecimalOrderActivity } from './DecimalOrderActivity';

const ABACUS_TARGETS = [13, 24, 121];
const DOURADO_TARGETS = [13, 24, 31];

export function getDecimalPrompt(faseId: string, round: number): string {
  if (faseId === 'decimal-abaco') {
    const target = ABACUS_TARGETS[round % ABACUS_TARGETS.length];
    return `Monte ${target} no ábaco`;
  }
  const target = DOURADO_TARGETS[round % DOURADO_TARGETS.length];
  return `Monte ${target} usando o Material Dourado`;
}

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
  sceneGroupRef,
  projectorRef,
  isWebAr
}: {
  sceneGroupRef: React.RefObject<THREE.Group | null>;
  projectorRef: React.RefObject<TableProjectorFn | null>;
  isWebAr: boolean;
}) {
  const { camera, gl } = useThree();

  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();
    const upNormal = new THREE.Vector3(0, 1, 0);
    const horizontalPlane = new THREE.Plane();
    const planeOrigin = new THREE.Vector3();
    const inverseMatrix = new THREE.Matrix4();
    const normalMatrix = new THREE.Matrix3();

    projectorRef.current = (clientX, clientY, piece) => {
      const rect = gl.domElement.getBoundingClientRect();
      const width = rect.width > 0 ? rect.width : window.innerWidth;
      const height = rect.height > 0 ? rect.height : window.innerHeight;
      const left = rect.width > 0 ? rect.left : 0;
      const top = rect.height > 0 ? rect.top : 0;
      if (width <= 0 || height <= 0) return null;

      pointer.x = ((clientX - left) / width) * 2 - 1;
      pointer.y = -((clientY - top) / height) * 2 + 1;

      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointer, camera);

      const centerY = piece === 'dezena' ? 1.2 : 0.16;
      const liftNorm = computeLiftNorm(clientY);
      const liftY = centerY + 0.55 + liftNorm * 2.15;
      const maxX = isWebAr ? 2.3 : 5.5;
      const minZ = isWebAr ? -1.35 : -4.5;
      const maxZ = isWebAr ? 1.35 : 4.2;

      const group = sceneGroupRef.current;
      if (group) {
        group.updateWorldMatrix(true, false);
        planeOrigin.set(0, liftY, 0).applyMatrix4(group.matrixWorld);
        normalMatrix.getNormalMatrix(group.matrixWorld);
        const worldNormal = upNormal.clone().applyMatrix3(normalMatrix).normalize();
        horizontalPlane.setFromNormalAndCoplanarPoint(worldNormal, planeOrigin);
        const hit = raycaster.ray.intersectPlane(horizontalPlane, hitPoint);
        if (!hit) {
          const fallbackX = Math.max(-maxX, Math.min(maxX, pointer.x * maxX));
          return [fallbackX, centerY, 0];
        }
        inverseMatrix.copy(group.matrixWorld).invert();
        const localHit = hitPoint.clone().applyMatrix4(inverseMatrix);
        const clampedX = Math.max(-maxX, Math.min(maxX, localHit.x));
        const clampedZ = Math.max(minZ, Math.min(maxZ, localHit.z));
        return [clampedX, centerY, clampedZ];
      }

      horizontalPlane.set(upNormal, -liftY);
      const hit = raycaster.ray.intersectPlane(horizontalPlane, hitPoint);
      if (!hit) {
        const fallbackX = Math.max(-maxX, Math.min(maxX, pointer.x * maxX));
        return [fallbackX, centerY, isWebAr ? 0 : -3.5];
      }

      const clampedX = Math.max(-maxX, Math.min(maxX, hitPoint.x));
      const clampedZ = Math.max(minZ, Math.min(maxZ, hitPoint.z));
      return [clampedX, centerY, clampedZ];
    };

    return () => {
      projectorRef.current = null;
    };
  }, [camera, gl, sceneGroupRef, projectorRef, isWebAr]);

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
  moduleStep?: number;
  moduleTotalSteps?: number;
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
  moduleStep = 1,
  moduleTotalSteps = 1,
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
  const [dropPreviewPos, setDropPreviewPos] = useState<[number, number, number] | null>(null);
  const projectorRef = useRef<TableProjectorFn | null>(null);
  const sceneGroupRef = useRef<THREE.Group | null>(null);
  const nextPieceIdRef = useRef(0);

  useEffect(() => {
    setPlacedPieces([]);
    setDezenasCount(0);
    setUnidadesCount(0);
    setCentenasCount(0);
    setActiveId(null);
    setDropPreviewPos(null);
  }, [faseId, round]);

  const addGoldenPiece = useCallback(
    (piece: GoldenPieceKind, customPosition?: [number, number, number] | null) => {
      setPlacedPieces((prev) => {
        const countOfKind = prev.filter((item) => item.piece === piece).length;
        if (countOfKind >= 9) return prev;
        playUiSound('slotPlace');
        const position = customPosition ?? getDefaultPiecePosition(piece, prev);
        nextPieceIdRef.current += 1;
        const nextItems: PlacedGoldenPiece[] = [
          ...prev,
          {
            id: `${piece}-${nextPieceIdRef.current}`,
            piece,
            position
          }
        ];
        return resolveOverlapPositions(
          nextItems,
          (item) => (item.piece === 'dezena' ? 0.34 : 0.24),
          modoVisual === 'webar'
            ? { minX: -2.3, maxX: 2.3, minZ: -1.35, maxZ: 1.35 }
            : { minX: -5.5, maxX: 5.5, minZ: -4.5, maxZ: 4.2 }
        );
      });
    },
    [modoVisual]
  );

  useEffect(() => {
    if (!dragState) return;

    function handlePointerMove(event: PointerEvent) {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const dx = event.clientX - dragState.startX;
      const dy = event.clientY - dragState.startY;
      const movedEnough = dragState.isDragging || Math.hypot(dx, dy) > 8;
      if (movedEnough) {
        event.preventDefault();
        const overStage = event.clientY < window.innerHeight - 150;
        if (overStage) {
          const projected = projectorRef.current?.(event.clientX, event.clientY, dragState.piece) ?? null;
          setDropPreviewPos(projected);
        } else {
          setDropPreviewPos(null);
        }
      }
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
        }
      }
      setDragState(null);
      setDropPreviewPos(null);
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
        <div className="relative z-10 card-tactile bg-cream p-3.5 space-y-2.5 shadow-xl">
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                {
                  key: 'centena',
                  label: 'Centena',
                  value: centenasCount,
                  tone: 'bg-sky-pastel border-sky-pastel-b',
                  dec: () => {
                    playUiSound('clickSoft');
                    setCentenasCount((v) => Math.max(0, v - 1));
                  },
                  inc: () => {
                    playUiSound('slotPlace');
                    setCentenasCount((v) => Math.min(9, v + 1));
                  }
                },
                {
                  key: 'dezena',
                  label: 'Dezena',
                  value: dezenasCount,
                  tone: 'bg-amber border-amber-b',
                  dec: () => {
                    playUiSound('clickSoft');
                    setDezenasCount((v) => Math.max(0, v - 1));
                  },
                  inc: () => {
                    playUiSound('slotPlace');
                    setDezenasCount((v) => Math.min(9, v + 1));
                  }
                },
                {
                  key: 'unidade',
                  label: 'Unidade',
                  value: unidadesCount,
                  tone: 'bg-mint border-mint-b',
                  dec: () => {
                    playUiSound('clickSoft');
                    setUnidadesCount((v) => Math.max(0, v - 1));
                  },
                  inc: () => {
                    playUiSound('slotPlace');
                    setUnidadesCount((v) => Math.min(9, v + 1));
                  }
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
          arReticleVariant="draw-grid"
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arTopOverlay={
            <div className="flex justify-center">
              <div className="card-tactile bg-cream w-full max-w-md px-5 py-3 shadow-md pointer-events-auto space-y-2">
                <p className="text-lg sm:text-2xl font-extrabold text-ink m-0">
                  Monte {target} no ábaco
                </p>
                <div
                  role="progressbar"
                  aria-label="Progresso do módulo"
                  aria-valuemin={0}
                  aria-valuemax={moduleTotalSteps}
                  aria-valuenow={Math.min(moduleTotalSteps, Math.max(0, moduleStep))}
                  className="w-full h-2.5 rounded-full bg-[#E3E0D8] overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-mint-active transition-all duration-300 ease-out"
                    style={{
                      width: `${Math.min(100, Math.max(0, (moduleStep / Math.max(1, moduleTotalSteps)) * 100))}%`
                    }}
                  />
                </div>
              </div>
            </div>
          }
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
              playUiSound('slotPlace');
              if (rod === 'unidade') setUnidadesCount((v) => Math.min(9, v + 1));
              if (rod === 'dezena') setDezenasCount((v) => Math.min(9, v + 1));
              if (rod === 'centena') setCentenasCount((v) => Math.min(9, v + 1));
            }}
            onDecrementRod={(rod) => {
              if (isSolved) return;
              playUiSound('clickSoft');
              if (rod === 'unidade') setUnidadesCount((v) => Math.max(0, v - 1));
              if (rod === 'dezena') setDezenasCount((v) => Math.max(0, v - 1));
              if (rod === 'centena') setCentenasCount((v) => Math.max(0, v - 1));
            }}
          />
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-none">
            {abacusControls}
          </div>
        )}
      </div>
    );
  }

  const target = DOURADO_TARGETS[round % DOURADO_TARGETS.length];
  const goldenDezenasCount = placedPieces.filter((item) => item.piece === 'dezena').length;
  const goldenUnidadesCount = placedPieces.filter((item) => item.piece === 'unidade').length;
  const current = goldenDezenasCount * 10 + goldenUnidadesCount;
  const isDouradoSolved = current === target;

  const goldenDock = (
    <div className="relative overflow-visible pointer-events-auto">
      <CelebrationBunnyPeek visible={isDouradoSolved} onContinue={onRoundComplete} />
      <nav
        aria-label="Peças do Material Dourado para arrastar ou selecionar"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full rounded-t-[1.35rem] rounded-b-none px-4 pb-3 pt-1 sm:px-7 sm:pb-3.5 shadow-xl overflow-visible"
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
                  playUiSound('click');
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

  const dragPreview = dragState?.isDragging ? (
    <div
      aria-hidden="true"
      className="fixed z-40 pointer-events-none w-24 h-24 rounded-2xl bg-cream border-[3px] border-mint-active-b shadow-2xl flex flex-col items-center justify-center gap-1"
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
  ) : null;

  return (
    <div className="flex flex-col justify-between gap-4 flex-1 pointer-events-none">
      <SensoryStage3D
        modoVisual={modoVisual}
        arReticleVariant="draw-grid"
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        arTopOverlay={
          <div className="flex justify-center">
            <div className="card-tactile bg-cream w-full max-w-md px-5 py-3 shadow-md pointer-events-auto space-y-2">
              <p className="text-lg sm:text-2xl font-extrabold text-ink m-0">
                Monte {target} usando o Material Dourado
              </p>
              <div
                role="progressbar"
                aria-label="Progresso do módulo"
                aria-valuemin={0}
                aria-valuemax={moduleTotalSteps}
                aria-valuenow={Math.min(moduleTotalSteps, Math.max(0, moduleStep))}
                className="w-full h-2.5 rounded-full bg-[#E3E0D8] overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-mint-active transition-all duration-300 ease-out"
                  style={{
                    width: `${Math.min(100, Math.max(0, (moduleStep / Math.max(1, moduleTotalSteps)) * 100))}%`
                  }}
                />
              </div>
            </div>
          </div>
        }
        arOverlay={
          <div className="space-y-3">
            {goldenDock}
            {dragPreview}
          </div>
        }
      >
        <group ref={sceneGroupRef}>
          <GoldenDropProjector
            sceneGroupRef={sceneGroupRef}
            projectorRef={projectorRef}
            isWebAr={modoVisual === 'webar'}
          />
          <DropShadowSpot3D
            position={dropPreviewPos}
            radius={dragState?.piece === 'dezena' ? 0.56 : 0.42}
            liftHeight={dragState?.isDragging ? computeLiftNorm(dragState.y) : 0}
          />
          {placedPieces.map((item) => (
            <SmoothPositionedGroup key={item.id} targetPosition={item.position}>
              {item.piece === 'dezena' ? (
                <DezenaMesh
                  position={[0, 0, 0]}
                  onClick={() => {
                    if (!isDouradoSolved) {
                      setPlacedPieces((prev) => prev.filter((p) => p.id !== item.id));
                    }
                  }}
                />
              ) : (
                <UnidadeMesh
                  position={[0, 0, 0]}
                  onClick={() => {
                    if (!isDouradoSolved) {
                      setPlacedPieces((prev) => prev.filter((p) => p.id !== item.id));
                    }
                  }}
                />
              )}
            </SmoothPositionedGroup>
          ))}
        </group>
      </SensoryStage3D>

      {arPlaced && modoVisual !== 'webar' && (
        <div className="fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-none">
          {goldenDock}
        </div>
      )}

      {modoVisual !== 'webar' && dragPreview}
    </div>
  );
}
