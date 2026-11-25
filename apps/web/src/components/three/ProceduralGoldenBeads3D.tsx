import React from 'react';

interface GoldenBeadProps {
  position?: [number, number, number];
  onClick?: () => void;
  highlighted?: boolean;
}

export function UnidadeMesh({ position = [0, 0.25, 0], onClick, highlighted = false }: GoldenBeadProps) {
  return (
    <mesh position={position} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[0.48, 0.48, 0.48]} />
      <meshStandardMaterial
        color={highlighted ? '#6CE0A6' : '#F2B84B'}
        roughness={0.45}
      />
    </mesh>
  );
}

export function DezenaMesh({ position = [0, 1.25, 0], onClick, highlighted = false }: GoldenBeadProps) {
  return (
    <group position={position} onClick={onClick}>
      {Array.from({ length: 10 }).map((_, idx) => (
        <mesh key={idx} position={[0, (idx - 4.5) * 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.22, 0.36]} />
          <meshStandardMaterial
            color={highlighted ? '#6CE0A6' : idx % 2 === 0 ? '#F2B84B' : '#E5A83B'}
            roughness={0.45}
          />
        </mesh>
      ))}
    </group>
  );
}

export function CentenaMesh({ position = [0, 0.14, 0], onClick, highlighted = false }: GoldenBeadProps) {
  return (
    <group position={position} onClick={onClick}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.24, 2.1]} />
        <meshStandardMaterial color={highlighted ? '#6CE0A6' : '#F2B84B'} roughness={0.48} />
      </mesh>
      {Array.from({ length: 9 }).map((_, idx) => {
        const offset = -0.84 + idx * 0.21;
        return (
          <React.Fragment key={idx}>
            <mesh position={[offset, 0.13, 0]}>
              <boxGeometry args={[0.02, 0.01, 2.08]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[0, 0.13, offset]}>
              <boxGeometry args={[2.08, 0.01, 0.02]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
}

export function MilharMesh({ position = [0, 1.05, 0], onClick, highlighted = false }: GoldenBeadProps) {
  return (
    <mesh position={position} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[2.0, 2.0, 2.0]} />
      <meshStandardMaterial
        color={highlighted ? '#6CE0A6' : '#E5A83B'}
        roughness={0.5}
      />
    </mesh>
  );
}
