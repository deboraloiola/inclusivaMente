import type React from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

let cachedShadowTexture: THREE.CanvasTexture | null = null;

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

export function DropShadowSpot3D({
  position,
  radius = 0.55
}: {
  position: [number, number, number] | null;
  radius?: number;
}) {
  const texture = useMemo(() => getDropShadowTexture(), []);
  if (!position || !texture) return null;

  return (
    <mesh
      position={[position[0], 0.015, position[2]]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={2}
    >
      <circleGeometry args={[radius, 32]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.95}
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
