import React from 'react';

interface ProceduralAbacus3DProps {
  centenas: number;
  dezenas: number;
  unidades: number;
  onToggleRod: (rod: 'centena' | 'dezena' | 'unidade') => void;
}

export function ProceduralAbacus3D({
  centenas,
  dezenas,
  unidades,
  onToggleRod
}: ProceduralAbacus3DProps) {
  const rods: { key: 'centena' | 'dezena' | 'unidade'; x: number; count: number; color: string }[] = [
    { key: 'centena', x: -1.7, count: centenas, color: '#80CFF3' },
    { key: 'dezena', x: 0, count: dezenas, color: '#F6AD49' },
    { key: 'unidade', x: 1.7, count: unidades, color: '#4EC58E' }
  ];

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.32, 1.5]} />
        <meshStandardMaterial color="#D5BC94" roughness={0.78} />
      </mesh>

      {rods.map((rod) => (
        <group
          key={rod.key}
          position={[rod.x, 0.32, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onToggleRod(rod.key);
          }}
        >
          <mesh position={[0, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 2.9, 16]} />
            <meshStandardMaterial color="#6D5438" roughness={0.6} />
          </mesh>

          {Array.from({ length: rod.count }).map((_, idx) => (
            <mesh key={idx} position={[0, 0.22 + idx * 0.26, 0]} castShadow receiveShadow>
              <torusGeometry args={[0.28, 0.11, 14, 28]} />
              <meshStandardMaterial color={rod.color} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
