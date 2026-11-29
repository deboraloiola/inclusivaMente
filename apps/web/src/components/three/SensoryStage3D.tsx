import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';

interface SensoryStage3DProps {
  modoVisual: ModoSensorialVisual;
  onExitAr?: () => void;
  onExitVr?: () => void;
  cameraPosition?: [number, number, number];
  children: React.ReactNode;
}

function XrBridge({
  onGlReady
}: {
  onGlReady: (gl: THREE.WebGLRenderer) => void;
}) {
  const { gl } = useThree();
  useEffect(() => {
    gl.xr.enabled = true;
    onGlReady(gl);
  }, [gl, onGlReady]);
  return null;
}

export function SensoryStage3D({
  modoVisual,
  onExitAr,
  onExitVr,
  cameraPosition = [0, 4.2, 6.2],
  children
}: SensoryStage3DProps) {
  const { prefs } = useSensory();
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const xrSessionRef = useRef<XRSession | null>(null);

  const [arStatus, setArStatus] = useState<'idle' | 'xr-active' | 'camera-active' | 'fallback'>('idle');
  const [arNotice, setArNotice] = useState('');

  function stopCameraAndXr() {
    if (xrSessionRef.current) {
      void xrSessionRef.current.end().catch(() => {});
      xrSessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setArStatus('idle');
  }

  useEffect(() => {
    if (modoVisual !== 'webar') {
      stopCameraAndXr();
      setArNotice('');
      return;
    }

    let cancelled = false;
    async function initAr() {
      if (typeof navigator !== 'undefined' && 'mediaDevices' in navigator) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false
          });
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play().catch(() => {});
          }
          setArStatus('camera-active');
          setArNotice('Câmera AR ativa localmente.');
          return;
        } catch {
          if (!cancelled) {
            setArStatus('fallback');
            setArNotice('Câmera indisponível ou recusada. Usando Mesa 3D.');
          }
        }
      } else if (!cancelled) {
        setArStatus('fallback');
        setArNotice('Câmera indisponível neste aparelho. Usando Mesa 3D.');
      }
    }

    void initAr();
    return () => {
      cancelled = true;
      stopCameraAndXr();
    };
  }, [modoVisual]);

  async function handleStartWebXR() {
    if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr || !glRef.current) {
      return;
    }
    try {
      const supported = await navigator.xr.isSessionSupported('immersive-ar');
      if (!supported) {
        setArNotice('WebXR nativo indisponível; mantendo câmera AR local.');
        return;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      const session = await navigator.xr.requestSession('immersive-ar', {
        optionalFeatures: ['hit-test', 'local-floor', 'dom-overlay'],
        domOverlay: { root: document.body }
      });
      xrSessionRef.current = session;
      glRef.current.xr.setReferenceSpaceType('local');
      await glRef.current.xr.setSession(session);
      setArStatus('xr-active');
      setArNotice('WebXR espacial ativo.');
      session.addEventListener('end', () => {
        xrSessionRef.current = null;
        setArStatus('idle');
      });
    } catch {
      setArNotice('Mantendo câmera AR local.');
    }
  }

  const isCameraVisible = modoVisual === 'webar' && (arStatus === 'camera-active' || arStatus === 'xr-active');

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
    <div
      className="fixed inset-0 z-0 w-screen h-screen overflow-hidden"
      style={{ backgroundColor: isCameraVisible ? 'transparent' : stageBg }}
    >
      {modoVisual === 'webar' && (
        <video
          ref={videoRef}
          playsInline
          muted
          className={`fixed inset-0 w-full h-full object-cover z-0 ${
            arStatus === 'camera-active' ? 'block' : 'hidden'
          }`}
        />
      )}

      {modoVisual === 'webar' && (
        <div className="fixed top-2 right-3 sm:top-3 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto z-30 flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-2xl bg-cream/95 border-2 border-soft-border shadow-md">
          <span className="text-xs sm:text-sm font-bold text-ink">
            {arNotice || 'Modo WebAR'}
          </span>
          {arStatus === 'camera-active' && (
            <button
              type="button"
              onClick={handleStartWebXR}
              className="btn-pill bg-sky-pastel text-ink border-sky-pastel-b !min-h-[2.25rem] !py-0.5 !px-3 text-xs"
            >
              WebXR
            </button>
          )}
          {onExitAr && (
            <button
              type="button"
              onClick={() => {
                stopCameraAndXr();
                onExitAr();
              }}
              className="btn-pill bg-card text-ink border-soft-border !min-h-[2.25rem] !py-0.5 !px-3 text-xs"
            >
              Sair do AR
            </button>
          )}
        </div>
      )}

      {modoVisual === 'vr-box' && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-2xl bg-yellow/90 border-2 border-yellow-b shadow-md">
          <span className="text-xs sm:text-sm font-bold text-ink">
            Modo Binóculo VR (3 a 5 min)
          </span>
          {onExitVr && (
            <button
              type="button"
              onClick={onExitVr}
              className="btn-pill bg-cream text-ink border-soft-border !min-h-[2.25rem] !py-0.5 !px-3 text-xs"
            >
              Sair do Binóculo
            </button>
          )}
        </div>
      )}

      <div className={`relative z-10 w-full h-full ${modoVisual === 'vr-box' ? 'grid grid-cols-2 divide-x-4 divide-[#2D3138]' : ''}`}>
        <Canvas
          dpr={[1, 1.75]}
          shadows={!isCameraVisible}
          gl={{ alpha: true, antialias: true }}
          camera={{ position: cameraPosition, fov: 42 }}
          style={{ background: 'transparent' }}
        >
          <XrBridge onGlReady={(gl) => { glRef.current = gl; }} />
          {!isCameraVisible && <color attach="background" args={[stageBg]} />}
          <ambientLight intensity={0.85} />
          <directionalLight position={[5, 9, 6]} intensity={0.95} castShadow={!isCameraVisible} />
          {!isCameraVisible && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
              <planeGeometry args={[28, 22]} />
              <meshStandardMaterial color={tableColor} roughness={0.92} />
            </mesh>
          )}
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
