import React from 'react';
import * as THREE from 'three';

export type SolidKind = 'cubo' | 'piramide' | 'cone';

interface ProceduralUnfoldingSolid3DProps {
  kind: SolidKind;
  unfoldProgress: number;
  highlightMode?: 'none' | 'faces' | 'edges' | 'vertices';
}

export function ProceduralUnfoldingSolid3D({
  kind,
  unfoldProgress,
  highlightMode = 'none'
}: ProceduralUnfoldingSolid3DProps) {
  const t = Math.max(0, Math.min(1, unfoldProgress));

  if (kind === 'cubo') {
    const angle90 = (Math.PI / 2) * (1 - t);
    const faceColor = highlightMode === 'faces' ? '#4EC58E' : '#80CFF3';
    const edgeColor = highlightMode === 'edges' ? '#F6AD49' : '#2D3138';

    return (
      <group position={[0, 0.08, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <planeGeometry args={[1.4, 1.4]} />
          <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>

        <group position={[0, 0, 0.7]} rotation={[angle90, 0, 0]}>
          <mesh position={[0, 0, 0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
        </group>

        <group position={[0, 0, -0.7]} rotation={[-angle90, 0, 0]}>
          <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
          <group position={[0, 0, -1.4]} rotation={[-angle90, 0, 0]}>
            <mesh position={[0, 0, -0.7]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
              <planeGeometry args={[1.4, 1.4]} />
              <meshStandardMaterial color="#B0DDC1" side={THREE.DoubleSide} roughness={0.5} />
            </mesh>
          </group>
        </group>

        <group position={[-0.7, 0, 0]} rotation={[0, 0, -angle90]}>
          <mesh position={[-0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color="#B49CE6" side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
        </group>

        <group position={[0.7, 0, 0]} rotation={[0, 0, angle90]}>
          <mesh position={[0.7, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[1.4, 1.4]} />
            <meshStandardMaterial color="#B49CE6" side={THREE.DoubleSide} roughness={0.5} />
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
            <boxGeometry args={[1.42, 0.06, 0.06]} />
            <meshStandardMaterial color={edgeColor} />
          </mesh>
        )}
      </group>
    );
  }

  if (kind === 'piramide') {
    const foldAngle = (Math.PI / 2 + 0.34) * (1 - t);
    const faceColor = highlightMode === 'faces' ? '#4EC58E' : '#F6AD49';
    return (
      <group position={[0, 0.08, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <circleGeometry args={[1.05, 3]} />
          <meshStandardMaterial color={faceColor} side={THREE.DoubleSide} roughness={0.5} />
        </mesh>

        {[0, 1, 2].map((idx) => {
          const rotY = (idx * 2 * Math.PI) / 3;
          return (
            <group key={idx} rotation={[0, rotY, 0]}>
              <group position={[0, 0, 0.525]} rotation={[foldAngle, 0, 0]}>
                <mesh position={[0, 0, 0.65]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
                  <coneGeometry args={[0.91, 0.02, 3]} />
                  <meshStandardMaterial color="#F5E07E" side={THREE.DoubleSide} roughness={0.5} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    );
  }

  return (
    <group position={[0, 0.08, 0]}>
      <mesh position={[0, 0, -t * 1.1]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <circleGeometry args={[0.9, 32]} />
        <meshStandardMaterial color="#F2B8C6" side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
      <mesh
        position={[0, (1 - t) * 0.9, t * 0.7]}
        rotation={[t * (Math.PI / 2), 0, 0]}
        scale={[1 + t * 0.4, 1 - t * 0.92, 1]}
        castShadow
      >
        <coneGeometry args={[0.9, 1.8, 32, 1, true]} />
        <meshStandardMaterial color="#80CFF3" side={THREE.DoubleSide} roughness={0.5} />
      </mesh>
    </group>
  );
}
