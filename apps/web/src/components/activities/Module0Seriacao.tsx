import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { playUiSound } from '../../lib/uiSounds';
import { CelebrationBunnyPeek } from '../hud/CelebrationBunnyPeek';
import { CheckIcon } from '../hud/AppIcons';
import {
  DropShadowSpot3D,
  SmoothPositionedGroup,
  computeLiftNorm
} from '../three/DropShadowSpot3D';
import { SensoryStage3D } from '../three/SensoryStage3D';
import {
  CYLINDER_BASE_TOP_Y,
  CylinderPieceMesh,
  ProceduralCylinders3D,
  findCylinderSlotFromLocalPoint,
  getCylinderSlotLocalX,
  isLocalPointOverCylinderBase,
  type CylinderSlot,
  type CylinderSwapAnim,
  type SlotScreenRect
} from '../three/ProceduralCylinders3D';

interface Module0SeriacaoProps {
  faseId: string;
  comCor?: boolean;
  round: number;
  modoVisual: ModoSensorialVisual;
  onExitAr: () => void;
  onHint: (msg: string) => void;
  onRoundComplete: () => void;
}

type CylinderCount = 2 | 3 | 4;

const HEIGHTS_BY_COUNT: Record<CylinderCount, number[]> = {
  2: [0.95, 2.05],
  3: [0.75, 1.4, 2.05],
  4: [0.65, 1.15, 1.65, 2.15]
};

const YES_NO_ROUNDS: { heights: [number, number]; isOrdered: boolean }[] = [
  { heights: [0.95, 2.05], isOrdered: true },
  { heights: [2.05, 0.95], isOrdered: false },
  { heights: [0.8, 1.9], isOrdered: true }
];

const CYL_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];
const NEUTRAL_COLOR = '#C8B59B';
const DRAG_THRESHOLD_PX = 8;

type CylinderProjectorFn = (
  clientX: number,
  clientY: number
) => [number, number, number] | null;

function CylinderDropProjector({
  sceneGroupRef,
  projectorRef,
  isWebAr,
  cylinderCount
}: {
  sceneGroupRef: React.RefObject<THREE.Group | null>;
  projectorRef: React.RefObject<CylinderProjectorFn | null>;
  isWebAr: boolean;
  cylinderCount: number;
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

    projectorRef.current = (clientX, clientY) => {
      const rect = gl.domElement.getBoundingClientRect();
      const width = rect.width > 0 ? rect.width : window.innerWidth;
      const height = rect.height > 0 ? rect.height : window.innerHeight;
      const left = rect.width > 0 ? rect.left : 0;
      const top = rect.height > 0 ? rect.top : 0;
      if (width <= 0 || height <= 0) return null;

      pointer.x = ((clientX - left) / width) * 2 - 1;
      pointer.y = -((clientY - top) / height) * 2 + 1;

      const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera;
      activeCamera.updateMatrixWorld();
      raycaster.setFromCamera(pointer, activeCamera);

      const liftNorm = computeLiftNorm(clientY);
      const liftY = CYLINDER_BASE_TOP_Y + 0.45 + liftNorm * 1.95;
      const maxX = Math.max(2.6, (cylinderCount * 1.4 + 1.4) / 2);
      const maxZ = isWebAr ? 1.85 : 2.6;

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
          return [fallbackX, CYLINDER_BASE_TOP_Y, 0];
        }
        inverseMatrix.copy(group.matrixWorld).invert();
        const localHit = hitPoint.clone().applyMatrix4(inverseMatrix);
        const clampedX = Math.max(-maxX, Math.min(maxX, localHit.x));
        const clampedZ = Math.max(-maxZ, Math.min(maxZ, localHit.z));
        return [clampedX, CYLINDER_BASE_TOP_Y, clampedZ];
      }

      horizontalPlane.set(upNormal, -liftY);
      const hit = raycaster.ray.intersectPlane(horizontalPlane, hitPoint);
      if (!hit) {
        const fallbackX = Math.max(-maxX, Math.min(maxX, pointer.x * maxX));
        return [fallbackX, CYLINDER_BASE_TOP_Y, 0];
      }
      const clampedX = Math.max(-maxX, Math.min(maxX, hitPoint.x));
      const clampedZ = Math.max(-maxZ, Math.min(maxZ, hitPoint.z));
      return [clampedX, CYLINDER_BASE_TOP_Y, clampedZ];
    };

    return () => {
      projectorRef.current = null;
    };
  }, [camera, gl, sceneGroupRef, projectorRef, isWebAr, cylinderCount]);

  return null;
}

