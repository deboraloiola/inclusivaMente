import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';

interface SensoryStage3DProps {
  modoVisual: ModoSensorialVisual;
  onExitAr?: () => void;
  onExitVr?: () => void;
  cameraPosition?: [number, number, number];
  heightClass?: string;
  children: React.ReactNode;
}

export function SensoryStage3D({
  modoVisual,
  onExitAr,
  onExitVr,
  cameraPosition = [0, 4.2, 6.2],
  heightClass = 'h-[19rem] sm:h-[22rem]',
  children
}: SensoryStage3DProps) {
  const { prefs } = useSensory();
  const [arStatus, setArStatus] = useState<'idle' | 'active' | 'fallback'>('idle');
  const [arNotice, setArNotice] = useState('');

  useEffect(() => {
    if (modoVisual !== 'webar') {
      setArStatus('idle');
      setArNotice('');
      return;
    }

    let cancelled = false;
    async function checkWebXR() {
      if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
        if (!cancelled) {
          setArStatus('fallback');
          setArNotice('WebAR indisponível neste navegador. Usando Modo Mesa 3D.');
        }
        return;
      }
      try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!supported && !cancelled) {
          setArStatus('fallback');
          setArNotice('Aparelho sem suporte a WebAR. Usando Modo Mesa 3D.');
        }
      } catch {
        if (!cancelled) {
          setArStatus('fallback');
          setArNotice('Não foi possível iniciar o WebAR. Usando Modo Mesa 3D.');
        }
      }
    }

    void checkWebXR();
    return () => {
      cancelled = true;
    };
  }, [modoVisual]);

  async function handleStartAr() {
    if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
      setArStatus('fallback');
      setArNotice('WebAR indisponível. Usando Modo Mesa 3D.');
      return;
    }
    try {
      const session = await navigator.xr.requestSession('immersive-ar', {
        optionalFeatures: ['hit-test', 'local-floor']
      });
      setArStatus('active');
      setArNotice('Modo WebAR ativo localmente na sua câmera.');
      session.addEventListener('end', () => {
        setArStatus('idle');
      });
    } catch {
      setArStatus('fallback');
      setArNotice('Permissão de câmera recusada ou indisponível. Usando Modo Mesa 3D.');
    }
  }

  const stageBg = prefs.highContrast
    ? '#242A33'
    : prefs.lowSensory
      ? '#ECE8E0'
      : '#F2EDE4';

  const tableColor = prefs.highContrast
    ? '#333C4A'
    : prefs.lowSensory
      ? '#DED8CE'
      : '#E5DDD0';

  return (
    <div className="fixed inset-0 z-0 w-screen h-screen overflow-hidden" style={{ backgroundColor: stageBg }}>
      {modoVisual === 'webar' && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-card/95 border-2 border-soft-border shadow-md">
          <span className="text-sm font-bold text-ink">
            {arNotice || 'Modo WebAR portátil (processamento 100% local)'}
          </span>
          <div className="flex gap-2">
            {arStatus === 'idle' && (
              <button
                type="button"
                onClick={handleStartAr}
                className="btn-pill bg-mint-active text-ink border-mint-active-b !min-h-[2.4rem] !py-1"
              >
                Abrir câmera AR
              </button>
            )}
            {onExitAr && (
              <button
                type="button"
                onClick={onExitAr}
                className="btn-pill bg-cream text-ink border-soft-border !min-h-[2.4rem] !py-1"
              >
                Sair do AR
              </button>
            )}
          </div>
        </div>
      )}

      {modoVisual === 'vr-box' && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-yellow/90 border-2 border-yellow-b shadow-md">
          <span className="text-sm font-bold text-ink">
            Modo Binóculo VR (cenário estacionário — máximo 3 a 5 min)
          </span>
          {onExitVr && (
            <button
              type="button"
              onClick={onExitVr}
              className="btn-pill bg-cream text-ink border-soft-border !min-h-[2.4rem] !py-1"
            >
              Sair do Binóculo
            </button>
          )}
        </div>
      )}

      <div className={`w-full h-full ${modoVisual === 'vr-box' ? 'grid grid-cols-2 divide-x-4 divide-[#2D3138]' : ''}`}>
        <Canvas
          dpr={[1, 1.75]}
          shadows
          camera={{ position: cameraPosition, fov: 42 }}
        >
          <color attach="background" args={[stageBg]} />
          <ambientLight intensity={0.78} />
          <directionalLight position={[5, 9, 6]} intensity={0.95} castShadow />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
            <planeGeometry args={[28, 22]} />
            <meshStandardMaterial color={tableColor} roughness={0.92} />
          </mesh>
          {children}
          <OrbitControls
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minDistance={3.5}
            maxDistance={12}
            maxPolarAngle={Math.PI / 2.15}
          />
        </Canvas>

        {modoVisual === 'vr-box' && (
          <div className="flex flex-col items-center justify-center p-4 text-center bg-card">
            <p className="font-extrabold text-base m-0">Visão Estereoscópica Opcional</p>
            <p className="text-sm text-ink-muted m-0 mt-1 max-w-[32ch]">
              Use apenas com acompanhamento do mediador e sem alça na cabeça.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
