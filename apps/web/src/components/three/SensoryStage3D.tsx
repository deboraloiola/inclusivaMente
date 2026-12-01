import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import {
  createXRStore,
  useXR,
  useXRHitTest,
  useXRInputSourceEvent,
  XR,
  XRDomOverlay
} from '@react-three/xr';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';

interface SensoryStage3DProps {
  modoVisual: ModoSensorialVisual;
  onExitAr?: () => void;
  onArFallback?: (modo: 'mesa-3d' | 'webar', fallback: boolean) => void;
  onPlacedChange?: (placed: boolean) => void;
  canPlaceInAr?: boolean;
  arOverlay?: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  lockCamera?: boolean;
  children: React.ReactNode;
}

interface XrWorldProps {
  isWebArMode: boolean;
  canPlaceInAr: boolean;
  arScale: number;
  anchorMatrix: THREE.Matrix4 | null;
  onAnchor: (matrix: THREE.Matrix4) => void;
  onSurfaceDetected: (detected: boolean) => void;
  stageBg: string;
  tableColor: string;
  lockCamera: boolean;
  cameraTarget: [number, number, number];
  children: React.ReactNode;
}

function StereoRenderPass() {
  const { gl, scene, camera, size } = useThree();
  const stereoRef = useRef<THREE.StereoCamera>(new THREE.StereoCamera());

  useEffect(() => {
    stereoRef.current.eyeSep = 0.06;
    stereoRef.current.aspect = 0.5;
    return () => {
      gl.setScissorTest(false);
      gl.setViewport(0, 0, size.width, size.height);
      gl.setScissor(0, 0, size.width, size.height);
    };
  }, [gl, size.width, size.height]);

  useFrame(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const stereo = stereoRef.current;
    stereo.eyeSep = 0.06;
    stereo.aspect = 0.5;
    camera.updateMatrixWorld();
    stereo.update(camera);

    const halfWidth = size.width / 2;
    const height = size.height;

    gl.setScissorTest(true);

    gl.setScissor(0, 0, halfWidth, height);
    gl.setViewport(0, 0, halfWidth, height);
    gl.render(scene, stereo.cameraL);

    gl.setScissor(halfWidth, 0, halfWidth, height);
    gl.setViewport(halfWidth, 0, halfWidth, height);
    gl.render(scene, stereo.cameraR);

    gl.setScissorTest(false);
  }, 1);

  return null;
}