function CylinderCameraRig({ slotCount }: { slotCount: number }) {
  const { camera, gl, size } = useThree();

  useEffect(() => {
    if (gl.xr.isPresenting) return;
    const persp = camera as THREE.PerspectiveCamera;
    const aspect = Math.max(0.35, size.width / Math.max(1, size.height));
    const vFovRad = ((persp.fov || 42) * Math.PI) / 180;
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = tanHalfV * aspect;

    const baseWidth = slotCount * 1.4 + 1.0;
    const halfWidth = (baseWidth / 2) * 1.24;
    const distH = halfWidth / tanHalfH;
    const distV = 2.65 / tanHalfV;
    const dist = Math.max(distH, distV, 6.4);

    const targetY = 0.7;
    camera.position.set(0, targetY + dist * 0.62, dist * 0.78);
    camera.lookAt(0, targetY, 0);
    if ('updateProjectionMatrix' in camera) {
      persp.updateProjectionMatrix();
    }
  }, [camera, gl, size.width, size.height, slotCount]);

  return null;
}

function parseCountFromFaseId(faseId: string): CylinderCount {
  if (faseId === 'seriacao-2-cilindros') return 2;
  if (faseId === 'seriacao-3-cilindros') return 3;
  if (faseId === 'seriacao-4-cilindros') return 4;
  return 2;
}

function getDeckOrder(heights: number[], round: number): number[] {
  const n = heights.length;
  if (n === 2) return [heights[1], heights[0]];
  if (n === 3) {
    const patterns = [
      [2, 0, 1],
      [1, 2, 0],
      [2, 1, 0]
    ];
    return patterns[round % patterns.length].map((i) => heights[i]);
  }
  const patterns = [
    [2, 0, 3, 1],
    [3, 1, 0, 2],
    [1, 3, 2, 0]
  ];
  return patterns[round % patterns.length].map((i) => heights[i]);
}

type CylinderTier = 1 | 2 | 3 | 4;

const CYLINDER_IMAGE_BY_TIER: Record<CylinderTier, string> = {
  1: '/images/ui/cilinder_1.png?v=2',
  2: '/images/ui/cilinder_2.png?v=2',
  3: '/images/ui/cilinder_3.png?v=2',
  4: '/images/ui/cilinder_4.png?v=2'
};

function getCylinderTier(height: number, referenceHeights: number[]): CylinderTier {
  const sorted = [...referenceHeights].sort((a, b) => a - b);
  const idx = sorted.findIndex((item) => Math.abs(item - height) < 0.01);
  const clamped = Math.min(3, Math.max(0, idx >= 0 ? idx : 0));
  return (clamped + 1) as CylinderTier;
}

function CylinderCardVisual({
  tier,
  neutral = false
}: {
  tier: CylinderTier;
  neutral?: boolean;
}) {
  return (
    <img
      src={CYLINDER_IMAGE_BY_TIER[tier]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`absolute bottom-1.5 sm:bottom-2 left-1/2 -translate-x-1/2 w-[132%] h-auto max-w-none select-none pointer-events-none ${
        neutral ? 'grayscale brightness-95 sepia-[.28]' : ''
      }`}
    />
  );
}

interface DragState {
  height: number;
  color: string;
  tier: CylinderTier;
  sourceSlotIdx: number | null;
  pointerId: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  active: boolean;
}

