import React from 'react';
import { PerspectiveCamera, View } from '@react-three/drei';

interface HudModel3DProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  tall?: boolean;
}

export function HudModel3D({
  children,
  cameraPosition = [2.4, 2.2, 3.2],
  tall = false
}: HudModel3DProps) {
  return (
    <div
      className={`pointer-events-none flex items-center justify-center ${
        tall ? 'w-20 h-32 -mt-12' : 'w-20 h-20'
      }`}
    >
      <View className="w-full h-full">
        <PerspectiveCamera makeDefault position={cameraPosition} fov={34} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 7, 5]} intensity={1.0} />
        {children}
      </View>
    </div>
  );
}
