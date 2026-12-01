import { useMemo } from 'react';
import * as THREE from 'three';

type RodKey = 'centena' | 'dezena' | 'unidade';

interface ProceduralAbacus3DProps {
  centenas: number;
  dezenas: number;
  unidades: number;
  onIncrementRod: (rod: RodKey) => void;
  onDecrementRod: (rod: RodKey) => void;
}

const plaqueCache = new Map<string, THREE.CanvasTexture>();

function getPlaqueTexture(letter: string, bg: string): THREE.CanvasTexture {
  const key = `${letter}-${bg}`;
  const cached = plaqueCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = '#5B432B';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = '#23272E';
    ctx.font = '900 78px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 64, 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  plaqueCache.set(key, texture);
  return texture;
}

export function ProceduralAbacus3D({
  centenas,
  dezenas,
  unidades,
  onIncrementRod,
  onDecrementRod
}: ProceduralAbacus3DProps) {
  const rods: {
    key: RodKey;
    label: string;
    x: number;
    count: number;
    color: string;
  }[] = [
    { key: 'centena', label: 'C', x: -1.65, count: centenas, color: '#80CFF3' },
    { key: 'dezena', label: 'D', x: 0, count: dezenas, color: '#F6AD49' },
    { key: 'unidade', label: 'U', x: 1.65, count: unidades, color: '#4EC58E' }
  ];

  const plaqueTextures = useMemo(
    () => ({
      centena: getPlaqueTexture('C', '#D8F1FC'),
      dezena: getPlaqueTexture('D', '#FDE7C2'),
      unidade: getPlaqueTexture('U', '#D4F3E2')
    }),
    []
  );

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 0.4, 1.55]} />
        <meshStandardMaterial color="#C9A87C" roughness={0.75} />
      </mesh>

      <mesh position={[-2.55, 1.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.95, 0.36]} />
        <meshStandardMaterial color="#B59163" roughness={0.72} />
      </mesh>
      <mesh position={[2.55, 1.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.95, 0.36]} />
        <meshStandardMaterial color="#B59163" roughness={0.72} />
      </mesh>
      <mesh position={[0, 3.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.24, 0.38]} />
        <meshStandardMaterial color="#B59163" roughness={0.72} />
      </mesh>

      {rods.map((rod) => (
        <group key={rod.key} position={[rod.x, 0.4, 0]}>
          <mesh position={[0, -0.2, 0.79]}>
            <planeGeometry args={[0.56, 0.34]} />
            <meshBasicMaterial map={plaqueTextures[rod.key]} />
          </mesh>

          <mesh
            position={[0, 1.32, 0]}
            castShadow
            onClick={(e) => {
              e.stopPropagation();
              onIncrementRod(rod.key);
            }}
          >
            <cylinderGeometry args={[0.08, 0.08, 2.64, 16]} />
            <meshStandardMaterial color="#6D5438" roughness={0.55} />
          </mesh>

          <mesh
            position={[0, 1.32, 0]}
            visible={false}
            onClick={(e) => {
              e.stopPropagation();
              onIncrementRod(rod.key);
            }}
          >
            <cylinderGeometry args={[0.42, 0.42, 2.64, 12]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>

          {Array.from({ length: rod.count }).map((_, idx) => (
            <mesh
              key={idx}
              position={[0, 0.16 + idx * 0.24, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onDecrementRod(rod.key);
              }}
            >
              <torusGeometry args={[0.28, 0.11, 16, 32]} />
              <meshStandardMaterial color={rod.color} roughness={0.38} metalness={0.06} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