function XrWorld({
  isWebArMode,
  canPlaceInAr,
  arScale,
  anchorMatrix,
  onAnchor,
  onSurfaceDetected,
  stageBg,
  tableColor,
  lockCamera,
  cameraTarget,
  children
}: XrWorldProps) {
  const session = useXR((state) => state.session);
  const isInXr = Boolean(session);

  const reticleRef = useRef<THREE.Group>(null);
  const anchorGroupRef = useRef<THREE.Group>(null);
  const lastHitMatrixRef = useRef<THREE.Matrix4>(new THREE.Matrix4());
  const hasHitRef = useRef(false);
  const tempMatrix = useMemo(() => new THREE.Matrix4(), []);

  useEffect(() => {
    if (!anchorGroupRef.current) return;
    if (anchorMatrix) {
      anchorGroupRef.current.matrixAutoUpdate = false;
      anchorGroupRef.current.matrix.copy(anchorMatrix);
      anchorGroupRef.current.matrixWorldNeedsUpdate = true;
    } else {
      anchorGroupRef.current.matrixAutoUpdate = true;
      anchorGroupRef.current.position.set(0, 0, 0);
      anchorGroupRef.current.rotation.set(0, 0, 0);
      anchorGroupRef.current.scale.set(1, 1, 1);
    }
  }, [anchorMatrix]);

  useXRHitTest(
    (results, getWorldMatrix) => {
      if (!isInXr || anchorMatrix || !reticleRef.current) return;
      if (results.length > 0 && getWorldMatrix(tempMatrix, results[0])) {
        lastHitMatrixRef.current.copy(tempMatrix);
        if (!hasHitRef.current) {
          hasHitRef.current = true;
          onSurfaceDetected(true);
        }
        reticleRef.current.visible = true;
        reticleRef.current.matrixAutoUpdate = false;
        reticleRef.current.matrix.copy(tempMatrix);
        reticleRef.current.matrixWorldNeedsUpdate = true;
      } else {
        if (hasHitRef.current) {
          hasHitRef.current = false;
          onSurfaceDetected(false);
        }
        reticleRef.current.visible = false;
      }
    },
    'viewer',
    'plane'
  );

  useXRInputSourceEvent(
    'all',
    'select',
    () => {
      if (!isInXr || anchorMatrix || !hasHitRef.current || !canPlaceInAr) return;
      onAnchor(lastHitMatrixRef.current.clone());
    },
    [isInXr, anchorMatrix, canPlaceInAr, onAnchor]
  );

  const showVirtualTable = !isInXr;
  const showChildren = !isWebArMode || !isInXr || Boolean(anchorMatrix);

  return (
    <>
      {showVirtualTable && <color attach="background" args={[stageBg]} />}
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 9, 6]} intensity={0.95} castShadow={showVirtualTable} />

      {showVirtualTable && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <planeGeometry args={[28, 22]} />
          <meshStandardMaterial color={tableColor} roughness={0.92} />
        </mesh>
      )}

      {isInXr && !anchorMatrix && (
        <group ref={reticleRef} visible={false}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
            <ringGeometry args={[0.075, 0.086, 48]} />
            <meshBasicMaterial color="#4EC58E" transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
            <circleGeometry args={[0.012, 24]} />
            <meshBasicMaterial color="#4EC58E" transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      )}

      {showChildren && (
        <group ref={anchorGroupRef}>
          <group scale={isInXr ? arScale : 1}>
            {children}
          </group>
        </group>
      )}

      {!isInXr && (
        <OrbitControls
          makeDefault
          target={cameraTarget}
          enableRotate={!lockCamera}
          enableZoom={!lockCamera}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={3.5}
          maxDistance={12}
          maxPolarAngle={Math.PI / 2.15}
        />
      )}
    </>
  );
}

