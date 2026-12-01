import { useMemo } from 'react';
import * as THREE from 'three';

interface GoldenBeadProps {
  position?: [number, number, number];
  scale?: number;
  onClick?: () => void;
}

interface GrooveTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const textureCache = new Map<string, GrooveTexturePair>();

function getGrooveTextures(cols: number, rows: number): GrooveTexturePair {
  const key = `${cols}x${rows}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const cellPx = 48;
  const width = Math.max(64, cols * cellPx);
  const height = Math.max(64, rows * cellPx);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#EBB644';
    cCtx.fillRect(0, 0, width, height);

    bCtx.fillStyle = '#FFFFFF';
    bCtx.fillRect(0, 0, width, height);

    const stepX = width / cols;
    const stepY = height / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = c * stepX;
        const y = r * stepY;

        cCtx.fillStyle = (r + c) % 2 === 0 ? '#EBB644' : '#E5AE3C';
        cCtx.fillRect(x + 2, y + 2, stepX - 4, stepY - 4);

        cCtx.strokeStyle = 'rgba(255, 240, 195, 0.35)';
        cCtx.lineWidth = 1.5;
        cCtx.strokeRect(x + 2.5, y + 2.5, stepX - 5, stepY - 5);
      }
    }

    cCtx.strokeStyle = '#8A5E14';
    cCtx.lineWidth = 3;
    bCtx.strokeStyle = '#1A1A1A';
    bCtx.lineWidth = 4;

    for (let c = 0; c <= cols; c += 1) {
      const x = Math.round(c * stepX);
      cCtx.beginPath();
      cCtx.moveTo(x, 0);
      cCtx.lineTo(x, height);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x, height);
      bCtx.stroke();
    }

    for (let r = 0; r <= rows; r += 1) {
      const y = Math.round(r * stepY);
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(width, y);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(width, y);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const pair = { map, bumpMap };
  textureCache.set(key, pair);
  return pair;
}

export function UnidadeMesh({ position = [0, 0.25, 0], scale = 1, onClick }: GoldenBeadProps) {
  const tex = useMemo(() => getGrooveTextures(1, 1), []);
  return (
    <mesh position={position} scale={scale} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[0.32, 0.32, 0.32]} />
      <meshStandardMaterial
        map={tex.map}
        bumpMap={tex.bumpMap}
        bumpScale={0.02}
        roughness={0.48}
        metalness={0.05}
      />
    </mesh>
  );
}

export function DezenaMesh({ position = [0, 1.25, 0], scale = 1, onClick }: GoldenBeadProps) {
  const sideTex = useMemo(() => getGrooveTextures(1, 10), []);
  const capTex = useMemo(() => getGrooveTextures(1, 1), []);
  return (
    <mesh position={position} scale={scale} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[0.24, 2.4, 0.24]} />
      <meshStandardMaterial
        attach="material-0"
        map={sideTex.map}
        bumpMap={sideTex.bumpMap}
        bumpScale={0.025}
        roughness={0.48}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-1"
        map={sideTex.map}
        bumpMap={sideTex.bumpMap}
        bumpScale={0.025}
        roughness={0.48}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-2"
        map={capTex.map}
        bumpMap={capTex.bumpMap}
        bumpScale={0.02}
        roughness={0.48}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-3"
        map={capTex.map}
        bumpMap={capTex.bumpMap}
        bumpScale={0.02}
        roughness={0.48}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-4"
        map={sideTex.map}
        bumpMap={sideTex.bumpMap}
        bumpScale={0.025}
        roughness={0.48}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-5"
        map={sideTex.map}
        bumpMap={sideTex.bumpMap}
        bumpScale={0.025}
        roughness={0.48}
        metalness={0.05}
      />
    </mesh>
  );
}

export function CentenaMesh({ position = [0, 0.14, 0], scale = 1, onClick }: GoldenBeadProps) {
  const faceTex = useMemo(() => getGrooveTextures(10, 10), []);
  const edgeTex = useMemo(() => getGrooveTextures(10, 1), []);
  return (
    <mesh position={position} scale={scale} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[2.2, 0.22, 2.2]} />
      <meshStandardMaterial
        attach="material-0"
        map={edgeTex.map}
        bumpMap={edgeTex.bumpMap}
        bumpScale={0.025}
        roughness={0.5}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-1"
        map={edgeTex.map}
        bumpMap={edgeTex.bumpMap}
        bumpScale={0.025}
        roughness={0.5}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-2"
        map={faceTex.map}
        bumpMap={faceTex.bumpMap}
        bumpScale={0.03}
        roughness={0.5}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-3"
        map={faceTex.map}
        bumpMap={faceTex.bumpMap}
        bumpScale={0.03}
        roughness={0.5}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-4"
        map={edgeTex.map}
        bumpMap={edgeTex.bumpMap}
        bumpScale={0.025}
        roughness={0.5}
        metalness={0.05}
      />
      <meshStandardMaterial
        attach="material-5"
        map={edgeTex.map}
        bumpMap={edgeTex.bumpMap}
        bumpScale={0.025}
        roughness={0.5}
        metalness={0.05}
      />
    </mesh>
  );
}

export function MilharMesh({ position = [0, 1.1, 0], scale = 1, onClick }: GoldenBeadProps) {
  const faceTex = useMemo(() => getGrooveTextures(10, 10), []);
  return (
    <mesh position={position} scale={scale} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[2.2, 2.2, 2.2]} />
      <meshStandardMaterial
        map={faceTex.map}
        bumpMap={faceTex.bumpMap}
        bumpScale={0.03}
        roughness={0.5}
        metalness={0.05}
      />
    </mesh>
  );
}
