import React, { useState } from 'react';

export interface CylinderSlot {
  index: number;
  placedHeight: number | null;
  expectedHeight: number;
  label?: string;
}

interface ProceduralCylinders3DProps {
  slots: CylinderSlot[];
  onSelectSlot: (index: number) => void;
  hasActiveSelection?: boolean;
  palette?: string[];
}

const DEFAULT_COLORS = ['#80CFF3', '#B0DDC1', '#F5E07E', '#B49CE6', '#F6AD49'];

export function CylinderPieceMesh({
  height,
  color = '#80CFF3',
  position = [0, 0, 0]
}: {
  height: number;
  color?: string;
  position?: [number, number, number];
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <cylinderGeometry args={[0.36, 0.36, height, 28]} />
      <meshStandardMaterial color={color} roughness={0.45} />
    </mesh>
  );
}

export function ProceduralCylinders3D({
  slots,
  onSelectSlot,
  hasActiveSelection = false,
  palette = DEFAULT_COLORS
}: ProceduralCylinders3DProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const spacing = 1.4;
  const startX = -((slots.length - 1) * spacing) / 2;

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[slots.length * spacing + 1.0, 0.28, 2.0]} />
        <meshStandardMaterial color="#D5BC94" roughness={0.8} />
      </mesh>

      {slots.map((slot, idx) => {
        const x = startX + idx * spacing;
        const height = slot.placedHeight;
        const isHovered = hoveredIdx === idx;
        const ringColor = height
          ? '#218358'
          : isHovered && hasActiveSelection
          ? '#4EC58E'
          : hasActiveSelection
          ? '#F6AD49'
          : '#3A7CC2';

        return (
          <group
            key={slot.index}
            position={[x, 0.29, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredIdx(idx);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredIdx(null);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSlot(slot.index);
            }}
          >
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.58, 0.58, 2.1, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
              <ringGeometry args={[0.34, 0.5, 32]} />
              <meshStandardMaterial color={ringColor} />
            </mesh>

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <circleGeometry args={[0.34, 28]} />
              <meshStandardMaterial color={isHovered ? '#EAE4DA' : '#C2A880'} />
            </mesh>

            {height !== null && (
              <CylinderPieceMesh
                height={height}
                color={palette[idx % palette.length]}
                position={[0, height / 2, 0]}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
