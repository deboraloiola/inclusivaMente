const BG_MUSIC_SRC = '/audio/bg_music_track4.wav';
const LOW_SENSORY_MUSIC_FACTOR = 0.35;
const VOLUME_CURVE_EXPONENT = 2.3;

let audioElement: HTMLAudioElement | null = null;
let targetVolume = 0;
let pendingUnlock = false;

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function toPerceptualGain(percent: number): number {
  const normalized = clampPercent(percent) / 100;
  if (normalized <= 0) return 0;
  return Math.pow(normalized, VOLUME_CURVE_EXPONENT);
}

declare global {
  interface Window {
    __inclusivamenteBgAudio?: HTMLAudioElement;
  }
}

function getOrCreateAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!audioElement) {
    if (window.__inclusivamenteBgAudio instanceof HTMLAudioElement) {
      audioElement = window.__inclusivamenteBgAudio;
    } else {
      const audio = new Audio(BG_MUSIC_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audioElement = audio;
      window.__inclusivamenteBgAudio = audio;
    }
  }
  return audioElement;
}

function detachUnlockListeners(): void {
  if (!pendingUnlock || typeof window === 'undefined') return;
  pendingUnlock = false;
  window.removeEventListener('pointerdown', handleUserUnlock);
  window.removeEventListener('touchstart', handleUserUnlock);
  window.removeEventListener('keydown', handleUserUnlock);
}

function handleUserUnlock(): void {
  detachUnlockListeners();
  if (targetVolume <= 0) return;
  const audio = getOrCreateAudio();
  if (!audio) return;
  audio.volume = targetVolume;
  void audio.play().catch(() => {});
}

function attachUnlockListeners(): void {
  if (pendingUnlock || typeof window === 'undefined') return;
  pendingUnlock = true;
  window.addEventListener('pointerdown', handleUserUnlock, { once: true });
  window.addEventListener('touchstart', handleUserUnlock, { once: true });
  window.addEventListener('keydown', handleUserUnlock, { once: true });
}

export function syncBackgroundMusic(volMusica: number, lowSensory: boolean): void {
  const gain = toPerceptualGain(volMusica);
  const effectiveVolume = gain * (lowSensory ? LOW_SENSORY_MUSIC_FACTOR : 1);
  targetVolume = effectiveVolume;

  if (effectiveVolume <= 0) {
    detachUnlockListeners();
    if (audioElement) {
      audioElement.volume = 0;
      audioElement.pause();
    }
    return;
  }

  const audio = getOrCreateAudio();
  if (!audio) return;

  audio.volume = effectiveVolume;
  if (audio.paused) {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        attachUnlockListeners();
      });
    }
  }
}

export function stopBackgroundMusic(): void {
  targetVolume = 0;
  detachUnlockListeners();
  if (audioElement) {
    audioElement.pause();
    audioElement.currentTime = 0;
  }
}
