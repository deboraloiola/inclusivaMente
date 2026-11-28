import React from 'react';

interface GoldenBeadProps {
  position?: [number, number, number];
  scale?: number;
  onClick?: () => void;
}

export function UnidadeMesh({ position = [0, 0.25, 0], scale = 1, onClick }: GoldenBeadProps) {
  return (
    <mesh position={position} scale={scale} onClick={onClick} castShadow receiveShadow>
      <boxGeometry args={[0.48, 0.48, 0.48]} />
      <meshStandardMaterial color="#EBB644" roughness={0.48} metalness={0.05} />
    </mesh>
  );
}

export function DezenaMesh({ position = [0, 1.25, 0], scale = 1, onClick }: GoldenBeadProps) {
  return (
    <group position={position} scale={scale} onClick={onClick}>
      {Array.from({ length: 10 }).map((_, idx) => (
        <mesh key={idx} position={[0, (idx - 4.5) * 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.21, 0.38]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#EBB644' : '#DFAA38'}
            roughness={0.48}
            metalness={0.05}
          />
        </mesh>
      ))}
    </group>
  );
}

export function CentenaMesh({ position = [0, 0.14, 0], scale = 1, onClick }: GoldenBeadProps) {
  return (
    <group position={position} scale={scale} onClick={onClick}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.24, 2.1]} />
        <meshStandardMaterial color="#EBB644" roughness={0.5} metalness={0.05} />
      </mesh>
      {Array.from({ length: 9 }).map((_, idx) => {
        const offset = -0.84 + idx * 0.21;
        return (
          <React.Fragment key={idx}>
            <mesh position={[offset, 0.13, 0]}>
              <boxGeometry args={[0.025, 0.015, 2.08]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[0, 0.13, offset]}>
              <boxGeometry args={[2.08, 0.015, 0.025]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
}

export function MilharMesh({ position = [0, 1.05, 0], scale = 1, onClick }: GoldenBeadProps) {
  return (
    <group position={position} scale={scale} onClick={onClick}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.0, 2.0, 2.0]} />
        <meshStandardMaterial color="#E5AE3A" roughness={0.5} metalness={0.05} />
      </mesh>
      {Array.from({ length: 9 }).map((_, idx) => {
        const offset = -0.8 + idx * 0.2;
        return (
          <React.Fragment key={idx}>
            <mesh position={[offset, 1.01, 0]}>
              <boxGeometry args={[0.02, 0.015, 1.98]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[0, 1.01, offset]}>
              <boxGeometry args={[1.98, 0.015, 0.02]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[offset, 0, 1.01]}>
              <boxGeometry args={[0.02, 1.98, 0.015]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[0, offset, 1.01]}>
              <boxGeometry args={[1.98, 0.02, 0.015]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[1.01, offset, 0]}>
              <boxGeometry args={[0.015, 0.02, 1.98]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
            <mesh position={[1.01, 0, offset]}>
              <boxGeometry args={[0.015, 1.98, 0.02]} />
              <meshStandardMaterial color="#8A5E14" />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
}
