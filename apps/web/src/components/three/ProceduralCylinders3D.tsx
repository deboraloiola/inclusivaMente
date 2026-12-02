import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface SlotScreenRect {
  index: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface CylinderSlot {
  index: number;
  placedHeight: number | null;
  placedColor?: string;
  expectedHeight: number;
  label?: string;
}

export interface CylinderSwapAnim {
  id: number;
  fromSlotIdx: number;
  toSlotIdx: number;
}

interface ProceduralCylinders3DProps {
  slots: CylinderSlot[];
  onSelectSlot: (index: number) => void;
  onStartSlotDrag?: (
    slotIndex: number,
    pointer: { pointerId: number; clientX: number; clientY: number }
  ) => void;
  hasActiveSelection?: boolean;
  highlightedSlotIdx?: number | null;
  draggingSlotIdx?: number | null;
  swapAnim?: CylinderSwapAnim | null;
  slotBoundsRef?: React.RefObject<SlotScreenRect[]>;
  interactive?: boolean;
  palette?: string[];
}

const DEFAULT_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];
export const CYLINDER_SLOT_SPACING = 1.4;
export const CYLINDER_BASE_TOP_Y = 0.28;
const FIT_ANIMATION_DURATION = 0.34;
const FIT_DROP_OFFSET = 1.15;
const FIT_SETTLE_SPLIT = 0.78;

export function getCylinderSlotLocalX(index: number, count: number): number {
  const startX = -((count - 1) * CYLINDER_SLOT_SPACING) / 2;
  return startX + index * CYLINDER_SLOT_SPACING;
}

export function findCylinderSlotFromLocalPoint(
  localX: number,
  localZ: number,
  count: number
): number | null {
  if (count <= 0) return null;
  if (Math.abs(localZ) > 1.08) return null;
  let bestIdx: number | null = null;
  let bestDist = Infinity;
  for (let i = 0; i < count; i += 1) {
    const sx = getCylinderSlotLocalX(i, count);
    const dist = Math.hypot(localX - sx, localZ);
    if (dist <= 0.72 && dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function isLocalPointOverCylinderBase(
  localX: number,
  localZ: number,
  count: number
): boolean {
  const halfWidth = (count * CYLINDER_SLOT_SPACING + 1.0) / 2;
  return Math.abs(localX) <= halfWidth && Math.abs(localZ) <= 1.0;
}

function shouldSkipFitAnimation(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return reducedMotion || document.body.classList.contains('low-sensory');
}

export function CylinderPieceMesh({
  height,
  color = '#80CFF3',
  position = [0, 0, 0],
  animateFit = false,
  swapFromOffsetX = 0,
  swapKey = 0,
  ghosted = false
}: {
  height: number;
  color?: string;
  position?: [number, number, number];
  animateFit?: boolean;
  swapFromOffsetX?: number;
  swapKey?: number;
  ghosted?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const isSwap = swapFromOffsetX !== 0 && !shouldSkipFitAnimation();
  const progressRef = useRef((isSwap || (animateFit && !shouldSkipFitAnimation())) ? 0 : 1);
  const modeRef = useRef<'swap' | 'fit'>(isSwap ? 'swap' : 'fit');
  const targetY = position[1];

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (swapFromOffsetX !== 0 && !shouldSkipFitAnimation()) {
      modeRef.current = 'swap';
      progressRef.current = 0;
      mesh.position.set(position[0] + swapFromOffsetX, targetY, position[2]);
      mesh.scale.set(1, 1, 1);
      mesh.rotation.set(0, 0, 0);
      return;
    }
    modeRef.current = 'fit';
    if (!animateFit || shouldSkipFitAnimation()) {
      progressRef.current = 1;
      mesh.position.set(position[0], targetY, position[2]);
      mesh.scale.set(1, 1, 1);
      mesh.rotation.set(0, 0, 0);
      return;
    }
    progressRef.current = 0;
    mesh.position.set(position[0], targetY + FIT_DROP_OFFSET, position[2]);
    mesh.scale.set(0.96, 1.04, 0.96);
    mesh.rotation.set(0, 0, 0);
  }, [animateFit, height, position[0], targetY, position[2], swapFromOffsetX, swapKey]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || progressRef.current >= 1) return;

    const nextProgress = Math.min(1, progressRef.current + Math.min(delta, 0.05) / FIT_ANIMATION_DURATION);
    progressRef.current = nextProgress;

    if (nextProgress >= 1) {
      mesh.position.set(position[0], targetY, position[2]);
      mesh.scale.set(1, 1, 1);
      mesh.rotation.set(0, 0, 0);
      return;
    }

    if (modeRef.current === 'swap') {
      const eased = 1 - Math.pow(1 - nextProgress, 3);
      const arc = Math.sin(nextProgress * Math.PI);
      mesh.position.set(
        position[0] + swapFromOffsetX * (1 - eased),
        targetY + arc * 0.52,
        position[2] + arc * 0.42
      );
      mesh.rotation.set(0, nextProgress * Math.PI, 0);
      mesh.scale.set(1, 1, 1);
      return;
    }

    if (nextProgress < FIT_SETTLE_SPLIT) {
      const t = nextProgress / FIT_SETTLE_SPLIT;
      const eased = 1 - Math.pow(1 - t, 3);
      const yOffset = FIT_DROP_OFFSET * (1 - eased) - 0.045 * Math.pow(t, 2);
      const stretch = 1 + 0.04 * (1 - eased);
      const width = 1 - 0.04 * (1 - eased);
      mesh.position.set(position[0], targetY + yOffset, position[2]);
      mesh.scale.set(width, stretch, width);
    } else {
      const t = (nextProgress - FIT_SETTLE_SPLIT) / (1 - FIT_SETTLE_SPLIT);
      const eased = 1 - Math.pow(1 - t, 2);
      const yOffset = -0.045 * (1 - eased);
      const squash = 1 - 0.035 * Math.sin(t * Math.PI);
      const widen = 1 + 0.03 * Math.sin(t * Math.PI);
      mesh.position.set(position[0], targetY + yOffset, position[2]);
      mesh.scale.set(widen, squash, widen);
    }
  });

  const initialX = isSwap ? position[0] + swapFromOffsetX : position[0];
  const initialY = !isSwap && animateFit && !shouldSkipFitAnimation() ? targetY + FIT_DROP_OFFSET : targetY;

  return (
    <mesh ref={meshRef} position={[initialX, initialY, position[2]]} castShadow={!ghosted} receiveShadow>
      <cylinderGeometry args={[0.36, 0.36, height, 28]} />
      <meshStandardMaterial
        color={color}
        roughness={0.45}
        transparent={ghosted}
        opacity={ghosted ? 0.28 : 1}
      />
    </mesh>
  );
}

