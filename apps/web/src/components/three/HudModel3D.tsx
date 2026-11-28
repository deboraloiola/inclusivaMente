import React from 'react';
import { PerspectiveCamera, View } from '@react-three/drei';

interface HudModel3DProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  tall?: boolean;
}

export function HudModel3D({
  children,
  cameraPosition = [2.2, 1.8, 3.0],
  tall = false
}: HudModel3DProps) {
  return (
    <div
      className={`pointer-events-none block ${
        tall ? 'w-20 h-32 -mt-12' : 'w-20 h-20'
      }`}
    >
      <View className="block w-full h-full">
        <PerspectiveCamera makeDefault position={cameraPosition} fov={36} />
        <ambientLight intensity={0.95} />
        <directionalLight position={[4, 7, 5]} intensity={1.05} />
        {children}
      </View>
    </div>
  );
}
