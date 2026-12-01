import { useMemo } from 'react';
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
  showFaces?: boolean;
  showEdges?: boolean;
  showVertices?: boolean;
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

function createConeLateralTexture(label: string, bgColor: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const width = 1024;
  const height = 384;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#2D3138';
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.fillStyle = '#2D3138';
  ctx.font = '800 76px Lexend, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, width / 2, height * 0.62);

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

function createNormalizedTriangleGeometry(
  base: number,
  height: number,
  centered = false,
  flipNormal = false
): THREE.BufferGeometry {
  const zOffset = centered ? -height / 3 : 0;
  const positions = new Float32Array([
    -base / 2, 0, zOffset,
    base / 2, 0, zOffset,
    0, 0, height + zOffset
  ]);
  const uvs = flipNormal
    ? new Float32Array([0, 0, 1, 0, 0.5, 1])
    : new Float32Array([1, 0, 0, 0, 0.5, 1]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(flipNormal ? [0, 1, 2] : [0, 2, 1]);
  geo.computeVertexNormals();
  return geo;
}

function createSmoothConeUnfoldGeometry(
  radius: number,
  height: number,
  t: number
): THREE.BufferGeometry {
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
  uvs.push(0.5, 0.96);

  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const theta = (frac - 0.5) * currentAngle;
    const x = Math.sin(theta) * currentRadius;
    const z = apexZ + Math.cos(theta) * currentRadius;
    positions.push(x, 0, z);
    uvs.push(frac, 0.04);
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

function EdgeCylinder({
  a,
  b,
  color = '#FF6B35'
}: {
  a: [number, number, number];
  b: [number, number, number];
  color?: string;
}) {
  const { mid, len, quat } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const length = dir.length();
    const midpoint = new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: midpoint, len: length, quat: quaternion };
  }, [a, b]);

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.042, 0.042, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.35} />
    </mesh>
  );
}

function SolidWireOverlays({
  vertices,
  edges,
  showEdges,
  showVertices
}: {
  vertices: [number, number, number][];
  edges: [number, number][];
  showEdges: boolean;
  showVertices: boolean;
}) {
  return (
    <group>
      {showEdges &&
        edges.map(([i, j], idx) => (
          <EdgeCylinder key={`e-${idx}`} a={vertices[i]} b={vertices[j]} />
        ))}
      {showVertices &&
        vertices.map((pos, idx) => (
          <mesh key={`v-${idx}`} position={pos}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color="#F7B928" roughness={0.3} />
          </mesh>
        ))}
    </group>
  );
}

