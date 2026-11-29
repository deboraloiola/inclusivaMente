import React, { useMemo } from 'react';
import * as THREE from 'three';

export type SolidKind = 'cubo' | 'piramide' | 'cone';

interface ProceduralUnfoldingSolid3DProps {
  kind: SolidKind;
  unfoldProgress: number;
  highlightMode?: 'none' | 'faces' | 'edges' | 'vertices';
}

function createEquilateralTriangleGeometry(side: number): THREE.ShapeGeometry {
  const h = (side * Math.sqrt(3)) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-side / 2, 0);
  shape.lineTo(side / 2, 0);
  shape.lineTo(0, h);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function createCenteredTriangleGeometry(side: number): THREE.ShapeGeometry {
  const h = (side * Math.sqrt(3)) / 2;
  const inradius = side / (2 * Math.sqrt(3));
  const shape = new THREE.Shape();
  shape.moveTo(-side / 2, -inradius);
  shape.lineTo(side / 2, -inradius);
  shape.lineTo(0, h - inradius);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(Math.PI / 2);
  return geo;
}

function createConeSurfaceGeometry(radius: number, height: number, t: number): THREE.BufferGeometry {
  const segments = 36;
  const slant = Math.sqrt(radius * radius + height * height);
  const fullSectorAngle = (2 * Math.PI * radius) / slant;
  const currentAngle = 2 * Math.PI * (1 - t) + fullSectorAngle * t;
  const currentRadius = radius * (1 - t) + slant * t;
  const currentHeight = height * (1 - t);

  const positions: number[] = [];
  const indices: number[] = [];

  positions.push(0, currentHeight, 0);
  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const theta = (frac - 0.5) * currentAngle;
    const x = Math.sin(theta) * currentRadius;
    const z = Math.cos(theta) * currentRadius;
    positions.push(x, 0, z);
  }

  for (let i = 1; i <= segments; i++) {
    indices.push(0, i, i + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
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

  const triBaseGeo = useMemo(() => createCenteredTriangleGeometry(1.9), []);
  const triSideGeo = useMemo(() => createEquilateralTriangleGeometry(1.9), []);
  const coneGeo = useMemo(() => createConeSurfaceGeometry(0.95, 1.85, t), [t]);

  if (kind === 'cubo') {
    const angle90 = (Math.PI / 2) * (1 - t);
    const faceColor = highlightMode === 'faces' ? '#4EC58E' : '#80CFF3';
    const sideColor = highlightMode === 'faces' ? '#4EC58E' : '#B49CE6';
    const topColor = highlightMode === 'faces' ? '#4EC58E' : '#B0DDC1';
    const edgeColor = highlightMode === 'edges' ? '#F6AD49' : '#2D3138';

    return (
      <group position={[0, 0.06, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <planeGeometry args={[1.4, 1.4]} />
          <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>

        <group position={[0, 0, 0.7]} rotation={[-angle90, 0, 0]}>
          <mesh position={[0, 0, 0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
        </group>

        <group position={[0, 0, -0.7]} rotation={[angle90, 0, 0]}>
          <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
          <group position={[0, 0, -1.4]} rotation={[angle90, 0, 0]}>
            <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
              <planeGeometry args={[1.4, 1.4]} />
              <meshStandardMaterial color={topColor} side={THREE.DoubleSide} roughness={0.5} />
            </mesh>
          </group>
        </group>

        <group position={[-0.7, 0, 0]} rotation={[0, 0, -angle90]}>
          <mesh position={[-0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color={sideColor} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
        </group>

        <group position={[0.7, 0, 0]} rotation={[0, 0, angle90]}>
          <mesh position={[0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color={sideColor} side={THREE.DoubleSide} roughness={0.5} />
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
    const sideLen = 1.9;
    const inradius = sideLen / (2 * Math.sqrt(3));
    const dihedralFold = (Math.PI - Math.acos(1 / 3)) * (1 - t);
    const faceColor = highlightMode === 'faces' ? '#4EC58E' : '#F6AD49';
    const sideColor = highlightMode === 'faces' ? '#4EC58E' : '#F5E07E';

    return (
      <group position={[0, 0.06, 0]}>
        <mesh geometry={triBaseGeo} castShadow receiveShadow>
          <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>

        {[0, 1, 2].map((idx) => {
          const rotY = (idx * 2 * Math.PI) / 3;
          return (
            <group key={idx} rotation={[0, rotY, 0]}>
              <group position={[0, 0, -inradius]} rotation={[dihedralFold, 0, 0]}>
                <mesh geometry={triSideGeo} rotation={[0, Math.PI, 0]} castShadow>
                  <meshStandardMaterial color={sideColor} side={THREE.DoubleSide} roughness={0.5} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    );
  }

  const faceColor = highlightMode === 'faces' ? '#4EC58E' : '#80CFF3';
  const baseColor = highlightMode === 'faces' ? '#4EC58E' : '#F2B8C6';

  return (
    <group position={[0, 0.06, 0]}>
      <mesh position={[0, 0, -t * 1.1]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <circleGeometry args={[0.95, 36]} />
        <meshStandardMaterial color={baseColor} side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
      <mesh geometry={coneGeo} position={[0, 0, t * 0.25]} castShadow>
        <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
    </group>
  );
}
