let cachedArSupport: boolean | null = null;
let pendingArCheck: Promise<boolean> | null = null;

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent ?? '';
  if (/(iPad|iPhone|iPod)/i.test(ua)) return true;
  const platform = navigator.platform ?? '';
  const maxTouchPoints = navigator.maxTouchPoints ?? 0;
  return platform === 'MacIntel' && maxTouchPoints > 1;
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent ?? '');
}

export function getCachedWebArSupport(): boolean | null {
  if (isIosDevice()) return false;
  return cachedArSupport;
}

export function shouldDefaultToWebAr(): boolean {
  return isAndroidDevice() && cachedArSupport === true;
}

export async function checkWebArSupport(): Promise<boolean> {
  if (isIosDevice()) {
    cachedArSupport = false;
    return false;
  }
  if (cachedArSupport !== null) {
    return cachedArSupport;
  }
  if (pendingArCheck) {
    return pendingArCheck;
  }
  pendingArCheck = (async () => {
    if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
      cachedArSupport = false;
      return false;
    }
    try {
      const supported = await navigator.xr.isSessionSupported('immersive-ar');
      cachedArSupport = Boolean(supported);
      return cachedArSupport;
    } catch {
      cachedArSupport = false;
      return false;
    } finally {
      pendingArCheck = null;
    }
  })();
  return pendingArCheck;
}
