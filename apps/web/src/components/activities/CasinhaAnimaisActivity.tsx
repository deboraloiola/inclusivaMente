import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import {
  DropShadowSpot3D,
  GroundDropZone3D,
  SmoothPositionedGroup,
  computeLiftNorm,
  resolveOverlapPositions
} from '../three/DropShadowSpot3D';
import { SensoryStage3D } from '../three/SensoryStage3D';

export type CasinhaAnimalKind = 'dog' | 'cat' | 'chicken';

interface CasinhaRoundConfig {
  animals: CasinhaAnimalKind[];
  targets: Record<CasinhaAnimalKind, number>;
}

interface PlacedAnimalItem {
  id: number;
  kind: CasinhaAnimalKind;
  position: [number, number, number];
}

interface AnimalDragState {
  kind: CasinhaAnimalKind;
  startX: number;
  startY: number;
  x: number;
  y: number;
  active: boolean;
}

type AnimalProjectorFn = (clientX: number, clientY: number) => [number, number, number] | null;

interface CasinhaAnimaisActivityProps {
  faseId: string;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

const ANIMAL_META: Record<
  CasinhaAnimalKind,
  { singular: string; plural: string; label: string }
> = {
  dog: { singular: 'cachorro', plural: 'cachorros', label: 'Cachorro' },
  cat: { singular: 'gato', plural: 'gatos', label: 'Gato' },
  chicken: { singular: 'galinha', plural: 'galinhas', label: 'Galinha' }
};

function getCasinhaRoundConfig(faseId: string, round: number): CasinhaRoundConfig {
  if (faseId === 'casinha-nivel-2') {
    const sets: CasinhaRoundConfig[] = [
      { animals: ['dog', 'cat'], targets: { dog: 2, cat: 1, chicken: 0 } },
      { animals: ['dog', 'cat'], targets: { dog: 1, cat: 3, chicken: 0 } },
      { animals: ['dog', 'cat'], targets: { dog: 3, cat: 2, chicken: 0 } }
    ];
    return sets[round % sets.length];
  }
  if (faseId === 'casinha-nivel-3') {
    const sets: CasinhaRoundConfig[] = [
      { animals: ['dog', 'cat', 'chicken'], targets: { dog: 2, cat: 1, chicken: 1 } },
      { animals: ['dog', 'cat', 'chicken'], targets: { dog: 1, cat: 2, chicken: 2 } },
      { animals: ['dog', 'cat', 'chicken'], targets: { dog: 2, cat: 2, chicken: 1 } }
    ];
    return sets[round % sets.length];
  }
  const sets: CasinhaRoundConfig[] = [
    { animals: ['dog'], targets: { dog: 2, cat: 0, chicken: 0 } },
    { animals: ['dog'], targets: { dog: 4, cat: 0, chicken: 0 } },
    { animals: ['dog'], targets: { dog: 3, cat: 0, chicken: 0 } }
  ];
  return sets[round % sets.length];
}

function formatAnimalQuantity(kind: CasinhaAnimalKind, count: number): string {
  const meta = ANIMAL_META[kind];
  return `${count} ${count === 1 ? meta.singular : meta.plural}`;
}

export function getCasinhaInstruction(faseId: string, round: number): string {
  const config = getCasinhaRoundConfig(faseId, round);
  const parts = config.animals
    .filter((kind) => config.targets[kind] > 0)
    .map((kind) => formatAnimalQuantity(kind, config.targets[kind]));
  if (parts.length === 1) {
    return `Coloque ${parts[0]} na casinha`;
  }
  if (parts.length === 2) {
    return `Coloque ${parts[0]} e ${parts[1]} na casinha`;
  }
  return `Coloque ${parts[0]}, ${parts[1]} e ${parts[2]} na casinha`;
}

function AnimalDropProjector({
  sceneGroupRef,
  projectorRef
}: {
  sceneGroupRef: React.RefObject<THREE.Group | null>;
  projectorRef: React.RefObject<AnimalProjectorFn | null>;
}) {
  const { camera, gl } = useThree();

  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();
    const planeNormal = new THREE.Vector3(0, 1, 0);
    const planeOrigin = new THREE.Vector3(0, 0.05, 0);
    const groundPlane = new THREE.Plane();
    const inverseMatrix = new THREE.Matrix4();

    projectorRef.current = (clientX, clientY) => {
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

      const liftY = 0.55 + computeLiftNorm(clientY) * 2.05;
      const group = sceneGroupRef.current;
      if (group) {
        group.updateWorldMatrix(true, false);
        const worldOrigin = planeOrigin.set(0, liftY, 0).clone().applyMatrix4(group.matrixWorld);
        const normalMatrix = new THREE.Matrix3().getNormalMatrix(group.matrixWorld);
        const worldNormal = planeNormal.clone().applyMatrix3(normalMatrix).normalize();
        groundPlane.setFromNormalAndCoplanarPoint(worldNormal, worldOrigin);
        const hit = raycaster.ray.intersectPlane(groundPlane, hitPoint);
        if (!hit) {
          return [Math.max(-3.2, Math.min(3.2, pointer.x * 2.8)), 0.05, 1.15];
        }
        inverseMatrix.copy(group.matrixWorld).invert();
        const localHit = hitPoint.clone().applyMatrix4(inverseMatrix);
        const clampedX = Math.max(-2.35, Math.min(2.35, localHit.x));
        const clampedZ = Math.max(0.55, Math.min(2.55, localHit.z));
        return [clampedX, 0.05, clampedZ];
      }

      groundPlane.set(planeNormal, -liftY);
      const hit = raycaster.ray.intersectPlane(groundPlane, hitPoint);
      if (!hit) {
        return [Math.max(-2.35, Math.min(2.35, pointer.x * 2.2)), 0.05, 1.5];
      }
      const clampedX = Math.max(-2.35, Math.min(2.35, hitPoint.x));
      const clampedZ = Math.max(0.55, Math.min(2.55, hitPoint.z));
      return [clampedX, 0.05, clampedZ];
    };

    return () => {
      projectorRef.current = null;
    };
  }, [camera, gl, sceneGroupRef, projectorRef]);

  return null;
}

