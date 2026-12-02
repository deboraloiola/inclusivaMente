import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import {
  useXR,
  useXRHitTest,
  useXRInputSourceEvent,
  XR
} from '@react-three/xr';
import * as THREE from 'three';
import type { ModoSensorialVisual } from '@inclusivamente/shared';
import { useSensory } from '../../context/SensoryContext';
import {
  endSharedAr,
  getArVeilOpaque,
  getSharedAnchorMatrix,
  getSharedArScale,
  getSharedXrStore,
  isSharedArExiting,
  runSmoothArExit,
  setArVeilOpaque,
  setSharedAnchorMatrix,
  setSharedArScale,
  subscribeArVeil
} from '../../lib/xrSession';

const AR_DRAW_GRID_ASPECT = 970 / 579;
const AR_DRAW_GRID_LOCAL_WIDTH = 5.4;
const AR_DRAW_GRID_LOCAL_HEIGHT = AR_DRAW_GRID_LOCAL_WIDTH / AR_DRAW_GRID_ASPECT;

function useArPlaneTexture(url: string, enabled: boolean): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!enabled) {
      setTexture(null);
      return;
    }
    let cancelled = false;
    let loadedTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        loadedTexture = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!cancelled) setTexture(null);
      }
    );
    return () => {
      cancelled = true;
      if (loadedTexture) {
        loadedTexture.dispose();
      }
    };
  }, [url, enabled]);

  return texture;
}

interface SensoryStage3DProps {
  modoVisual: ModoSensorialVisual;
  onExitAr?: () => void;
  onArFallback?: (modo: 'mesa-3d' | 'webar', fallback: boolean) => void;
  onPlacedChange?: (placed: boolean) => void;
  canPlaceInAr?: boolean;
  arReticleVariant?: 'ring' | 'draw-grid';
  arTopOverlay?: React.ReactNode;
  arOverlay?: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  lockCamera?: boolean;
  children: React.ReactNode;
}

interface XrWorldProps {
  isWebArMode: boolean;
  canPlaceInAr: boolean;
  arReticleVariant: 'ring' | 'draw-grid';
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

function XrWorld({
  isWebArMode,
  canPlaceInAr,
  arReticleVariant,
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
  const useDrawGrid = arReticleVariant === 'draw-grid';
  const touchGridTexture = useArPlaneTexture(
    '/images/ui/AR_DRAW_GRID_TOUCH_WARNING.png',
    isWebArMode && useDrawGrid
  );
  const placeGridTexture = useArPlaneTexture(
    '/images/ui/AR_DRAW_GRID_NO_TEXT.png',
    isWebArMode && useDrawGrid
  );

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
          {useDrawGrid && touchGridTexture ? (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
              <planeGeometry
                args={[
                  AR_DRAW_GRID_LOCAL_WIDTH * arScale,
                  AR_DRAW_GRID_LOCAL_HEIGHT * arScale
                ]}
              />
              <meshBasicMaterial
                map={touchGridTexture}
                transparent
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ) : (
            <>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
                <ringGeometry args={[0.075, 0.086, 48]} />
                <meshBasicMaterial color="#4EC58E" transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
                <circleGeometry args={[0.012, 24]} />
                <meshBasicMaterial color="#4EC58E" transparent opacity={0.75} side={THREE.DoubleSide} depthWrite={false} />
              </mesh>
            </>
          )}
        </group>
      )}

      {showChildren && (
        <group ref={anchorGroupRef}>
          <group scale={isInXr ? arScale : 1}>
            {isInXr && Boolean(anchorMatrix) && useDrawGrid && placeGridTexture && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
                <planeGeometry args={[AR_DRAW_GRID_LOCAL_WIDTH, AR_DRAW_GRID_LOCAL_HEIGHT]} />
                <meshBasicMaterial
                  map={placeGridTexture}
                  transparent
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}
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
          maxDistance={32}
          maxPolarAngle={Math.PI / 2.15}
        />
      )}
    </>
  );
}

