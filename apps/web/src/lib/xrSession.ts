import { createXRStore } from '@react-three/xr';
import type * as THREE from 'three';

type SharedXrStore = ReturnType<typeof createXRStore>;

let sharedStore: SharedXrStore | null = null;
let sharedAnchorMatrix: THREE.Matrix4 | null = null;
let sharedArScale = 0.14;

export function getSharedXrStore(): SharedXrStore {
  if (!sharedStore) {
    sharedStore = createXRStore({
      hitTest: true,
      domOverlay: true,
      offerSession: false
    });
  }
  return sharedStore;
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

export function endSharedAr(): void {
  sharedAnchorMatrix = null;
  if (!sharedStore) return;
  const activeSession = sharedStore.getState().session;
  if (activeSession) {
    void activeSession.end().catch(() => {});
  }
}