function DogSvg() {
  return (
    <svg width="46" height="46" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle cx="22" cy="24" r="13" fill="#F6AD49" stroke="#8A5E14" strokeWidth="2" />
      <ellipse cx="10" cy="21" rx="4" ry="8" fill="#D98B26" stroke="#8A5E14" strokeWidth="2" />
      <ellipse cx="34" cy="21" rx="4" ry="8" fill="#D98B26" stroke="#8A5E14" strokeWidth="2" />
      <circle cx="17" cy="22" r="2" fill="#2D3138" />
      <circle cx="27" cy="22" r="2" fill="#2D3138" />
      <ellipse cx="22" cy="27" rx="3" ry="2" fill="#2D3138" />
    </svg>
  );
}

function CatSvg() {
  return (
    <svg width="46" height="46" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <polygon points="10,19 13,8 20,15" fill="#B6AEC4" stroke="#5A526B" strokeWidth="2" strokeLinejoin="round" />
      <polygon points="34,19 31,8 24,15" fill="#B6AEC4" stroke="#5A526B" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="22" cy="24" r="12.5" fill="#CEC7DC" stroke="#5A526B" strokeWidth="2" />
      <circle cx="17" cy="23" r="2" fill="#2D3138" />
      <circle cx="27" cy="23" r="2" fill="#2D3138" />
      <polygon points="22,28 19.5,25.5 24.5,25.5" fill="#DF8B9E" />
      <path d="M12 26H16M28 26H32M12.5 29L16 28M31.5 29L28 28" stroke="#5A526B" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ChickenSvg() {
  return (
    <svg width="46" height="46" viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <path d="M17 13C17 9.5 20.5 9.5 21 12.5C22 8.5 26 9.5 25.5 13C27.5 11 29.5 13.5 27.5 15.5" fill="#DF7272" stroke="#9B3E3E" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="22" cy="25" r="12" fill="#FBF4E4" stroke="#A68E68" strokeWidth="2" />
      <circle cx="17.5" cy="23" r="2" fill="#2D3138" />
      <circle cx="26.5" cy="23" r="2" fill="#2D3138" />
      <polygon points="22,30 18.5,26 25.5,26" fill="#F2B142" stroke="#B67A19" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="22" cy="32" r="2" fill="#DF7272" />
    </svg>
  );
}

function AnimalIcon({ kind }: { kind: CasinhaAnimalKind }) {
  if (kind === 'cat') return <CatSvg />;
  if (kind === 'chicken') return <ChickenSvg />;
  return <DogSvg />;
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

function Cat3D({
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
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.32, 0.24, 0.48]} />
        <meshStandardMaterial color="#B9B0CC" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.46, 0.2]} castShadow>
        <boxGeometry args={[0.28, 0.26, 0.26]} />
        <meshStandardMaterial color="#CFC8DF" roughness={0.6} />
      </mesh>
      <mesh position={[-0.1, 0.64, 0.2]} castShadow>
        <coneGeometry args={[0.065, 0.14, 4]} />
        <meshStandardMaterial color="#9F93B8" roughness={0.6} />
      </mesh>
      <mesh position={[0.1, 0.64, 0.2]} castShadow>
        <coneGeometry args={[0.065, 0.14, 4]} />
        <meshStandardMaterial color="#9F93B8" roughness={0.6} />
      </mesh>
      <mesh position={[-0.07, 0.48, 0.34]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial color="#2D3138" />
      </mesh>
      <mesh position={[0.07, 0.48, 0.34]}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshStandardMaterial color="#2D3138" />
      </mesh>
      <mesh position={[0, 0.43, 0.34]}>
        <sphereGeometry args={[0.032, 10, 10]} />
        <meshStandardMaterial color="#DF8B9E" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.42, -0.3]} rotation={[-0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.035, 0.36, 8]} />
        <meshStandardMaterial color="#9F93B8" roughness={0.65} />
      </mesh>
      {[
        [-0.1, 0.08, 0.16],
        [0.1, 0.08, 0.16],
        [-0.1, 0.08, -0.16],
        [0.1, 0.08, -0.16]
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.038, 0.038, 0.16, 8]} />
          <meshStandardMaterial color="#A89EC0" roughness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function Chicken3D({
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
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.2, 14, 14]} />
        <meshStandardMaterial color="#FBF3E2" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.44, 0.12]} castShadow>
        <sphereGeometry args={[0.13, 14, 14]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.58, 0.12]} castShadow>
        <boxGeometry args={[0.05, 0.09, 0.14]} />
        <meshStandardMaterial color="#DF6E6E" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.43, 0.27]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.045, 0.11, 6]} />
        <meshStandardMaterial color="#F2B142" roughness={0.5} />
      </mesh>
      <mesh position={[-0.06, 0.47, 0.22]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#2D3138" />
      </mesh>
      <mesh position={[0.06, 0.47, 0.22]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#2D3138" />
      </mesh>
      <mesh position={[-0.2, 0.24, -0.02]} rotation={[0, 0, 0.15]} castShadow>
        <boxGeometry args={[0.05, 0.16, 0.2]} />
        <meshStandardMaterial color="#EFE3CA" roughness={0.7} />
      </mesh>
      <mesh position={[0.2, 0.24, -0.02]} rotation={[0, 0, -0.15]} castShadow>
        <boxGeometry args={[0.05, 0.16, 0.2]} />
        <meshStandardMaterial color="#EFE3CA" roughness={0.7} />
      </mesh>
      <mesh position={[-0.07, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.14, 6]} />
        <meshStandardMaterial color="#E69B3A" roughness={0.6} />
      </mesh>
      <mesh position={[0.07, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.14, 6]} />
        <meshStandardMaterial color="#E69B3A" roughness={0.6} />
      </mesh>
    </group>
  );
}