export function ProceduralCylinders3D({
  slots,
  onSelectSlot,
  onStartSlotDrag,
  hasActiveSelection = false,
  highlightedSlotIdx = null,
  draggingSlotIdx = null,
  swapAnim = null,
  slotBoundsRef,
  interactive = true,
  palette = DEFAULT_COLORS
}: ProceduralCylinders3DProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const projVec = useRef(new THREE.Vector3());
  const spacing = CYLINDER_SLOT_SPACING;
  const startX = -((slots.length - 1) * spacing) / 2;

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame(() => {
    if (!slotBoundsRef || !interactive || !groupRef.current) return;
    const canvasRect = gl.domElement.getBoundingClientRect();
    const width = canvasRect.width > 0 ? canvasRect.width : window.innerWidth;
    const height = canvasRect.height > 0 ? canvasRect.height : window.innerHeight;
    const left = canvasRect.width > 0 ? canvasRect.left : 0;
    const top = canvasRect.height > 0 ? canvasRect.top : 0;
    if (width === 0 || height === 0) return;

    const activeCamera = gl.xr.isPresenting ? gl.xr.getCamera() : camera;
    const group = groupRef.current;
    group.updateWorldMatrix(true, false);

    const rects: SlotScreenRect[] = slots.map((slot, idx) => {
      const x = startX + idx * spacing;
      projVec.current.set(x, 0.29, 0);
      group.localToWorld(projVec.current);
      projVec.current.project(activeCamera);
      const cx = left + ((projVec.current.x + 1) / 2) * width;
      const bottomY = top + ((-projVec.current.y + 1) / 2) * height;

      projVec.current.set(x, 2.35, 0);
      group.localToWorld(projVec.current);
      projVec.current.project(activeCamera);
      const topY = top + ((-projVec.current.y + 1) / 2) * height;

      projVec.current.set(x + spacing * 0.45, 0.29, 0);
      group.localToWorld(projVec.current);
      projVec.current.project(activeCamera);
      const edgeX = left + ((projVec.current.x + 1) / 2) * width;
      const halfW = Math.max(44, Math.abs(edgeX - cx));

      return {
        index: slot.index,
        left: cx - halfW,
        right: cx + halfW,
        top: Math.min(topY, bottomY) - 24,
        bottom: Math.max(topY, bottomY) + 44
      };
    });
    slotBoundsRef.current = rects;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[slots.length * spacing + 1.0, 0.28, 2.0]} />
        <meshStandardMaterial color="#D5BC94" roughness={0.8} />
      </mesh>

      {slots.map((slot, idx) => {
        const x = startX + idx * spacing;
        const height = slot.placedHeight;
        const isHovered = interactive && (hoveredIdx === idx || highlightedSlotIdx === idx);
        const ringColor = isHovered && hasActiveSelection
          ? '#4EC58E'
          : height
          ? '#218358'
          : hasActiveSelection
          ? '#F6AD49'
          : '#3A7CC2';

        return (
          <group
            key={slot.index}
            position={[x, 0.29, 0]}
            onPointerOver={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              setHoveredIdx(idx);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              if (!interactive) return;
              setHoveredIdx(null);
              document.body.style.cursor = 'auto';
            }}
            onPointerDown={(e) => {
              if (!interactive || height === null || e.button !== 0) return;
              e.stopPropagation();
              onStartSlotDrag?.(slot.index, {
                pointerId: e.pointerId,
                clientX: e.clientX,
                clientY: e.clientY
              });
            }}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onSelectSlot(slot.index);
            }}
          >
            {interactive && (
              <mesh position={[0, 1.0, 0]}>
                <cylinderGeometry args={[0.58, 0.58, 2.1, 16]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            )}

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
              <ringGeometry args={[0.34, 0.5, 32]} />
              <meshStandardMaterial color={ringColor} />
            </mesh>

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <circleGeometry args={[0.34, 28]} />
              <meshStandardMaterial color={isHovered ? '#EAE4DA' : '#C2A880'} />
            </mesh>

            {height !== null && (
              <CylinderPieceMesh
                key={`${slot.index}-${height}-${slot.placedColor ?? ''}`}
                height={height}
                color={slot.placedColor ?? palette[idx % palette.length]}
                position={[0, height / 2, 0]}
                animateFit={interactive}
                swapFromOffsetX={
                  swapAnim && swapAnim.toSlotIdx === slot.index
                    ? (swapAnim.fromSlotIdx - swapAnim.toSlotIdx) * spacing
                    : 0
                }
                swapKey={swapAnim && swapAnim.toSlotIdx === slot.index ? swapAnim.id : 0}
                ghosted={draggingSlotIdx === slot.index}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