function DoubleRectFace({
  width,
  height,
  texture,
  fallbackColor,
  showFaces,
  outsideFlipZ = 0,
  position = [0, 0, 0]
}: {
  width: number;
  height: number;
  texture: THREE.CanvasTexture | null;
  fallbackColor: string;
  showFaces: boolean;
  outsideFlipZ?: number;
  position?: [number, number, number];
}) {
  const isQuarterTurn = Math.abs(Math.abs(outsideFlipZ) - Math.PI / 2) < 0.01;
  const outsideWidth = isQuarterTurn ? height : width;
  const outsideHeight = isQuarterTurn ? width : height;

  return (
    <group position={position}>
      <mesh position={[0, 0.0008, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow={showFaces} receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={showFaces ? (texture ?? undefined) : undefined}
          color={showFaces ? (texture ? '#FAF7F2' : fallbackColor) : fallbackColor}
          transparent={!showFaces}
          opacity={showFaces ? 1 : 0.16}
          side={THREE.FrontSide}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0, -0.0008, 0]} rotation={[Math.PI / 2, 0, outsideFlipZ]} castShadow={showFaces}>
        <planeGeometry args={[outsideWidth, outsideHeight]} />
        <meshStandardMaterial
          map={showFaces ? (texture ?? undefined) : undefined}
          color={showFaces ? (texture ? '#FAF7F2' : fallbackColor) : fallbackColor}
          transparent={!showFaces}
          opacity={showFaces ? 1 : 0.16}
          side={THREE.FrontSide}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
}

function DoubleTriFace({
  frontGeo,
  backGeo,
  texture,
  fallbackColor,
  showFaces,
  rotation = [0, 0, 0]
}: {
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
  texture: THREE.CanvasTexture | null;
  fallbackColor: string;
  showFaces: boolean;
  rotation?: [number, number, number];
}) {
  return (
    <group rotation={rotation}>
      <mesh geometry={frontGeo} position={[0, 0.0008, 0]} castShadow={showFaces} receiveShadow>
        <meshStandardMaterial
          map={showFaces ? (texture ?? undefined) : undefined}
          color={showFaces ? (texture ? '#FAF7F2' : fallbackColor) : fallbackColor}
          transparent={!showFaces}
          opacity={showFaces ? 1 : 0.16}
          side={THREE.FrontSide}
          roughness={0.55}
        />
      </mesh>
      <mesh geometry={backGeo} position={[0, -0.0008, 0]} castShadow={showFaces}>
        <meshStandardMaterial
          map={showFaces ? (texture ?? undefined) : undefined}
          color={showFaces ? (texture ? '#FAF7F2' : fallbackColor) : fallbackColor}
          transparent={!showFaces}
          opacity={showFaces ? 1 : 0.16}
          side={THREE.FrontSide}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
}

export function ProceduralUnfoldingSolid3D({
  kind,
  unfoldProgress,
  showFaces = true,
  showEdges = false,
  showVertices = false
}: ProceduralUnfoldingSolid3DProps) {
  const t = Math.max(0, Math.min(1, unfoldProgress));

  const triSide = 1.85;
  const triH = (triSide * Math.sqrt(3)) / 2;
  const triBaseFront = useMemo(() => createNormalizedTriangleGeometry(triSide, triH, true, false), [triSide, triH]);
  const triBaseBack = useMemo(() => createNormalizedTriangleGeometry(triSide, triH, true, true), [triSide, triH]);
  const triFlapFront = useMemo(() => createNormalizedTriangleGeometry(triSide, triH, false, false), [triSide, triH]);
  const triFlapBack = useMemo(() => createNormalizedTriangleGeometry(triSide, triH, false, true), [triSide, triH]);

  const sqPyrBase = 1.6;
  const sqPyrSlantH = 1.55;
  const sqPyrFlapFront = useMemo(() => createNormalizedTriangleGeometry(sqPyrBase, sqPyrSlantH, false, false), []);
  const sqPyrFlapBack = useMemo(() => createNormalizedTriangleGeometry(sqPyrBase, sqPyrSlantH, false, true), []);

  const prismBaseW = 1.45;
  const prismLength = 1.75;
  const prismCapH = (prismBaseW * Math.sqrt(3)) / 2;
  const prismCapFront = useMemo(() => createNormalizedTriangleGeometry(prismBaseW, prismCapH, false, false), [prismBaseW, prismCapH]);
  const prismCapBack = useMemo(() => createNormalizedTriangleGeometry(prismBaseW, prismCapH, false, true), [prismBaseW, prismCapH]);

  const coneGeo = useMemo(() => createSmoothConeUnfoldGeometry(0.9, 1.8, t), [t]);

  const textures = useMemo(() => {
    return {
      base: createRectFaceTexture('Base', '#80CFF3'),
      tras: createRectFaceTexture('Trás', '#B0DDC1'),
      topo: createRectFaceTexture('Topo', '#F6AD49'),
      frente: createRectFaceTexture('Frente', '#F2B8C6'),
      esquerda: createRectFaceTexture('Esquerda', '#B49CE6'),
      direita: createRectFaceTexture('Direita', '#F5E07E'),
      triBase: createTriangleFaceTexture('Base', '#80CFF3'),
      triFrente: createTriangleFaceTexture('Frente', '#F2B8C6'),
      triEsquerda: createTriangleFaceTexture('Esquerda', '#B49CE6'),
      triDireita: createTriangleFaceTexture('Direita', '#F5E07E'),
      triTras: createTriangleFaceTexture('Trás', '#B0DDC1'),
      coneBase: createCircleFaceTexture('Base', '#F2B8C6'),
      coneLateral: createConeLateralTexture('Lateral', '#80CFF3')
    };
  }, []);

  if (kind === 'cubo') {
    const angle90 = (Math.PI / 2) * (1 - t);
    const h = 0.7;
    const cubeVerts: [number, number, number][] = [
      [-h, 0, -h],
      [h, 0, -h],
      [h, 0, h],
      [-h, 0, h],
      [-h, 1.4, -h],
      [h, 1.4, -h],
      [h, 1.4, h],
      [-h, 1.4, h]
    ];
    const cubeEdges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];

    return (
      <group key="cubo" position={[0, 0.06, 0]}>
        <DoubleRectFace
          width={1.4}
          height={1.4}
          texture={textures.base}
          fallbackColor="#80CFF3"
          showFaces={showFaces}
        />

        <group position={[0, 0, 0.7]} rotation={[-angle90, 0, 0]}>
          <DoubleRectFace
            position={[0, 0, 0.7]}
            width={1.4}
            height={1.4}
            texture={textures.frente}
            fallbackColor="#F2B8C6"
            showFaces={showFaces}
          />
        </group>

        <group position={[0, 0, -0.7]} rotation={[angle90, 0, 0]}>
          <DoubleRectFace
            position={[0, 0, -0.7]}
            width={1.4}
            height={1.4}
            texture={textures.tras}
            fallbackColor="#B0DDC1"
            showFaces={showFaces}
            outsideFlipZ={Math.PI}
          />
          <group position={[0, 0, -1.4]} rotation={[angle90, 0, 0]}>
            <DoubleRectFace
              position={[0, 0, -0.7]}
              width={1.4}
              height={1.4}
              texture={textures.topo}
              fallbackColor="#F6AD49"
              showFaces={showFaces}
            />
          </group>
        </group>

        <group position={[-0.7, 0, 0]} rotation={[0, 0, -angle90]}>
          <DoubleRectFace
            position={[-0.7, 0, 0]}
            width={1.4}
            height={1.4}
            texture={textures.esquerda}
            fallbackColor="#B49CE6"
            showFaces={showFaces}
            outsideFlipZ={Math.PI / 2}
          />
        </group>

        <group position={[0.7, 0, 0]} rotation={[0, 0, angle90]}>
          <DoubleRectFace
            position={[0.7, 0, 0]}
            width={1.4}
            height={1.4}
            texture={textures.direita}
            fallbackColor="#F5E07E"
            showFaces={showFaces}
            outsideFlipZ={-Math.PI / 2}
          />
        </group>

        {t < 0.05 && (
          <SolidWireOverlays
            vertices={cubeVerts}
            edges={cubeEdges}
            showEdges={showEdges}
            showVertices={showVertices}
          />
        )}
      </group>
    );
  }

  if (kind === 'piramide') {
    const inradius = triH / 3;
    const dihedralFold = (Math.PI - Math.acos(1 / 3)) * (1 - t);
    const flapTextures = [textures.triFrente, textures.triDireita, textures.triEsquerda];
    const tetraH = triSide * Math.sqrt(2 / 3);
    const verts: [number, number, number][] = [
      [-triSide / 2, 0, -inradius],
      [triSide / 2, 0, -inradius],
      [0, 0, triH - inradius],
      [0, tetraH, 0]
    ];
    const edges: [number, number][] = [
      [0, 1], [1, 2], [2, 0],
      [0, 3], [1, 3], [2, 3]
    ];

    return (
      <group key="piramide" position={[0, 0.06, 0]}>
        <DoubleTriFace
          frontGeo={triBaseFront}
          backGeo={triBaseBack}
          texture={textures.triBase}
          fallbackColor="#80CFF3"
          showFaces={showFaces}
        />

        {[0, 1, 2].map((idx) => {
          const rotY = (idx * 2 * Math.PI) / 3;
          const tex = flapTextures[idx];
          return (
            <group key={idx} rotation={[0, rotY, 0]}>
              <group position={[0, 0, -inradius]} rotation={[dihedralFold, 0, 0]}>
                <DoubleTriFace
                  frontGeo={triFlapFront}
                  backGeo={triFlapBack}
                  texture={tex}
                  fallbackColor="#F5E07E"
                  showFaces={showFaces}
                  rotation={[0, Math.PI, 0]}
                />
              </group>
            </group>
          );
        })}

        {t < 0.05 && (
          <SolidWireOverlays
            vertices={verts}
            edges={edges}
            showEdges={showEdges}
            showVertices={showVertices}
          />
        )}
      </group>
    );
  }

  if (kind === 'piramide-quadrada') {
    const half = sqPyrBase / 2;
    const dihedralAngle = (Math.PI - Math.acos(half / sqPyrSlantH)) * (1 - t);
    const pyrH = Math.sqrt(Math.max(0.01, sqPyrSlantH * sqPyrSlantH - half * half));
    const sides = [
      { pos: [0, 0, half] as [number, number, number], rotY: 0, tex: textures.triFrente },
      { pos: [0, 0, -half] as [number, number, number], rotY: Math.PI, tex: textures.triTras },
      { pos: [-half, 0, 0] as [number, number, number], rotY: -Math.PI / 2, tex: textures.triEsquerda },
      { pos: [half, 0, 0] as [number, number, number], rotY: Math.PI / 2, tex: textures.triDireita }
    ];
    const verts: [number, number, number][] = [
      [-half, 0, -half],
      [half, 0, -half],
      [half, 0, half],
      [-half, 0, half],
      [0, pyrH, 0]
    ];
    const edges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [0, 4], [1, 4], [2, 4], [3, 4]
    ];

    return (
      <group key="piramide-quadrada" position={[0, 0.06, 0]}>
        <DoubleRectFace
          width={sqPyrBase}
          height={sqPyrBase}
          texture={textures.base}
          fallbackColor="#80CFF3"
          showFaces={showFaces}
        />

        {sides.map((side, idx) => (
          <group key={idx} position={side.pos} rotation={[0, side.rotY, 0]}>
            <group rotation={[-dihedralAngle, 0, 0]}>
              <DoubleTriFace
                frontGeo={sqPyrFlapFront}
                backGeo={sqPyrFlapBack}
                texture={side.tex}
                fallbackColor="#F2B8C6"
                showFaces={showFaces}
              />
            </group>
          </group>
        ))}

        {t < 0.05 && (
          <SolidWireOverlays
            vertices={verts}
            edges={edges}
            showEdges={showEdges}
            showVertices={showVertices}
          />
        )}
      </group>
    );
  }

  if (kind === 'prisma-triangular') {
    const halfW = prismBaseW / 2;
    const halfL = prismLength / 2;
    const sideFold = ((2 * Math.PI) / 3) * (1 - t);
    const capFold = (Math.PI / 2) * (1 - t);
    const verts: [number, number, number][] = [
      [-halfW, 0, -halfL],
      [halfW, 0, -halfL],
      [0, prismCapH, -halfL],
      [-halfW, 0, halfL],
      [halfW, 0, halfL],
      [0, prismCapH, halfL]
    ];
    const edges: [number, number][] = [
      [0, 1], [1, 2], [2, 0],
      [3, 4], [4, 5], [5, 3],
      [0, 3], [1, 4], [2, 5]
    ];

    return (
      <group key="prisma-triangular" position={[0, 0.06, 0]}>
        <DoubleRectFace
          width={prismBaseW}
          height={prismLength}
          texture={textures.base}
          fallbackColor="#80CFF3"
          showFaces={showFaces}
        />

        <group position={[-halfW, 0, 0]} rotation={[0, 0, -sideFold]}>
          <DoubleRectFace
            position={[-halfW, 0, 0]}
            width={prismBaseW}
            height={prismLength}
            texture={textures.esquerda}
            fallbackColor="#B49CE6"
            showFaces={showFaces}
            outsideFlipZ={Math.PI / 2}
          />
        </group>

        <group position={[halfW, 0, 0]} rotation={[0, 0, sideFold]}>
          <DoubleRectFace
            position={[halfW, 0, 0]}
            width={prismBaseW}
            height={prismLength}
            texture={textures.direita}
            fallbackColor="#F5E07E"
            showFaces={showFaces}
            outsideFlipZ={-Math.PI / 2}
          />
        </group>

        <group position={[0, 0, halfL]} rotation={[-capFold, 0, 0]}>
          <DoubleTriFace
            frontGeo={prismCapFront}
            backGeo={prismCapBack}
            texture={textures.triFrente}
            fallbackColor="#F2B8C6"
            showFaces={showFaces}
          />
        </group>

        <group position={[0, 0, -halfL]} rotation={[capFold, 0, 0]}>
          <DoubleTriFace
            frontGeo={prismCapFront}
            backGeo={prismCapBack}
            texture={textures.triTras}
            fallbackColor="#B0DDC1"
            showFaces={showFaces}
            rotation={[0, Math.PI, 0]}
          />
        </group>

        {t < 0.05 && (
          <SolidWireOverlays
            vertices={verts}
            edges={edges}
            showEdges={showEdges}
            showVertices={showVertices}
          />
        )}
      </group>
    );
  }

  return (
    <group key="cone" position={[0, 0.06, 0]}>
      <mesh position={[0, 0, -t * 0.9]} rotation={[-Math.PI / 2, 0, 0]} castShadow={showFaces} receiveShadow>
        <circleGeometry args={[0.9, 44]} />
        <meshStandardMaterial
          map={showFaces ? (textures.coneBase ?? undefined) : undefined}
          color={showFaces ? (textures.coneBase ? '#FAF7F2' : '#F2B8C6') : '#F2B8C6'}
          transparent={!showFaces}
          opacity={showFaces ? 1 : 0.16}
          side={THREE.DoubleSide}
          roughness={0.55}
        />
      </mesh>
      <mesh geometry={coneGeo} position={[0, 0, t * 0.9]} castShadow={showFaces}>
        <meshStandardMaterial
          map={showFaces ? (textures.coneLateral ?? undefined) : undefined}
          color={showFaces ? (textures.coneLateral ? '#FAF7F2' : '#80CFF3') : '#80CFF3'}
          transparent={!showFaces}
          opacity={showFaces ? 1 : 0.16}
          side={THREE.DoubleSide}
          roughness={0.55}
        />
      </mesh>

      {t < 0.05 && showEdges && (
        <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.9, 0.04, 12, 48]} />
          <meshStandardMaterial color="#FF6B35" roughness={0.35} />
        </mesh>
      )}
      {t < 0.05 && showVertices && (
        <mesh position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#F7B928" roughness={0.3} />
        </mesh>
      )}
    </group>
  );
}
