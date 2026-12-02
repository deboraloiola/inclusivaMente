import type React from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

let cachedShadowTexture: THREE.CanvasTexture | null = null;
let cachedZoneIdleTexture: THREE.CanvasTexture | null = null;
let cachedZoneActiveTexture: THREE.CanvasTexture | null = null;

function createDropZoneTexture(active: boolean): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (active && cachedZoneActiveTexture) return cachedZoneActiveTexture;
  if (!active && cachedZoneIdleTexture) return cachedZoneIdleTexture;

  const width = 512;
  const height = 288;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const pad = 16;
  const r = 34;
  const w = width - pad * 2;
  const h = height - pad * 2;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + w - r, pad);
  ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
  ctx.lineTo(pad + w, pad + h - r);
  ctx.quadraticCurveTo(pad + w, pad + h, pad + w - r, pad + h);
  ctx.lineTo(pad + r, pad + h);
  ctx.quadraticCurveTo(pad, pad + h, pad, pad + h - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  ctx.fillStyle = active ? 'rgba(128, 207, 243, 0.24)' : 'rgba(255, 253, 249, 0.14)';
  ctx.fill();

  ctx.strokeStyle = active ? 'rgba(56, 152, 204, 0.92)' : 'rgba(255, 253, 249, 0.55)';
  ctx.lineWidth = active ? 8 : 5;
  ctx.setLineDash([20, 14]);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  if (active) {
    cachedZoneActiveTexture = tex;
  } else {
    cachedZoneIdleTexture = tex;
  }
  return tex;
}

export function GroundDropZone3D({
  position = [0, 0.01, 1.5],
  width = 5.4,
  depth = 2.6,
  active = false
}: {
  position?: [number, number, number];
  width?: number;
  depth?: number;
  active?: boolean;
}) {
  const texture = useMemo(() => createDropZoneTexture(active), [active]);
  if (!texture) return null;

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  );
}

function getDropShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedShadowTexture) return cachedShadowTexture;

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 4, half, half, half);
  grad.addColorStop(0, 'rgba(30, 34, 42, 0.52)');
  grad.addColorStop(0.45, 'rgba(30, 34, 42, 0.24)');
  grad.addColorStop(0.8, 'rgba(30, 34, 42, 0.06)');
  grad.addColorStop(1, 'rgba(30, 34, 42, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedShadowTexture = tex;
  return tex;
}

export function computeLiftNorm(clientY: number): number {
  if (typeof window === 'undefined' || window.innerHeight <= 0) return 0;
  const dockTopY = window.innerHeight - 150;
  const highY = window.innerHeight * 0.14;
  const span = Math.max(120, dockTopY - highY);
  return Math.max(0, Math.min(1, (dockTopY - clientY) / span));
}

export function DropShadowSpot3D({
  position,
  radius = 0.55,
  liftHeight = 0,
  surfaceY = 0.015
}: {
  position: [number, number, number] | null;
  radius?: number;
  liftHeight?: number;
  surfaceY?: number;
}) {
  const texture = useMemo(() => getDropShadowTexture(), []);
  if (!position || !texture) return null;

  const clampedLift = Math.max(0, Math.min(1, liftHeight));
  const scaledRadius = radius * (1 - clampedLift * 0.48);
  const opacity = 0.95 - clampedLift * 0.32;

  return (
    <mesh
      position={[position[0], surfaceY, position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={3}
    >
      <circleGeometry args={[scaledRadius, 32]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

export function SmoothPositionedGroup({
  targetPosition,
  children
}: {
  targetPosition: [number, number, number];
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current && groupRef.current) {
      groupRef.current.position.set(targetPosition[0], targetPosition[1], targetPosition[2]);
      initializedRef.current = true;
    }
  }, [targetPosition]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const t = 1 - Math.exp(-12 * Math.min(delta, 0.05));
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetPosition[0], t);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetPosition[1], t);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetPosition[2], t);
  });

  return <group ref={groupRef}>{children}</group>;
}

export interface SpatialBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export function resolveOverlapPositions<
  T extends { position: [number, number, number] }
>(
  items: T[],
  getRadius: (item: T) => number,
  bounds: SpatialBounds = { minX: -5.2, maxX: 5.2, minZ: -4.2, maxZ: 4.0 }
): T[] {
  if (items.length <= 1) return items;

  const coords = items.map((item) => ({
    x: item.position[0],
    y: item.position[1],
    z: item.position[2],
    r: getRadius(item)
  }));

  for (let iter = 0; iter < 12; iter += 1) {
    let moved = false;
    for (let i = 0; i < coords.length; i += 1) {
      for (let j = i + 1; j < coords.length; j += 1) {
        const a = coords[i];
        const b = coords[j];
        let dx = b.x - a.x;
        let dz = b.z - a.z;
        let dist = Math.hypot(dx, dz);
        const minDist = a.r + b.r + 0.14;

        if (dist < minDist) {
          moved = true;
          if (dist < 0.001) {
            const angle = (i * 1.9 + j * 0.85) % (Math.PI * 2);
            dx = Math.cos(angle);
            dz = Math.sin(angle);
            dist = 1;
          }
          const overlap = (minDist - dist) * 0.52;
          const nx = dx / dist;
          const nz = dz / dist;

          a.x = Math.max(bounds.minX, Math.min(bounds.maxX, a.x - nx * overlap));
          a.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, a.z - nz * overlap));
          b.x = Math.max(bounds.minX, Math.min(bounds.maxX, b.x + nx * overlap));
          b.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, b.z + nz * overlap));
        }
      }
    }
    if (!moved) break;
  }

  return items.map((item, idx) => ({
    ...item,
    position: [coords[idx].x, coords[idx].y, coords[idx].z] as [number, number, number]
  }));
}
