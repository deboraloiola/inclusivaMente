import * as THREE from 'three';

const snapshotCache = new Map<string, string>();
let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedScene: THREE.Scene | null = null;
let sharedCamera: THREE.PerspectiveCamera | null = null;

function ensureOffscreenRenderer() {
  if (sharedRenderer && sharedScene && sharedCamera) {
    return { renderer: sharedRenderer, scene: sharedScene, camera: sharedCamera };
  }

  const width = 160;
  const height = 220;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(2);
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const ambient = new THREE.AmbientLight('#FAF7F2', 0.95);
  scene.add(ambient);
  const directional = new THREE.DirectionalLight('#FAF7F2', 1.05);
  directional.position.set(5, 9, 6);
  scene.add(directional);

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 20);
  camera.position.set(0, 1.55, 4.35);
  camera.lookAt(0, 1.08, 0);

  sharedRenderer = renderer;
  sharedScene = scene;
  sharedCamera = camera;
  return { renderer, scene, camera };
}

export function renderCylinderCardSnapshot(height: number, color: string): string | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  const key = `${height.toFixed(2)}:${color}`;
  const cached = snapshotCache.get(key);
  if (cached) return cached;

  try {
    const { renderer, scene, camera } = ensureOffscreenRenderer();
    const geometry = new THREE.CylinderGeometry(0.36, 0.36, height, 28);
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.45
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, height / 2, 0);

    scene.add(mesh);
    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();

    snapshotCache.set(key, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}
