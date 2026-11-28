import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { View } from '@react-three/drei';

interface SharedCanvasProviderProps {
  children: React.ReactNode;
}

export function SharedCanvasProvider({ children }: SharedCanvasProviderProps) {
  const containerRef = useRef<HTMLDivElement>(null!);

  return (
    <div ref={containerRef} className="relative min-h-screen w-full">
      {children}
      <Canvas
        eventSource={containerRef}
        dpr={[1, 1.75]}
        shadows
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 25
        }}
      >
        <View.Port />
      </Canvas>
    </div>
  );
}