function XrAutoEnter({
  enabled,
  onAttempt
}: {
  enabled: boolean;
  onAttempt: () => void;
}) {
  const attemptedRef = useRef(false);

  useEffect(() => {
    if (!enabled || attemptedRef.current || isSharedArExiting()) return;
    attemptedRef.current = true;
    onAttempt();
  }, [enabled, onAttempt]);

  return null;
}

export function SensoryStage3D({
  modoVisual,
  onExitAr,
  onArFallback,
  onPlacedChange,
  canPlaceInAr = true,
  arReticleVariant = 'draw-grid',
  arTopOverlay,
  arOverlay,
  cameraPosition = [0, 4.2, 6.2],
  cameraTarget = [0, 0, 0],
  lockCamera = false,
  children
}: SensoryStage3DProps) {
  const { prefs } = useSensory();
  const xrStore = useMemo(() => getSharedXrStore(), []);

  const [xrSupported, setXrSupported] = useState(() => Boolean(xrStore.getState().session));
  const [checkingSupport, setCheckingSupport] = useState(
    () => modoVisual === 'webar' && !xrStore.getState().session
  );
  const [inXrSession, setInXrSession] = useState(() => Boolean(xrStore.getState().session));
  const [needsManualArTap, setNeedsManualArTap] = useState(false);
  const [surfaceDetected, setSurfaceDetected] = useState(false);
  const [anchorMatrix, setAnchorMatrix] = useState<THREE.Matrix4 | null>(() =>
    xrStore.getState().session ? getSharedAnchorMatrix() : null
  );
  const [fallbackToast, setFallbackToast] = useState<string | null>(null);
  const [arScale, setArScale] = useState(() => getSharedArScale());
  const [veilOpaque, setVeilOpaque] = useState(() => getArVeilOpaque());
  const [isExiting, setIsExiting] = useState(() => isSharedArExiting());
  const domOverlayRoot = xrStore.getState().domOverlayRoot ?? null;

  useEffect(() => {
    setVeilOpaque(getArVeilOpaque());
    return subscribeArVeil(setVeilOpaque);
  }, []);

  function adjustArScale(delta: number) {
    setArScale((prev) => {
      const next = Number(Math.min(0.28, Math.max(0.07, prev + delta)).toFixed(2));
      setSharedArScale(next);
      return next;
    });
  }

  const notifyArFallback = useCallback(
    (modo: 'mesa-3d' | 'webar', fallback: boolean, showToast: boolean) => {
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
    },
    [onArFallback]
  );

  useEffect(() => {
    if (!fallbackToast) return;
    const timer = window.setTimeout(() => setFallbackToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [fallbackToast]);

  useEffect(() => {
    const syncCurrent = () => {
      const active = Boolean(xrStore.getState().session);
      setInXrSession(active);
      if (active) {
        setNeedsManualArTap(false);
        const existingAnchor = getSharedAnchorMatrix();
        if (existingAnchor) {
          setAnchorMatrix(existingAnchor);
          onPlacedChange?.(true);
        }
      }
    };
    syncCurrent();

    const unsubscribe = xrStore.subscribe((state) => {
      const active = Boolean(state.session);
      setInXrSession(active);
      if (active) {
        setNeedsManualArTap(false);
      } else {
        setSharedAnchorMatrix(null);
        setAnchorMatrix(null);
        setSurfaceDetected(false);
        if (modoVisual === 'webar') {
          onPlacedChange?.(false);
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [xrStore, modoVisual, onPlacedChange]);

  useEffect(() => {
    if (modoVisual !== 'webar') {
      endSharedAr();
      setAnchorMatrix(null);
      setSurfaceDetected(false);
      setCheckingSupport(false);
      setNeedsManualArTap(false);
      onPlacedChange?.(true);
      return;
    }

    if (xrStore.getState().session) {
      setXrSupported(true);
      setCheckingSupport(false);
      setNeedsManualArTap(false);
      const existingAnchor = getSharedAnchorMatrix();
      setAnchorMatrix(existingAnchor);
      onPlacedChange?.(Boolean(existingAnchor));
      return;
    }

    onPlacedChange?.(false);
    setCheckingSupport(true);
    let cancelled = false;

    async function checkSupport() {
      if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
        if (!cancelled) {
          setXrSupported(false);
          setCheckingSupport(false);
          onPlacedChange?.(true);
          notifyArFallback('mesa-3d', true, true);
        }
        return;
      }
      try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!cancelled) {
          setXrSupported(supported);
          setCheckingSupport(false);
          if (!supported) {
            onPlacedChange?.(true);
            notifyArFallback('mesa-3d', true, true);
          }
        }
      } catch {
        if (!cancelled) {
          setXrSupported(false);
          setCheckingSupport(false);
          onPlacedChange?.(true);
          notifyArFallback('mesa-3d', true, true);
        }
      }
    }

    void checkSupport();
    return () => {
      cancelled = true;
    };
  }, [modoVisual, xrStore, onPlacedChange, notifyArFallback]);

  const handleAutoEnterAr = useCallback(() => {
    if (xrStore.getState().session || isSharedArExiting()) return;
    setNeedsManualArTap(false);
    setArVeilOpaque(true);
    void xrStore
      .enterAR()
      .then(() => {
        notifyArFallback('webar', false, false);
        window.setTimeout(() => {
          if (!isSharedArExiting()) {
            setArVeilOpaque(false);
          }
        }, 560);
      })
      .catch(() => {
        if (!isSharedArExiting()) {
          setArVeilOpaque(false);
          setNeedsManualArTap(true);
        }
      });
  }, [xrStore, notifyArFallback]);

  async function handleEnterAr() {
    if (isSharedArExiting()) return;
    if (!xrSupported) {
      notifyArFallback('mesa-3d', true, true);
      return;
    }
    try {
      setSharedAnchorMatrix(null);
      setAnchorMatrix(null);
      setSurfaceDetected(false);
      setNeedsManualArTap(false);
      setArVeilOpaque(true);
      await xrStore.enterAR();
      notifyArFallback('webar', false, false);
      window.setTimeout(() => {
        if (!isSharedArExiting()) {
          setArVeilOpaque(false);
        }
      }, 560);
    } catch {
      setArVeilOpaque(false);
      notifyArFallback('mesa-3d', true, true);
    }
  }

  function handleExitXr() {
    setIsExiting(true);
    void runSmoothArExit(() => {
      onExitAr?.();
    });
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

      {modoVisual === 'webar' && !inXrSession && !isExiting && (checkingSupport || xrSupported) && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
          style={{ backgroundColor: needsManualArTap ? stageBg : '#16181D' }}
        >
          {needsManualArTap && (
            <>
              <button
                type="button"
                onClick={handleExitXr}
                className="fixed top-4 left-4 z-50 btn-pill pointer-events-auto bg-cream text-ink border-soft-border shadow-md"
              >
                ← Sair
              </button>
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
            </>
          )}
        </div>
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
            <XrAutoEnter
              enabled={
                modoVisual === 'webar' &&
                xrSupported &&
                !inXrSession &&
                !needsManualArTap &&
                !isExiting
              }
              onAttempt={handleAutoEnterAr}
            />
            <XrWorld
              isWebArMode={modoVisual === 'webar'}
              canPlaceInAr={canPlaceInAr}
              arReticleVariant={arReticleVariant}
              arScale={arScale}
              anchorMatrix={anchorMatrix}
              onAnchor={(matrix) => {
                setSharedAnchorMatrix(matrix);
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
          </XR>
        </Canvas>
      </div>

      {inXrSession &&
        domOverlayRoot &&
        createPortal(
          <div className="fixed inset-0 z-50 pointer-events-none flex flex-col justify-between">
            <div className="relative z-50 space-y-2.5 px-4 pt-4">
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
                  </div>
                )}
              </div>

              {anchorMatrix && arTopOverlay && (
                <div
                  className="pointer-events-auto w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  {arTopOverlay}
                </div>
              )}
            </div>

            {!anchorMatrix && surfaceDetected && arReticleVariant !== 'draw-grid' && (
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

            <div
              aria-hidden="true"
              className={`fixed inset-0 z-[120] bg-[#16181D] pointer-events-none transition-opacity duration-300 ease-out ${
                veilOpaque ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </div>,
          domOverlayRoot
        )}
    </div>
  );
}
