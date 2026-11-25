import React from 'react';

export interface CylinderSlot {
  index: number;
  placedHeight: number | null;
  expectedHeight: number;
  label?: string;
}

interface ProceduralCylinders3DProps {
  slots: CylinderSlot[];
  onSelectSlot: (index: number) => void;
  palette?: string[];
}

const DEFAULT_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];

export function ProceduralCylinders3D({
  slots,
  onSelectSlot,
  palette = DEFAULT_COLORS
}: ProceduralCylinders3DProps) {
  const spacing = 1.35;
  const startX = -((slots.length - 1) * spacing) / 2;

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[slots.length * spacing + 0.9, 0.28, 1.9]} />
        <meshStandardMaterial color="#D5BC94" roughness={0.8} />
      </mesh>

      {slots.map((slot, idx) => {
        const x = startX + idx * spacing;
        const height = slot.placedHeight;
        return (
          <group
            key={slot.index}
            position={[x, 0.29, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSlot(slot.index);
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <ringGeometry args={[0.38, 0.48, 28]} />
              <meshStandardMaterial color={height ? '#218358' : '#3A7CC2'} />
            </mesh>

            {height !== null && (
              <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.36, 0.36, height, 28]} />
                <meshStandardMaterial
                  color={palette[idx % palette.length]}
                  roughness={0.45}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
