import { createXRStore } from '@react-three/xr';
import type * as THREE from 'three';

type SharedXrStore = ReturnType<typeof createXRStore>;
type VeilListener = (opaque: boolean) => void;

let sharedStore: SharedXrStore | null = null;
let sharedAnchorMatrix: THREE.Matrix4 | null = null;
let sharedArScale = 0.14;
let veilOpaque = false;
let exitingAr = false;
let exitingPromise: Promise<void> | null = null;
const veilListeners = new Set<VeilListener>();

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function getSharedXrStore(): SharedXrStore {
  if (!sharedStore) {
    sharedStore = createXRStore({
      hitTest: true,
      domOverlay: true,
      offerSession: false,
      emulate: false
    });
  }
  return sharedStore;
}

export function isSharedArActive(): boolean {
  return Boolean(sharedStore?.getState().session);
}

export function isSharedArExiting(): boolean {
  return exitingAr;
}

export function getSharedAnchorMatrix(): THREE.Matrix4 | null {
  return sharedAnchorMatrix ? sharedAnchorMatrix.clone() : null;
}

export function setSharedAnchorMatrix(matrix: THREE.Matrix4 | null): void {
  sharedAnchorMatrix = matrix ? matrix.clone() : null;
}

export function getSharedArScale(): number {
  return sharedArScale;
}

export function setSharedArScale(scale: number): void {
  sharedArScale = scale;
}

export function getArVeilOpaque(): boolean {
  return veilOpaque;
}

export function setArVeilOpaque(opaque: boolean): void {
  if (veilOpaque === opaque) return;
  veilOpaque = opaque;
  veilListeners.forEach((listener) => listener(opaque));
}

export function subscribeArVeil(listener: VeilListener): () => void {
  veilListeners.add(listener);
  return () => {
    veilListeners.delete(listener);
  };
}

export async function endSharedArAsync(): Promise<void> {
  sharedAnchorMatrix = null;
  if (!sharedStore) return;
  const activeSession = sharedStore.getState().session;
  if (activeSession) {
    try {
      await activeSession.end();
    } catch {
    }
  }
}

export function endSharedAr(): void {
  void endSharedArAsync();
}

export async function runSmoothArExit(onAfterEnd: () => void): Promise<void> {
  if (exitingPromise) {
    await exitingPromise;
    return;
  }

  const run = async () => {
    if (!isSharedArActive()) {
      onAfterEnd();
      return;
    }

    exitingAr = true;
    setArVeilOpaque(true);
    await waitMs(300);
    await endSharedArAsync();
    onAfterEnd();
    await waitMs(220);
    setArVeilOpaque(false);
    exitingAr = false;
  };

  exitingPromise = run().finally(() => {
    exitingPromise = null;
  });
  await exitingPromise;
}
