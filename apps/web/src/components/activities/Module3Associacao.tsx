import { useEffect, useRef, useState } from 'react';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { isSaposPhase } from '../../lib/saposLevels';
import { BottomHud, getDecimalHudSlots } from '../hud/BottomHud';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  CentenaMesh,
  DezenaMesh,
  MilharMesh,
  UnidadeMesh
} from '../three/ProceduralGoldenBeads3D';
import { SaposContagemActivity } from './SaposContagemActivity';
import { TenFrameActivity } from './TenFrameActivity';

interface Module3AssociacaoProps {
  faseId: string;
  subetapa: string;
  round: number;
  sessionSeed?: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

function DogSvg() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle cx="22" cy="24" r="13" fill="#F6AD49" stroke="#8A5E14" strokeWidth="2" />
      <ellipse cx="10" cy="21" rx="4" ry="8" fill="#D98B26" stroke="#8A5E14" strokeWidth="2" />
      <ellipse cx="34" cy="21" rx="4" ry="8" fill="#D98B26" stroke="#8A5E14" strokeWidth="2" />
      <circle cx="17" cy="22" r="2" fill="#2D3138" />
      <circle cx="27" cy="22" r="2" fill="#2D3138" />
      <ellipse cx="22" cy="27" rx="3" ry="2" fill="#2D3138" />
    </svg>
  );
}

interface DogDragState {
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
}

function Dog3D({
  position,
  onClick
}: {
  position: [number, number, number];
  onClick?: () => void;
}) {
  return (
    <group
      position={position}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.26, 0.56]} />
        <meshStandardMaterial color="#E69B42" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.52, 0.24]} castShadow>
        <boxGeometry args={[0.32, 0.3, 0.32]} />
        <meshStandardMaterial color="#F2AE57" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.46, 0.43]} castShadow>
        <boxGeometry args={[0.16, 0.13, 0.14]} />
        <meshStandardMaterial color="#F7D19C" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.5, 0.51]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshStandardMaterial color="#2D3138" roughness={0.4} />
      </mesh>
      <mesh position={[-0.08, 0.57, 0.4]}>
        <sphereGeometry args={[0.03, 10, 10]} />
        <meshStandardMaterial color="#2D3138" />
      </mesh>
      <mesh position={[0.08, 0.57, 0.4]}>
        <sphereGeometry args={[0.03, 10, 10]} />
        <meshStandardMaterial color="#2D3138" />
      </mesh>
      <mesh position={[-0.19, 0.52, 0.22]} rotation={[0, 0, 0.25]} castShadow>
        <boxGeometry args={[0.08, 0.24, 0.14]} />
        <meshStandardMaterial color="#B96F1E" roughness={0.65} />
      </mesh>
      <mesh position={[0.19, 0.52, 0.22]} rotation={[0, 0, -0.25]} castShadow>
        <boxGeometry args={[0.08, 0.24, 0.14]} />
        <meshStandardMaterial color="#B96F1E" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.4, -0.34]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 0.26, 8]} />
        <meshStandardMaterial color="#B96F1E" roughness={0.65} />
      </mesh>
      {[
        [-0.12, 0.09, 0.18],
        [0.12, 0.09, 0.18],
        [-0.12, 0.09, -0.18],
        [0.12, 0.09, -0.18]
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.18, 8]} />
          <meshStandardMaterial color="#D98B26" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