export function Module0Seriacao({
  faseId,
  comCor = true,
  round,
  modoVisual,
  onExitAr,
  onHint,
  onRoundComplete
}: Module0SeriacaoProps) {
  const isYesNoStage = faseId === 'seriacao-sim-nao';
  const isWebAr = modoVisual === 'webar';
  const [arPlaced, setArPlaced] = useState(!isWebAr);
  const [yesNoAnswer, setYesNoAnswer] = useState<'sim' | 'nao' | null>(null);

  const cylinderCount = parseCountFromFaseId(faseId);
  const heights = HEIGHTS_BY_COUNT[cylinderCount];
  const deckHeights = useMemo(() => getDeckOrder(heights, round), [heights, round]);

  const [placed, setPlaced] = useState<(number | null)[]>(() => heights.map(() => null));
  const [activeHeight, setActiveHeight] = useState<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredDropSlot, setHoveredDropSlot] = useState<number | null>(null);
  const [dropPreviewPos, setDropPreviewPos] = useState<[number, number, number] | null>(null);
  const [swapAnim, setSwapAnim] = useState<CylinderSwapAnim | null>(null);

  const sceneGroupRef = useRef<THREE.Group | null>(null);
  const projectorRef = useRef<CylinderProjectorFn | null>(null);
  const slotBoundsRef = useRef<SlotScreenRect[]>([]);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const swapIdRef = useRef(0);
  const handlersRef = useRef({
    resolveDropTarget: (
      _x: number,
      _y: number
    ): { slotIdx: number | null; projectedPos: [number, number, number] | null } => ({
      slotIdx: null,
      projectedPos: null
    }),
    placeCylinderAtSlot: (_idx: number, _h: number, _sourceSlotIdx: number | null) => {},
    returnSlotCylinder: (_sourceSlotIdx: number) => {}
  });

  useEffect(() => {
    const nextHeights = HEIGHTS_BY_COUNT[parseCountFromFaseId(faseId)];
    setYesNoAnswer(null);
    setPlaced(nextHeights.map(() => null));
    setActiveHeight(null);
    setDragState(null);
    dragRef.current = null;
    setHoveredDropSlot(null);
    setDropPreviewPos(null);
    setSwapAnim(null);
    slotBoundsRef.current = [];
  }, [faseId, comCor, round]);

  useEffect(() => {
    if (!swapAnim) return;
    const timer = window.setTimeout(() => {
      setSwapAnim(null);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [swapAnim]);

  function getColorForHeight(h: number, referenceHeights: number[]): string {
    if (!comCor) return NEUTRAL_COLOR;
    const sorted = [...referenceHeights].sort((a, b) => a - b);
    const idx = sorted.findIndex((item) => Math.abs(item - h) < 0.01);
    return CYL_COLORS[(idx >= 0 ? idx : 0) % CYL_COLORS.length];
  }

  const isSolvedOrdering =
    !isYesNoStage &&
    placed.length === heights.length &&
    placed.every((v) => v !== null) &&
    placed.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);

  function evaluatePlaced(next: (number | null)[]) {
    if (next.every((v) => v !== null)) {
      const isCorrectOrder = next.every((v, idx) => Math.abs((v ?? 0) - heights[idx]) < 0.05);
      if (isCorrectOrder) {
        onHint('');
      } else {
        onHint('Quase lá! Arraste um cilindro para trocar de lugar ou toque para devolver.');
      }
    } else {
      onHint('');
    }
  }

  function placeCylinderAtSlot(
    slotIndex: number,
    chosenHeight: number,
    sourceSlotIdx: number | null = null
  ) {
    if (isSolvedOrdering) return;
    if (sourceSlotIdx !== null && sourceSlotIdx === slotIndex) {
      setActiveHeight(null);
      return;
    }

    const next = [...placed];
    const displacedHeight = next[slotIndex];

    let didSwap = false;
    if (sourceSlotIdx !== null) {
      next[sourceSlotIdx] = null;
      if (displacedHeight !== null && Math.abs(displacedHeight - chosenHeight) >= 0.01) {
        next[sourceSlotIdx] = displacedHeight;
        swapIdRef.current += 1;
        didSwap = true;
        setSwapAnim({
          id: swapIdRef.current,
          fromSlotIdx: slotIndex,
          toSlotIdx: sourceSlotIdx
        });
      }
    } else {
      const existingIdx = next.findIndex((v) => v !== null && Math.abs(v - chosenHeight) < 0.01);
      if (existingIdx >= 0) {
        next[existingIdx] = null;
      }
    }

    next[slotIndex] = chosenHeight;
    setPlaced(next);
    setActiveHeight(null);
    playUiSound(didSwap ? 'swap' : 'slotPlace');
    evaluatePlaced(next);
  }

  function returnSlotCylinder(sourceSlotIdx: number) {
    if (isSolvedOrdering || placed[sourceSlotIdx] === null) return;
    const next = [...placed];
    next[sourceSlotIdx] = null;
    setPlaced(next);
    setActiveHeight(null);
    playUiSound('clickSoft');
    onHint('');
  }

  function findFingerSlotAtPoint(clientX: number, clientY: number): number | null {
    const rects = slotBoundsRef.current;
    let bestIdx: number | null = null;
    let bestDist = Infinity;
    for (const rect of rects) {
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        const cx = (rect.left + rect.right) / 2;
        const dist = Math.abs(clientX - cx);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = rect.index;
        }
      }
    }
    return bestIdx;
  }

  function resolveDropTarget(
    clientX: number,
    clientY: number
  ): { slotIdx: number | null; projectedPos: [number, number, number] | null } {
    if (typeof window === 'undefined') {
      return { slotIdx: null, projectedPos: null };
    }
    const overStage = clientY < window.innerHeight - 135;
    const projectedPos = overStage
      ? (projectorRef.current?.(clientX, clientY) ?? null)
      : null;

    const fingerSlotIdx = overStage ? findFingerSlotAtPoint(clientX, clientY) : null;
    const shadowSlotIdx = projectedPos
      ? findCylinderSlotFromLocalPoint(projectedPos[0], projectedPos[2], cylinderCount)
      : null;

    return {
      slotIdx: fingerSlotIdx ?? shadowSlotIdx,
      projectedPos
    };
  }

  handlersRef.current = {
    resolveDropTarget,
    placeCylinderAtSlot,
    returnSlotCylinder
  };

  const isTrackingPointer = dragState !== null;

  useEffect(() => {
    if (!isTrackingPointer) return;

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;
      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const movedEnough = current.active || Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX;
      if (movedEnough) {
        e.preventDefault();
        const { slotIdx, projectedPos } = handlersRef.current.resolveDropTarget(
          e.clientX,
          e.clientY
        );
        setHoveredDropSlot(slotIdx);
        setDropPreviewPos(projectedPos);
      }
      const next: DragState = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        active: movedEnough
      };
      dragRef.current = next;
      setDragState(next);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current || e.pointerId !== current.pointerId) return;
      dragRef.current = null;
      setDragState(null);
      setHoveredDropSlot(null);
      setDropPreviewPos(null);

      if (current.active) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
        const { slotIdx } = handlersRef.current.resolveDropTarget(e.clientX, e.clientY);
        if (slotIdx !== null) {
          handlersRef.current.placeCylinderAtSlot(slotIdx, current.height, current.sourceSlotIdx);
        } else if (current.sourceSlotIdx !== null) {
          handlersRef.current.returnSlotCylinder(current.sourceSlotIdx);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isTrackingPointer]);

  function handleStartSlotDrag(
    slotIndex: number,
    pointer: { pointerId: number; clientX: number; clientY: number }
  ) {
    if (isSolvedOrdering || isYesNoStage) return;
    const placedHeight = placed[slotIndex];
    if (placedHeight === null) return;
    const initial: DragState = {
      height: placedHeight,
      color: getColorForHeight(placedHeight, heights),
      tier: getCylinderTier(placedHeight, heights),
      sourceSlotIdx: slotIndex,
      pointerId: pointer.pointerId,
      x: pointer.clientX,
      y: pointer.clientY,
      startX: pointer.clientX,
      startY: pointer.clientY,
      active: false
    };
    dragRef.current = initial;
    setDragState(initial);
  }

  function handleSlotClick(slotIndex: number) {
    if (suppressClickRef.current || isSolvedOrdering || isYesNoStage) return;

    if (placed[slotIndex] !== null && activeHeight === null) {
      const next = [...placed];
      next[slotIndex] = null;
      setPlaced(next);
      onHint('Cilindro devolvido. Escolha onde quer colocá-lo.');
      return;
    }

    if (activeHeight === null) {
      onHint('Arraste uma carta até a base ou toque em uma carta e depois no encaixe.');
      return;
    }

    placeCylinderAtSlot(slotIndex, activeHeight);
  }

  const scenario = YES_NO_ROUNDS[round % YES_NO_ROUNDS.length];
  const expectedYesNo: 'sim' | 'nao' = scenario.isOrdered ? 'sim' : 'nao';
  const isSolvedYesNo = isYesNoStage && yesNoAnswer === expectedYesNo;

  const slots3D: CylinderSlot[] = isYesNoStage
    ? scenario.heights.map((h, idx) => ({
        index: idx,
        expectedHeight: h,
        placedHeight: h,
        placedColor: getColorForHeight(h, scenario.heights)
      }))
    : heights.map((expected, idx) => {
        const placedH = placed[idx] ?? null;
        return {
          index: idx,
          expectedHeight: expected,
          placedHeight: placedH,
          placedColor: placedH !== null ? getColorForHeight(placedH, heights) : undefined
        };
      });

  function getYesNoCardStateClass(choice: 'sim' | 'nao'): string {
    if (yesNoAnswer === choice) {
      if (choice === expectedYesNo) {
        return '-translate-y-2.5 ring-[3px] ring-cream shadow-xl cursor-default';
      }
      return 'opacity-45 shadow-sm cursor-pointer';
    }
    return 'hover:-translate-y-1 shadow-md cursor-pointer';
  }

  function getYesNoInnerBgClass(choice: 'sim' | 'nao'): string {
    if (yesNoAnswer === choice && choice === expectedYesNo) {
      return 'bg-mint-active text-ink';
    }
    return 'bg-cream text-ink';
  }

  const yesNoDeck = (
    <div
      className={
        isWebAr
          ? 'relative w-full pointer-events-auto overflow-visible'
          : 'fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible'
      }
    >
      <CelebrationBunnyPeek visible={isSolvedYesNo} onContinue={onRoundComplete} />
      <nav
        aria-label="Responder se os cilindros estão ordenados"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full min-h-[7.25rem] sm:min-h-[8.5rem] rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1 sm:px-6 sm:pb-4 shadow-xl overflow-visible"
        style={{ backgroundColor: 'var(--deck-navy)' }}
      >
        <div className="w-full max-w-2xl mx-auto grid grid-cols-2 gap-3 sm:gap-4 overflow-visible">
          <button
            type="button"
            disabled={isSolvedYesNo}
            aria-pressed={yesNoAnswer === 'sim'}
            onClick={() => {
              playUiSound('click');
              setYesNoAnswer('sim');
              if (expectedYesNo === 'sim') {
                onHint('');
              } else {
                onHint('Olhe da esquerda para a direita: o menor cilindro está primeiro?');
              }
            }}
            style={{ backgroundColor: 'var(--deck-card-sky)' }}
            className={`w-full h-[7.25rem] sm:h-[8.5rem] md:h-[9.25rem] -mt-4 sm:-mt-5 rounded-2xl p-2 sm:p-2.5 border-0 select-none transition-all duration-150 ${getYesNoCardStateClass('sim')}`}
          >
            <span
              className={`w-full h-full rounded-xl flex flex-col items-center justify-center gap-1.5 shadow-[0_3px_8px_rgba(35,42,52,0.12)] ${getYesNoInnerBgClass('sim')}`}
            >
              <CheckIcon className="w-9 h-9 sm:w-11 sm:h-11 shrink-0" strokeWidth={3.8} />
              <span className="font-extrabold text-xl sm:text-2xl leading-none">Sim</span>
            </span>
          </button>

          <button
            type="button"
            disabled={isSolvedYesNo}
            aria-pressed={yesNoAnswer === 'nao'}
            onClick={() => {
              playUiSound('click');
              setYesNoAnswer('nao');
              if (expectedYesNo === 'nao') {
                onHint('');
              } else {
                onHint('Olhe da esquerda para a direita: o cilindro menor já vem antes do maior!');
              }
            }}
            style={{ backgroundColor: 'var(--deck-card-sky)' }}
            className={`w-full h-[7.25rem] sm:h-[8.5rem] md:h-[9.25rem] -mt-4 sm:-mt-5 rounded-2xl p-2 sm:p-2.5 border-0 select-none transition-all duration-150 ${getYesNoCardStateClass('nao')}`}
          >
            <span
              className={`w-full h-full rounded-xl flex flex-col items-center justify-center gap-1.5 shadow-[0_3px_8px_rgba(35,42,52,0.12)] ${getYesNoInnerBgClass('nao')}`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-9 h-9 sm:w-11 sm:h-11 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={3.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
              <span className="font-extrabold text-xl sm:text-2xl leading-none">Não</span>
            </span>
          </button>
        </div>
      </nav>
    </div>
  );

  const cardDeck = (
    <div
      className={
        isWebAr
          ? 'relative w-full pointer-events-auto overflow-visible'
          : 'fixed bottom-0 left-0 right-0 z-20 w-full pointer-events-auto overflow-visible'
      }
    >
      <CelebrationBunnyPeek visible={isSolvedOrdering} onContinue={onRoundComplete} />
      <nav
        aria-label="Cartas de cilindros disponíveis"
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full min-h-[6.25rem] sm:min-h-[7.75rem] rounded-t-[1.35rem] rounded-b-none px-3 pb-3 pt-1 sm:px-6 sm:pb-3.5 shadow-xl overflow-visible"
        style={{ backgroundColor: 'var(--deck-navy)' }}
      >
        <div className="w-full max-w-4xl mx-auto flex flex-nowrap items-end justify-center gap-2 sm:gap-3.5 overflow-visible">
          {deckHeights
            .filter((h) => !placed.some((v) => v !== null && Math.abs(v - h) < 0.01))
            .map((h, i) => {
              const isDraggingThis = dragState?.active && Math.abs(dragState.height - h) < 0.01;
              const isActive = activeHeight !== null && Math.abs(activeHeight - h) < 0.01;
              const color = getColorForHeight(h, heights);
              const tier = getCylinderTier(h, heights);

              return (
                <button
                  key={h}
                  type="button"
                  disabled={isSolvedOrdering}
                  aria-pressed={isActive}
                  aria-label={`Cilindro carta ${i + 1}`}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    if (isSolvedOrdering || e.button !== 0) return;
                    const initial: DragState = {
                      height: h,
                      color,
                      tier,
                      sourceSlotIdx: null,
                      pointerId: e.pointerId,
                      x: e.clientX,
                      y: e.clientY,
                      startX: e.clientX,
                      startY: e.clientY,
                      active: false
                    };
                    dragRef.current = initial;
                    setDragState(initial);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (suppressClickRef.current || isSolvedOrdering) return;
                    playUiSound('click');
                    setActiveHeight((prev) =>
                      prev !== null && Math.abs(prev - h) < 0.01 ? null : h
                    );
                    onHint('');
                  }}
                  style={{ touchAction: 'none' }}
                  className={`relative flex-1 min-w-0 max-w-[5.5rem] h-[6.5rem] sm:max-w-[6.75rem] sm:h-[7.75rem] -mt-3 sm:-mt-4 rounded-2xl p-1.5 bg-cream border-2 border-soft-border flex items-end justify-center overflow-visible cursor-grab active:cursor-grabbing select-none transition-transform duration-150 ${
                    isDraggingThis
                      ? 'opacity-35 scale-95'
                      : isActive
                        ? '-translate-y-2.5 ring-[3px] ring-mint-active border-mint-active-b shadow-lg'
                        : 'hover:-translate-y-1 shadow-md'
                  }`}
                >
                  <div className="relative w-full h-full rounded-xl bg-cream border border-soft-border/75 overflow-visible">
                    <CylinderCardVisual tier={tier} neutral={!comCor} />
                  </div>
                </button>
              );
            })}
        </div>
      </nav>
    </div>
  );

  const dragPreview =
    !isYesNoStage && dragState?.active && dragState.sourceSlotIdx === null ? (
    <div
      aria-hidden="true"
      className="fixed pointer-events-none z-50 w-[5.5rem] h-[6.5rem] sm:w-[6.75rem] sm:h-[7.75rem] rounded-2xl p-1.5 bg-cream border-[3px] border-mint-active-b shadow-2xl flex items-end justify-center overflow-visible"
      style={{
        left: `${dragState.x}px`,
        top: `${dragState.y}px`,
        transform: 'translate(-50%, -60%) scale(1.06)'
      }}
    >
      <div className="relative w-full h-full rounded-xl bg-cream border border-soft-border/75 overflow-visible">
        <CylinderCardVisual tier={dragState.tier} neutral={!comCor} />
      </div>
    </div>
  ) : null;

  const active3dDragPos: [number, number, number] | null =
    !isYesNoStage && dragState?.active && dragState.sourceSlotIdx !== null
      ? (() => {
          const baseX =
            dropPreviewPos !== null
              ? dropPreviewPos[0]
              : getCylinderSlotLocalX(dragState.sourceSlotIdx, cylinderCount);
          const baseZ = dropPreviewPos !== null ? dropPreviewPos[2] : 0;
          const liftY =
            CYLINDER_BASE_TOP_Y +
            0.55 +
            computeLiftNorm(dragState.y) * 0.45 +
            dragState.height / 2;
          return [baseX, liftY, baseZ];
        })()
      : null;

  const shadowSurfaceY =
    dropPreviewPos &&
    isLocalPointOverCylinderBase(dropPreviewPos[0], dropPreviewPos[2], cylinderCount)
      ? CYLINDER_BASE_TOP_Y + 0.032
      : 0.015;

  const arInstructionText = isYesNoStage
    ? 'Os cilindros estão do menor para o maior?'
    : 'Organize os cilindros do menor para o maior';

  const activeDeck = isYesNoStage ? yesNoDeck : cardDeck;

  return (
    <>
      <SensoryStage3D
        modoVisual={modoVisual}
        canPlaceInAr={true}
        onExitAr={onExitAr}
        onPlacedChange={setArPlaced}
        arTopOverlay={
          <div className="flex justify-center">
            <div className="card-tactile bg-cream px-5 py-2.5 text-center shadow-md pointer-events-auto">
              <p className="text-base sm:text-xl font-extrabold text-ink m-0">
                {arInstructionText}
              </p>
            </div>
          </div>
        }
        arOverlay={
          <div className="w-full space-y-3">
            {activeDeck}
            {dragPreview}
          </div>
        }
        cameraPosition={[0, 5.2, 6.5]}
        cameraTarget={[0, 0.7, 0]}
        lockCamera
      >
        <CylinderCameraRig slotCount={isYesNoStage ? 2 : cylinderCount} />
        <group ref={sceneGroupRef}>
          {!isYesNoStage && (
            <>
              <CylinderDropProjector
                sceneGroupRef={sceneGroupRef}
                projectorRef={projectorRef}
                isWebAr={isWebAr}
                cylinderCount={cylinderCount}
              />
              <DropShadowSpot3D
                position={dragState?.active ? dropPreviewPos : null}
                radius={0.5}
                liftHeight={dragState?.active ? computeLiftNorm(dragState.y) : 0}
                surfaceY={shadowSurfaceY}
              />
              {active3dDragPos && dragState && (
                <SmoothPositionedGroup targetPosition={active3dDragPos}>
                  <CylinderPieceMesh
                    height={dragState.height}
                    color={dragState.color}
                    position={[0, 0, 0]}
                    animateFit={false}
                  />
                </SmoothPositionedGroup>
              )}
            </>
          )}
          <ProceduralCylinders3D
            slots={slots3D}
            onSelectSlot={handleSlotClick}
            onStartSlotDrag={handleStartSlotDrag}
            interactive={!isYesNoStage}
            hasActiveSelection={
              !isYesNoStage && (activeHeight !== null || Boolean(dragState?.active))
            }
            highlightedSlotIdx={
              isYesNoStage ||
              (dragState?.active && hoveredDropSlot === dragState.sourceSlotIdx)
                ? null
                : hoveredDropSlot
            }
            draggingSlotIdx={dragState?.active ? dragState.sourceSlotIdx : null}
            swapAnim={swapAnim}
            slotBoundsRef={slotBoundsRef}
            palette={comCor ? CYL_COLORS : [NEUTRAL_COLOR]}
          />
        </group>
      </SensoryStage3D>

      {arPlaced && !isWebAr && activeDeck}
      {!isWebAr && dragPreview}
    </>
  );
}