export function SensoryStage3D({
  modoVisual,
  onExitAr,
  onArFallback,
  onPlacedChange,
  canPlaceInAr = true,
  arOverlay,
  cameraPosition = [0, 4.2, 6.2],
  cameraTarget = [0, 0, 0],
  lockCamera = false,
  children
}: SensoryStage3DProps) {
  const { prefs } = useSensory();
  const xrStore = useMemo(
    () =>
      createXRStore({
        hitTest: true,
        domOverlay: true,
        offerSession: false
      }),
    []
  );

  const [xrSupported, setXrSupported] = useState(false);
  const [inXrSession, setInXrSession] = useState(false);
  const [surfaceDetected, setSurfaceDetected] = useState(false);
  const [anchorMatrix, setAnchorMatrix] = useState<THREE.Matrix4 | null>(null);
  const [fallbackToast, setFallbackToast] = useState<string | null>(null);
  const [arScale, setArScale] = useState(0.14);
  const [vrBoxMode, setVrBoxMode] = useState(false);

  function adjustArScale(delta: number) {
    setArScale((prev) => Number(Math.min(0.28, Math.max(0.07, prev + delta)).toFixed(2)));
  }

  function handleRepositionAr() {
    setAnchorMatrix(null);
    setSurfaceDetected(false);
    onPlacedChange?.(false);
  }

  useEffect(() => {
    if (inXrSession) {
      setVrBoxMode(false);
    }
  }, [inXrSession]);

  function notifyArFallback(modo: 'mesa-3d' | 'webar', fallback: boolean, showToast: boolean) {
    onArFallback?.(modo, fallback);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent<{ modo: 'mesa-3d' | 'webar'; fallback: boolean }>(
          'inclusivamente:ar-fallback',
          { detail: { modo, fallback } }
        )
      );
    }
    if (showToast) {
      setFallbackToast('Acesso à câmera não autorizado. Continuando no modo 3D interativo.');
    }
  }

  useEffect(() => {
    if (!fallbackToast) return;
    const timer = window.setTimeout(() => setFallbackToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [fallbackToast]);

  useEffect(() => {
    const unsubscribe = xrStore.subscribe((state) => {
      const active = Boolean(state.session);
      setInXrSession(active);
      if (!active) {
        setAnchorMatrix(null);
        setSurfaceDetected(false);
        if (modoVisual === 'webar') {
          onPlacedChange?.(false);
        }
      }
    });
    return () => {
      unsubscribe();
      xrStore.destroy();
    };
  }, [xrStore, modoVisual, onPlacedChange]);

  useEffect(() => {
    if (modoVisual !== 'webar') {
      if (xrStore.getState().session) {
        void xrStore.getState().session?.end().catch(() => {});
      }
      setAnchorMatrix(null);
      setSurfaceDetected(false);
      onPlacedChange?.(true);
      return;
    }

    onPlacedChange?.(false);
    let cancelled = false;

    async function checkSupport() {
      if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
        if (!cancelled) {
          setXrSupported(false);
          onPlacedChange?.(true);
          notifyArFallback('mesa-3d', true, true);
        }
        return;
      }
      try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!cancelled) {
          setXrSupported(supported);
          if (!supported) {
            onPlacedChange?.(true);
            notifyArFallback('mesa-3d', true, true);
          }
        }
      } catch {
        if (!cancelled) {
          setXrSupported(false);
          onPlacedChange?.(true);
          notifyArFallback('mesa-3d', true, true);
        }
      }
    }

    void checkSupport();
    return () => {
      cancelled = true;
    };
  }, [modoVisual, xrStore, onPlacedChange]);

  async function handleEnterAr() {
    if (!xrSupported) {
      notifyArFallback('mesa-3d', true, true);
      onExitAr?.();
      return;
    }
    try {
      setAnchorMatrix(null);
      setSurfaceDetected(false);
      await xrStore.enterAR();
      notifyArFallback('webar', false, false);
    } catch {
      notifyArFallback('mesa-3d', true, true);
      onExitAr?.();
    }
  }

  function handleExitXr() {
    const activeSession = xrStore.getState().session;
    if (activeSession) {
      void activeSession.end().catch(() => {});
    }
    onExitAr?.();
  }

  const isGradientGlow = prefs.temaVisual === 'gradient-glow';

  const stageBg = prefs.highContrast
    ? isGradientGlow
      ? '#120624'
      : '#242A33'
    : prefs.lowSensory
    ? isGradientGlow
      ? '#2E1E4A'
      : '#ECE8E0'
    : prefs.temaVisual === 'cartoon'
    ? '#B7D9F2'
    : prefs.temaVisual === 'flat'
    ? '#C2F0FF'
    : isGradientGlow
    ? '#290855'
    : '#F2EDE4';

  const tableColor = prefs.highContrast
    ? isGradientGlow
      ? '#241042'
      : '#333C4A'
    : prefs.lowSensory
    ? isGradientGlow
      ? '#3D2B5C'
      : '#DED8CE'
    : prefs.temaVisual === 'cartoon'
    ? '#FAF4E6'
    : prefs.temaVisual === 'flat'
    ? '#C3DE98'
    : isGradientGlow
    ? '#3E1778'
    : '#E5DDD0';

  return (
    <div
      className="fixed inset-0 z-0 w-screen h-screen overflow-hidden"
      style={{ backgroundColor: inXrSession ? 'transparent' : stageBg }}
    >
      {fallbackToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-40 max-w-md w-[92vw] px-4 py-3 rounded-2xl bg-cream text-ink border-2 border-soft-border shadow-lg text-sm font-bold text-center pointer-events-auto"
        >
          {fallbackToast}
        </div>
      )}

      {modoVisual === 'webar' && xrSupported && !inXrSession && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-auto">
          <div className="card-tactile bg-cream p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
            <h2 className="text-xl font-extrabold m-0">Ativar câmera AR</h2>
            <p className="text-sm text-ink-muted m-0">
              Aponte para a mesa para reconhecer a superfície e posicionar os objetos.
            </p>
            <button
              type="button"
              onClick={handleEnterAr}
              className="btn-pill w-full bg-mint-active text-ink border-mint-active-b text-base"
            >
              Abrir AR na mesa →
            </button>
          </div>
        </div>
      )}

      {!inXrSession && (
        <button
          type="button"
          aria-pressed={vrBoxMode}
          onClick={() => setVrBoxMode((prev) => !prev)}
          className={`fixed top-[4.25rem] right-3 sm:top-[4.5rem] sm:right-4 z-30 pointer-events-auto btn-pill !min-h-[2.4rem] !py-1 !px-3.5 text-xs sm:text-sm shadow-sm ${
            vrBoxMode
              ? 'bg-mint-active text-ink border-mint-active-b'
              : 'bg-cream text-ink border-soft-border'
          }`}
        >
          {vrBoxMode ? 'Sair do VR' : 'VR Box'}
        </button>
      )}

      {vrBoxMode && !inXrSession && (
        <div
          aria-hidden="true"
          className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-soft-border/80 z-20 pointer-events-none"
        />
      )}

      <div className="relative z-10 w-full h-full">
        <Canvas
          dpr={[1, 1.75]}
          shadows={!inXrSession}
          gl={{ alpha: true, antialias: true }}
          camera={{ position: cameraPosition, fov: 42 }}
          style={{ background: 'transparent' }}
        >
          <XR store={xrStore}>
            <XrWorld
              isWebArMode={modoVisual === 'webar'}
              canPlaceInAr={canPlaceInAr}
              arScale={arScale}
              anchorMatrix={anchorMatrix}
              onAnchor={(matrix) => {
                setAnchorMatrix(matrix);
                onPlacedChange?.(true);
              }}
              onSurfaceDetected={setSurfaceDetected}
              stageBg={stageBg}
              tableColor={tableColor}
              lockCamera={lockCamera}
              cameraTarget={cameraTarget}
            >
              {children}
            </XrWorld>

            {vrBoxMode && !inXrSession && <StereoRenderPass />}

            <XRDomOverlay className="fixed inset-0 pointer-events-none flex flex-col justify-between p-4">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExitXr();
                  }}
                  className="btn-pill pointer-events-auto bg-cream text-ink border-soft-border shadow-md"
                >
                  ← Sair
                </button>

                {anchorMatrix && (
                  <div
                    className="flex flex-wrap items-center justify-end gap-1.5 pointer-events-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label="Diminuir escala"
                      disabled={arScale <= 0.07}
                      onClick={(e) => {
                        e.stopPropagation();
                        adjustArScale(-0.03);
                      }}
                      className="btn-pill bg-cream text-ink border-soft-border shadow-md !min-h-[2.5rem] !min-w-[2.5rem] !py-1 !px-3 text-base disabled:opacity-50"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      aria-label="Aumentar escala"
                      disabled={arScale >= 0.28}
                      onClick={(e) => {
                        e.stopPropagation();
                        adjustArScale(0.03);
                      }}
                      className="btn-pill bg-cream text-ink border-soft-border shadow-md !min-h-[2.5rem] !min-w-[2.5rem] !py-1 !px-3 text-base disabled:opacity-50"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRepositionAr();
                      }}
                      className="btn-pill bg-cream text-ink border-soft-border shadow-md !min-h-[2.5rem] !py-1 !px-3.5 text-xs sm:text-sm"
                    >
                      Reposicionar
                    </button>
                  </div>
                )}
              </div>

              {!anchorMatrix && surfaceDetected && (
                <div className="self-center mb-10 px-5 py-2.5 rounded-full bg-cream border-2 border-soft-border shadow-lg">
                  <span className="text-sm sm:text-base font-extrabold text-ink">
                    Toque para colocar o objeto
                  </span>
                </div>
              )}

              {anchorMatrix && arOverlay && (
                <div
                  className="pointer-events-auto w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  {arOverlay}
                </div>
              )}
            </XRDomOverlay>
          </XR>
        </Canvas>
      </div>
    </div>
  );
}