export function Module3Associacao({
  faseId,
  subetapa,
  round,
  sessionSeed = 1,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module3AssociacaoProps) {
  const [activeId, setActiveId] = useState<string | null>(
    faseId === 'dourado-exploracao' ? 'unidade' : null
  );
  const [placedCount, setPlacedCount] = useState(0);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');
  const [dogDrag, setDogDrag] = useState<DogDragState | null>(null);
  const [stageHovered, setStageHovered] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef(false);

  const targetDogs = [2, 4, 3][round % 3];
  const isDogSolved = faseId === 'cachorros-casinha' && placedCount === targetDogs;

  useEffect(() => {
    setPlacedCount(0);
    setDogDrag(null);
    setStageHovered(false);
    setActiveId(faseId === 'dourado-exploracao' ? 'unidade' : null);
  }, [faseId, round]);

  useEffect(() => {
    if (!dogDrag || faseId !== 'cachorros-casinha') return;

    function isOverStage(clientX: number, clientY: number): boolean {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return clientY < window.innerHeight - 140;
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom - 120
      );
    }

    function handlePointerMove(e: PointerEvent) {
      setDogDrag((prev) => {
        if (!prev) return null;
        const moved = Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 8;
        const active = prev.active || moved;
        if (active) {
          setStageHovered(isOverStage(e.clientX, e.clientY));
        }
        return { ...prev, x: e.clientX, y: e.clientY, active };
      });
    }

    function handlePointerUp(e: PointerEvent) {
      const current = dogDrag;
      setDogDrag(null);
      setStageHovered(false);
      if (!current || !current.active) return;

      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (!isDogSolved && isOverStage(e.clientX, e.clientY)) {
        setPlacedCount((v) => Math.min(targetDogs, v + 1));
        setActiveId(null);
        onHint('');
      }
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dogDrag, faseId, isDogSolved, targetDogs, onHint]);

  if (isSaposPhase(faseId)) {
    return (
      <SaposContagemActivity
        faseId={faseId}
        round={round}
        sessionSeed={sessionSeed}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  if (faseId === 'dourado-exploracao') {
    const slots = getDecimalHudSlots(1000);
    const hudElement = (
      <BottomHud
        slots={slots}
        activeSlotId={activeId}
        floating={modoVisual !== 'webar'}
        onSelectSlot={(id) => setActiveId(id)}
      />
    );
    const exploreAction = (
      <div className="fixed bottom-32 sm:bottom-36 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
        <button
          type="button"
          onClick={onRoundComplete}
          className="btn-pill bg-mint-active text-ink border-mint-active-b shadow-lg"
        >
          Já explorei esta peça →
        </button>
      </div>
    );
    return (
      <div className="flex flex-col justify-between gap-4 flex-1">
        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={
            <div className="space-y-3">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={onRoundComplete}
                  className="btn-pill bg-mint-active text-ink border-mint-active-b"
                >
                  Já explorei esta peça →
                </button>
              </div>
              {hudElement}
            </div>
          }
        >
          {activeId === 'unidade' && <UnidadeMesh position={[0, 0.3, 0]} scale={1.5} />}
          {activeId === 'dezena' && <DezenaMesh position={[0, 1.3, 0]} />}
          {activeId === 'centena' && <CentenaMesh position={[0, 0.2, 0]} />}
          {activeId === 'milhar' && <MilharMesh position={[0, 1.15, 0]} />}
        </SensoryStage3D>

        {arPlaced && modoVisual !== 'webar' && (
          <>
            {exploreAction}
            {hudElement}
          </>
        )}
      </div>
    );
  }

  if (faseId === 'cachorros-casinha') {
    const isSolved = placedCount === targetDogs;

    function handleAddDog() {
      if (isSolved) return;
      if (activeId !== 'dog') {
        onHint('Arraste o cachorro até a casinha ou toque no cartão e depois na casinha.');
        return;
      }
      setPlacedCount((v) => Math.min(targetDogs, v + 1));
      onHint('');
    }

    function handleRemoveDog() {
      if (isSolved || placedCount <= 0) return;
      setPlacedCount((v) => Math.max(0, v - 1));
      onHint('');
    }

    const dogActionBar = (
      <div className="card-tactile bg-cream px-4 py-2.5 flex flex-wrap items-center justify-center gap-3 shadow-lg pointer-events-auto">
        <span className="font-extrabold text-base sm:text-lg text-ink">
          Na casinha: {placedCount} de {targetDogs}
        </span>
        <button
          type="button"
          disabled={isSolved}
          onClick={handleAddDog}
          className="btn-pill bg-mint-active text-ink border-mint-active-b"
        >
          Colocar cachorro na casinha
        </button>
        {placedCount > 0 && !isSolved && (
          <button
            type="button"
            onClick={handleRemoveDog}
            className="btn-pill bg-card text-ink border-soft-border"
          >
            Tirar 1 cachorro
          </button>
        )}
      </div>
    );

    const isSelected = activeId === 'dog';
    const isDraggingDog = Boolean(dogDrag?.active);

    const dogDock = (
      <div
        className={
          modoVisual === 'webar'
            ? 'relative w-full pointer-events-auto overflow-visible'
            : 'fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-1rem)] pointer-events-auto overflow-visible'
        }
      >
        <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
        <nav
          aria-label="Cachorro disponível para colocar na casinha"
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 rounded-[1.25rem] px-4 pb-3 pt-2 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible"
          style={{ backgroundColor: 'var(--deck-navy)' }}
        >
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={isSolved}
              aria-pressed={isSelected}
              aria-label="Arrastar ou selecionar cachorro"
              onPointerDown={(e) => {
                if (isSolved || e.button !== 0) return;
                setDogDrag({
                  startX: e.clientX,
                  startY: e.clientY,
                  x: e.clientX,
                  y: e.clientY,
                  active: false
                });
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (suppressClickRef.current || isSolved) return;
                setActiveId((prev) => (prev === 'dog' ? null : 'dog'));
                onHint('');
              }}
              className={`w-[5.75rem] h-[5.75rem] sm:w-[6.75rem] sm:h-[6.75rem] shrink-0 rounded-[1.25rem] p-2 transition-transform touch-none select-none cursor-grab active:cursor-grabbing ${
                isSelected
                  ? '-translate-y-2 ring-4 ring-[#80CFF3] shadow-xl'
                  : 'hover:-translate-y-1 shadow-md'
              } ${isDraggingDog ? 'opacity-35 scale-95' : ''}`}
              style={{ backgroundColor: 'var(--deck-card-lilac)' }}
            >
              <span className="w-full h-full rounded-[0.875rem] bg-[#FFFDF9] flex items-center justify-center">
                <DogSvg />
              </span>
            </button>
          </div>
        </nav>
      </div>
    );

    return (
      <div ref={stageRef} className="relative flex flex-col justify-between gap-4 flex-1">
        {stageHovered && !isSolved && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-4 top-20 bottom-36 z-10 rounded-3xl border-4 border-dashed border-[#53B0DC] bg-[#80CFF3]/10 transition-opacity"
          />
        )}

        <SensoryStage3D
          modoVisual={modoVisual}
          onExitAr={onExitAr}
          onPlacedChange={setArPlaced}
          arOverlay={
            <div className="space-y-3">
              {dogActionBar}
              {dogDock}
            </div>
          }
        >
          <group
            onClick={(e) => {
              e.stopPropagation();
              handleAddDog();
            }}
          >
            <mesh position={[0, 0.9, -0.6]} castShadow receiveShadow>
              <boxGeometry args={[2.6, 1.6, 1.8]} />
              <meshStandardMaterial color="#F5E07E" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.52, 0.32]}>
              <boxGeometry args={[0.75, 0.85, 0.08]} />
              <meshStandardMaterial color="#6B4C35" roughness={0.85} />
            </mesh>
            <mesh position={[0, 2.05, -0.6]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[2.1, 1.1, 4]} />
              <meshStandardMaterial color="#F2B8C6" roughness={0.65} />
            </mesh>
          </group>
          {Array.from({ length: placedCount }).map((_, idx) => {
            const xOffset = (idx - (placedCount - 1) / 2) * 0.85;
            return (
              <Dog3D
                key={idx}
                position={[xOffset, 0.05, 1.15]}
                onClick={handleRemoveDog}
              />
            );
          })}
        </SensoryStage3D>

        {dogDrag?.active && (
          <div
            aria-hidden="true"
            className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: dogDrag.x, top: dogDrag.y }}
          >
            <div
              className="w-[5.75rem] h-[5.75rem] sm:w-[6.75rem] sm:h-[6.75rem] rounded-[1.25rem] p-2 shadow-2xl scale-105"
              style={{ backgroundColor: 'var(--deck-card-lilac)' }}
            >
              <div className="w-full h-full rounded-[0.875rem] bg-[#FFFDF9] flex items-center justify-center">
                <DogSvg />
              </div>
            </div>
          </div>
        )}

        {arPlaced && modoVisual !== 'webar' && (
          <>
            <div className="fixed bottom-32 sm:bottom-36 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-xl flex justify-center pointer-events-none">
              {dogActionBar}
            </div>
            {dogDock}
          </>
        )}
      </div>
    );
  }

  if (faseId === 'estrelas-ten-frame' || faseId.startsWith('estrelas-nivel-')) {
    return (
      <TenFrameActivity
        faseId={faseId}
        subetapa={subetapa}
        round={round}
        sessionSeed={sessionSeed}
        onHint={onHint}
        onRoundComplete={onRoundComplete}
      />
    );
  }

  return (
    <SaposContagemActivity
      faseId={faseId}
      round={round}
      sessionSeed={sessionSeed}
      onHint={onHint}
      onRoundComplete={onRoundComplete}
    />
  );
}