function getFallbackPosition(index: number): [number, number, number] {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const x = (col - 1.5) * 0.85;
  const z = 1.15 + row * 0.8;
  return [x, 0.05, z];
}

export function CasinhaAnimaisActivity({
  faseId,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: CasinhaAnimaisActivityProps) {
  const config = useMemo(() => getCasinhaRoundConfig(faseId, round), [faseId, round]);
  const isLevel1 = faseId === 'casinha-nivel-1' || faseId === 'cachorros-casinha';
  const [selectedKind, setSelectedKind] = useState<CasinhaAnimalKind | null>(null);
  const [placedItems, setPlacedItems] = useState<PlacedAnimalItem[]>([]);
  const [arPlaced, setArPlaced] = useState(modoVisual !== 'webar');
  const [dragState, setDragState] = useState<AnimalDragState | null>(null);
  const [dropPreviewPos, setDropPreviewPos] = useState<[number, number, number] | null>(null);
  const [stageHovered, setStageHovered] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sceneGroupRef = useRef<THREE.Group | null>(null);
  const projectorRef = useRef<AnimalProjectorFn | null>(null);
  const suppressClickRef = useRef(false);
  const nextIdRef = useRef(1);

  const counts = useMemo<Record<CasinhaAnimalKind, number>>(() => {
    const res: Record<CasinhaAnimalKind, number> = { dog: 0, cat: 0, chicken: 0 };
    for (const item of placedItems) {
      res[item.kind] += 1;
    }
    return res;
  }, [placedItems]);

  const isSolved = config.animals.every((kind) => counts[kind] === config.targets[kind]);
  const instructionText = useMemo(() => getCasinhaInstruction(faseId, round), [faseId, round]);

  useEffect(() => {
    setPlacedItems([]);
    setSelectedKind(null);
    setDragState(null);
    setDropPreviewPos(null);
    setStageHovered(false);
    onHint('');
  }, [faseId, round, onHint]);

  function addAnimal(kind: CasinhaAnimalKind, position?: [number, number, number]) {
    if (isSolved || placedItems.length >= 10) return;
    playUiSound('slotPlace');
    const finalPosition = position ?? getFallbackPosition(placedItems.length);
    setPlacedItems((prev) =>
      resolveOverlapPositions(
        [...prev, { id: nextIdRef.current++, kind, position: finalPosition }],
        (item) => (item.kind === 'chicken' ? 0.3 : 0.38),
        { minX: -2.35, maxX: 2.35, minZ: 0.55, maxZ: 2.55 }
      )
    );
  }

  function removeAnimalById(id: number) {
    if (isSolved) return;
    playUiSound('clickSoft');
    setPlacedItems((prev) => prev.filter((item) => item.id !== id));
  }

  useEffect(() => {
    if (!dragState) return;

    function isOverStage(clientX: number, clientY: number): boolean {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return clientY < window.innerHeight - 130;
      return (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom - 120
      );
    }

    function handlePointerMove(e: PointerEvent) {
      setDragState((prev) => {
        if (!prev) return null;
        const moved = Math.hypot(e.clientX - prev.startX, e.clientY - prev.startY) > 8;
        const active = prev.active || moved;
        if (active) {
          const over = isOverStage(e.clientX, e.clientY);
          setStageHovered(over);
          setDropPreviewPos(over ? (projectorRef.current?.(e.clientX, e.clientY) ?? null) : null);
        }
        return { ...prev, x: e.clientX, y: e.clientY, active };
      });
    }

    function handlePointerUp(e: PointerEvent) {
      const current = dragState;
      setDragState(null);
      setDropPreviewPos(null);
      setStageHovered(false);
      if (!current || !current.active) return;

      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (!isSolved && isOverStage(e.clientX, e.clientY)) {
        const projected = projectorRef.current?.(e.clientX, e.clientY) ?? undefined;
        addAnimal(current.kind, projected);
        setSelectedKind(null);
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
  }, [dragState, isSolved, placedItems.length]);

  function handleHouseClick() {
    if (isSolved || !selectedKind) return;
    addAnimal(selectedKind);
  }

  const level1Counter = isLevel1 ? (
    <div className="card-tactile bg-cream px-4 py-2 flex flex-wrap items-center justify-center gap-2 shadow-md pointer-events-auto">
      {config.animals.map((kind) => {
        const done = counts[kind] === config.targets[kind];
        return (
          <span
            key={kind}
            className={`px-3.5 py-1 rounded-full text-sm sm:text-base font-extrabold border-2 ${
              done
                ? 'bg-mint-active border-mint-active-b text-ink'
                : 'bg-card border-soft-border text-ink'
            }`}
          >
            {ANIMAL_META[kind].label}: {counts[kind]}/{config.targets[kind]}
          </span>
        );
      })}
    </div>
  ) : null;

  const animalDock = (
    <div
      className={
        modoVisual === 'webar'
          ? 'relative w-full pointer-events-auto overflow-visible'
          : 'fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible'
      }
    >
      <CelebrationBunnyPeek visible={isSolved} onContinue={onRoundComplete} />
      <nav
        aria-label="Animais disponíveis para colocar na casinha"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full rounded-t-[1.25rem] rounded-b-none px-4 pb-3 pt-2 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible"
        style={{ backgroundColor: 'var(--deck-navy)' }}
      >
        <div className="flex flex-nowrap items-center justify-center gap-3">
          {config.animals.map((kind) => {
            const isSelected = selectedKind === kind;
            const isDraggingThis = Boolean(dragState?.active && dragState.kind === kind);
            return (
              <button
                key={kind}
                type="button"
                disabled={isSolved}
                aria-pressed={isSelected}
                aria-label={`Arrastar ou selecionar ${ANIMAL_META[kind].label}`}
                onPointerDown={(e) => {
                  if (isSolved || e.button !== 0) return;
                  e.stopPropagation();
                  setDragState({
                    kind,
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
                  playUiSound('click');
                  setSelectedKind((prev) => (prev === kind ? null : kind));
                }}
                className={`w-[5.75rem] h-[5.75rem] sm:w-[6.75rem] sm:h-[6.75rem] shrink-0 rounded-[1.25rem] p-2 transition-transform touch-none select-none cursor-grab active:cursor-grabbing ${
                  isSelected
                    ? '-translate-y-2 ring-4 ring-[#80CFF3] shadow-xl'
                    : 'hover:-translate-y-1 shadow-md'
                } ${isDraggingThis ? 'opacity-35 scale-95' : ''}`}
                style={{ backgroundColor: 'var(--deck-card-lilac)' }}
              >
                <span className="w-full h-full rounded-[0.875rem] bg-[#FFFDF9] flex items-center justify-center">
                  <AnimalIcon kind={kind} />
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );

  const dragPreview = dragState?.active ? (
    <div
      aria-hidden="true"
      className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
      style={{ left: dragState.x, top: dragState.y }}
    >
      <div
        className="w-[5.75rem] h-[5.75rem] sm:w-[6.75rem] sm:h-[6.75rem] rounded-[1.25rem] p-2 shadow-2xl scale-105"
        style={{ backgroundColor: 'var(--deck-card-lilac)' }}
      >
        <div className="w-full h-full rounded-[0.875rem] bg-[#FFFDF9] flex items-center justify-center">
          <AnimalIcon kind={dragState.kind} />
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div ref={stageRef} className="relative flex flex-col justify-between gap-4 flex-1">
      <SensoryStage3D
        modoVisual={modoVisual}
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        cameraPosition={[0, 5.8, 10.2]}
        cameraTarget={[0, 0.65, 0.5]}
        arOverlay={
          <div className="space-y-3">
            <div className="flex justify-center">
              <div className="card-tactile bg-cream px-5 py-2.5 text-center shadow-md pointer-events-auto">
                <p className="text-base sm:text-xl font-extrabold text-ink m-0">{instructionText}</p>
              </div>
            </div>
            {level1Counter && <div className="flex justify-center">{level1Counter}</div>}
            {animalDock}
            {dragPreview}
          </div>
        }
      >
        <AnimalDropProjector sceneGroupRef={sceneGroupRef} projectorRef={projectorRef} />
        <group ref={sceneGroupRef}>
          <GroundDropZone3D
            position={[0, 0.01, 1.55]}
            width={5.4}
            depth={2.5}
            active={Boolean(stageHovered && !isSolved)}
          />
          <DropShadowSpot3D
            position={dropPreviewPos}
            radius={0.52}
            liftHeight={dragState?.active ? computeLiftNorm(dragState.y) : 0}
          />
          <group
            onClick={(e) => {
              e.stopPropagation();
              handleHouseClick();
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

          {placedItems.map((item) => (
            <SmoothPositionedGroup key={item.id} targetPosition={item.position}>
              {item.kind === 'cat' ? (
                <Cat3D
                  position={[0, 0, 0]}
                  onClick={() => removeAnimalById(item.id)}
                />
              ) : item.kind === 'chicken' ? (
                <Chicken3D
                  position={[0, 0, 0]}
                  onClick={() => removeAnimalById(item.id)}
                />
              ) : (
                <Dog3D
                  position={[0, 0, 0]}
                  onClick={() => removeAnimalById(item.id)}
                />
              )}
            </SmoothPositionedGroup>
          ))}
        </group>
      </SensoryStage3D>

      {modoVisual !== 'webar' && dragPreview}

      {arPlaced && modoVisual !== 'webar' && (
        <>
          {level1Counter && (
            <div className="fixed bottom-32 sm:bottom-36 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-xl flex justify-center pointer-events-none">
              {level1Counter}
            </div>
          )}
          {animalDock}
        </>
      )}
    </div>
  );
}
