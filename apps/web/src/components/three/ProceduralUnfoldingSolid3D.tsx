import React, { useMemo } from 'react';
import * as THREE from 'three';

export type SolidKind =
  | 'cubo'
  | 'piramide'
  | 'piramide-quadrada'
  | 'prisma-triangular'
  | 'cone';

interface ProceduralUnfoldingSolid3DProps {
  kind: SolidKind;
  unfoldProgress: number;
  highlightMode?: 'none' | 'faces' | 'edges' | 'vertices';
}

function createRectFaceTexture(label: string, bgColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(250, 247, 242, 0.45)';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  ctx.strokeStyle = '#2D3138';
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, size - 16, size - 16);

  ctx.fillStyle = '#2D3138';
  ctx.font = '800 72px Lexend, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, size / 2, size / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createTriangleFaceTexture(label: string, bgColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(250, 247, 242, 0.45)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(32, size - 26);
  ctx.lineTo(size - 32, size - 26);
  ctx.lineTo(size / 2, 42);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#2D3138';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(14, size - 10);
  ctx.lineTo(size - 14, size - 10);
  ctx.lineTo(size / 2, 16);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#2D3138';
  ctx.font = '800 56px Lexend, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, size / 2, size * 0.68);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createCircleFaceTexture(label: string, bgColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(250, 247, 242, 0.45)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#2D3138';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#2D3138';
  ctx.font = '800 68px Lexend, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, size / 2, size / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createNormalizedTriangleGeometry(base: number, height: number, centered = false): THREE.BufferGeometry {
  const zOffset = centered ? -height / 3 : 0;
  const positions = new Float32Array([
    -base / 2, 0, zOffset,
    base / 2, 0, zOffset,
    0, 0, height + zOffset
  ]);
  const uvs = new Float32Array([
    0, 0,
    1, 0,
    0.5, 1
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex([0, 2, 1]);
  geo.computeVertexNormals();
  return geo;
}

function createSmoothConeUnfoldGeometry(radius: number, height: number, t: number): THREE.BufferGeometry {
  const segments = 48;
  const slant = Math.sqrt(radius * radius + height * height);
  const flatSectorAngle = (2 * Math.PI * radius) / slant;
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  const currentAngle = 2 * Math.PI * (1 - eased) + flatSectorAngle * eased;
  const currentRadius = radius * (1 - eased) + slant * eased;
  const currentHeight = height * (1 - eased);
  const apexZ = radius - currentRadius;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  positions.push(0, currentHeight, apexZ);
  uvs.push(0.5, 0.95);

  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const theta = (frac - 0.5) * currentAngle;
    const x = Math.sin(theta) * currentRadius;
    const z = apexZ + Math.cos(theta) * currentRadius;
    positions.push(x, 0, z);
    uvs.push(frac, 0.05);
  }

  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function ProceduralUnfoldingSolid3D({
  kind,
  unfoldProgress,
  highlightMode = 'none'
}: ProceduralUnfoldingSolid3DProps) {
  const t = Math.max(0, Math.min(1, unfoldProgress));
  const isHighlightFaces = highlightMode === 'faces';

  const triSide = 1.85;
  const triH = (triSide * Math.sqrt(3)) / 2;
  const triBaseGeo = useMemo(() => createNormalizedTriangleGeometry(triSide, triH, true), [triSide, triH]);
  const triFlapGeo = useMemo(() => createNormalizedTriangleGeometry(triSide, triH, false), [triSide, triH]);

  const sqPyrBase = 1.6;
  const sqPyrSlantH = 1.55;
  const sqPyrFlapGeo = useMemo(() => createNormalizedTriangleGeometry(sqPyrBase, sqPyrSlantH, false), []);

  const prismBaseW = 1.45;
  const prismLength = 1.75;
  const prismCapH = (prismBaseW * Math.sqrt(3)) / 2;
  const prismCapGeo = useMemo(() => createNormalizedTriangleGeometry(prismBaseW, prismCapH, false), [prismBaseW, prismCapH]);

  const coneGeo = useMemo(() => createSmoothConeUnfoldGeometry(0.9, 1.8, t), [t]);

  const textures = useMemo(() => {
    const fc = (color: string) => (isHighlightFaces ? '#4EC58E' : color);
    return {
      base: createRectFaceTexture('Base', fc('#80CFF3')),
      tras: createRectFaceTexture('Trás', fc('#B0DDC1')),
      topo: createRectFaceTexture('Topo', fc('#F6AD49')),
      frente: createRectFaceTexture('Frente', fc('#F2B8C6')),
      esquerda: createRectFaceTexture('Esquerda', fc('#B49CE6')),
      direita: createRectFaceTexture('Direita', fc('#F5E07E')),
      triBase: createTriangleFaceTexture('Base', fc('#80CFF3')),
      triFrente: createTriangleFaceTexture('Frente', fc('#F2B8C6')),
      triEsquerda: createTriangleFaceTexture('Esquerda', fc('#B49CE6')),
      triDireita: createTriangleFaceTexture('Direita', fc('#F5E07E')),
      triTras: createTriangleFaceTexture('Trás', fc('#B0DDC1')),
      coneBase: createCircleFaceTexture('Base', fc('#F2B8C6')),
      coneLateral: createRectFaceTexture('Lateral', fc('#80CFF3'))
    };
  }, [isHighlightFaces]);

  if (kind === 'cubo') {
    const angle90 = (Math.PI / 2) * (1 - t);
    const edgeColor = highlightMode === 'edges' ? '#F6AD49' : '#2D3138';

    return (
      <group position={[0, 0.06, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <planeGeometry args={[1.4, 1.4]} />
          <meshStandardMaterial
            map={textures.base ?? undefined}
            color={textures.base ? '#FAF7F2' : '#80CFF3'}
            side={THREE.DoubleSide}
            roughness={0.55}
          />
        </mesh>

        <group position={[0, 0, 0.7]} rotation={[-angle90, 0, 0]}>
          <mesh position={[0, 0, 0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial
              map={textures.frente ?? undefined}
              color={textures.frente ? '#FAF7F2' : '#F2B8C6'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>

        <group position={[0, 0, -0.7]} rotation={[angle90, 0, 0]}>
          <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial
              map={textures.tras ?? undefined}
              color={textures.tras ? '#FAF7F2' : '#B0DDC1'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
          <group position={[0, 0, -1.4]} rotation={[angle90, 0, 0]}>
            <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
              <planeGeometry args={[1.4, 1.4]} />
              <meshStandardMaterial
                map={textures.topo ?? undefined}
                color={textures.topo ? '#FAF7F2' : '#F6AD49'}
                side={THREE.DoubleSide}
                roughness={0.55}
              />
            </mesh>
          </group>
        </group>

        <group position={[-0.7, 0, 0]} rotation={[0, 0, -angle90]}>
          <mesh position={[-0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial
              map={textures.esquerda ?? undefined}
              color={textures.esquerda ? '#FAF7F2' : '#B49CE6'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>

        <group position={[0.7, 0, 0]} rotation={[0, 0, angle90]}>
          <mesh position={[0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial
              map={textures.direita ?? undefined}
              color={textures.direita ? '#FAF7F2' : '#F5E07E'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>

        {highlightMode === 'vertices' && (
          <group>
            {[-0.7, 0.7].map((x) =>
              [-0.7, 0.7].map((z) => (
                <mesh key={`${x}-${z}`} position={[x, 0.04, z]}>
                  <sphereGeometry args={[0.1, 14, 14]} />
                  <meshStandardMaterial color="#F6AD49" />
                </mesh>
              ))
            )}
          </group>
        )}

        {highlightMode === 'edges' && (
          <mesh position={[0, 0.03, 0.7]}>
            <boxGeometry args={[1.44, 0.07, 0.07]} />
            <meshStandardMaterial color={edgeColor} />
          </mesh>
        )}
      </group>
    );
  }

  if (kind === 'piramide') {
    const inradius = triH / 3;
    const dihedralFold = (Math.PI - Math.acos(1 / 3)) * (1 - t);
    const flapTextures = [textures.triFrente, textures.triDireita, textures.triEsquerda];

    return (
      <group position={[0, 0.06, 0]}>
        <mesh geometry={triBaseGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={textures.triBase ?? undefined}
            color={textures.triBase ? '#FAF7F2' : '#80CFF3'}
            side={THREE.DoubleSide}
            roughness={0.55}
          />
        </mesh>

        {[0, 1, 2].map((idx) => {
          const rotY = (idx * 2 * Math.PI) / 3;
          const tex = flapTextures[idx];
          return (
            <group key={idx} rotation={[0, rotY, 0]}>
              <group position={[0, 0, -inradius]} rotation={[dihedralFold, 0, 0]}>
                <mesh geometry={triFlapGeo} rotation={[0, Math.PI, 0]} castShadow>
                  <meshStandardMaterial
                    map={tex ?? undefined}
                    color={tex ? '#FAF7F2' : '#F5E07E'}
                    side={THREE.DoubleSide}
                    roughness={0.55}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    );
  }

  if (kind === 'piramide-quadrada') {
    const half = sqPyrBase / 2;
    const dihedralAngle = (Math.PI - Math.acos(half / sqPyrSlantH)) * (1 - t);
    const sides = [
      { pos: [0, 0, half] as [number, number, number], rotY: 0, tex: textures.triFrente },
      { pos: [0, 0, -half] as [number, number, number], rotY: Math.PI, tex: textures.triTras },
      { pos: [-half, 0, 0] as [number, number, number], rotY: -Math.PI / 2, tex: textures.triEsquerda },
      { pos: [half, 0, 0] as [number, number, number], rotY: Math.PI / 2, tex: textures.triDireita }
    ];

    return (
      <group position={[0, 0.06, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <planeGeometry args={[sqPyrBase, sqPyrBase]} />
          <meshStandardMaterial
            map={textures.base ?? undefined}
            color={textures.base ? '#FAF7F2' : '#80CFF3'}
            side={THREE.DoubleSide}
            roughness={0.55}
          />
        </mesh>

        {sides.map((side, idx) => (
          <group key={idx} position={side.pos} rotation={[0, side.rotY, 0]}>
            <group rotation={[-dihedralAngle, 0, 0]}>
              <mesh geometry={sqPyrFlapGeo} castShadow>
                <meshStandardMaterial
                  map={side.tex ?? undefined}
                  color={side.tex ? '#FAF7F2' : '#F2B8C6'}
                  side={THREE.DoubleSide}
                  roughness={0.55}
                />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    );
  }

  if (kind === 'prisma-triangular') {
    const halfW = prismBaseW / 2;
    const halfL = prismLength / 2;
    const sideFold = ((2 * Math.PI) / 3) * (1 - t);
    const capFold = (Math.PI / 2) * (1 - t);

    return (
      <group position={[0, 0.06, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <planeGeometry args={[prismBaseW, prismLength]} />
          <meshStandardMaterial
            map={textures.base ?? undefined}
            color={textures.base ? '#FAF7F2' : '#80CFF3'}
            side={THREE.DoubleSide}
            roughness={0.55}
          />
        </mesh>

        <group position={[-halfW, 0, 0]} rotation={[0, 0, -sideFold]}>
          <mesh position={[-halfW, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[prismBaseW, prismLength]} />
            <meshStandardMaterial
              map={textures.esquerda ?? undefined}
              color={textures.esquerda ? '#FAF7F2' : '#B49CE6'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>

        <group position={[halfW, 0, 0]} rotation={[0, 0, sideFold]}>
          <mesh position={[halfW, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[prismBaseW, prismLength]} />
            <meshStandardMaterial
              map={textures.direita ?? undefined}
              color={textures.direita ? '#FAF7F2' : '#F5E07E'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>

        <group position={[0, 0, halfL]} rotation={[-capFold, 0, 0]}>
          <mesh geometry={prismCapGeo} castShadow>
            <meshStandardMaterial
              map={textures.triFrente ?? undefined}
              color={textures.triFrente ? '#FAF7F2' : '#F2B8C6'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>

        <group position={[0, 0, -halfL]} rotation={[capFold, 0, 0]}>
          <mesh geometry={prismCapGeo} rotation={[0, Math.PI, 0]} castShadow>
            <meshStandardMaterial
              map={textures.triTras ?? undefined}
              color={textures.triTras ? '#FAF7F2' : '#B0DDC1'}
              side={THREE.DoubleSide}
              roughness={0.55}
            />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group position={[0, 0.06, 0]}>
      <mesh position={[0, 0, -t * 0.9]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <circleGeometry args={[0.9, 44]} />
        <meshStandardMaterial
          map={textures.coneBase ?? undefined}
          color={textures.coneBase ? '#FAF7F2' : '#F2B8C6'}
          side={THREE.DoubleSide}
          roughness={0.55}
        />
      </mesh>
      <mesh geometry={coneGeo} position={[0, 0, t * 0.9]} castShadow>
        <meshStandardMaterial
          map={textures.coneLateral ?? undefined}
          color={textures.coneLateral ? '#FAF7F2' : '#80CFF3'}
          side={THREE.DoubleSide}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
}
