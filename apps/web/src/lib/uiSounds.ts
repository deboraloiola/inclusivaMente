export type UiSoundId =
  | 'click'
  | 'clickSoft'
  | 'toggleOn'
  | 'toggleOff'
  | 'sliderTick'
  | 'hoverTick'
  | 'swap'
  | 'roundSuccess'
  | 'activitySuccess'
  | 'slotPlace'
  | 'keyTypeA'
  | 'keyTypeB';

const SOUND_URLS: Record<UiSoundId, string> = {
  click: '/audio/ui/clicks_01.wav',
  clickSoft: '/audio/ui/clicks_11.wav',
  toggleOn: '/audio/ui/toggles_01.wav',
  toggleOff: '/audio/ui/toggles_11.wav',
  sliderTick: '/audio/ui/ticks_hover_01.wav',
  hoverTick: '/audio/ui/ticks_hover_11.wav',
  swap: '/audio/ui/notifications_01.wav',
  roundSuccess: '/audio/ui/success_01.wav',
  activitySuccess: '/audio/ui/success_11.wav',
  slotPlace: '/audio/ui/pops_bubbles_01.wav',
  keyTypeA: '/audio/ui/keys_typing_01.wav',
  keyTypeB: '/audio/ui/keys_typing_11.wav'
};

const SOUND_GAIN_SCALE: Record<UiSoundId, number> = {
  click: 0.75,
  clickSoft: 0.65,
  toggleOn: 0.72,
  toggleOff: 0.72,
  sliderTick: 0.45,
  hoverTick: 0.35,
  swap: 0.8,
  roundSuccess: 0.78,
  activitySuccess: 0.82,
  slotPlace: 0.85,
  keyTypeA: 0.55,
  keyTypeB: 0.55
};

const LOW_SENSORY_SFX_FACTOR = 0.3;
const VOLUME_CURVE_EXPONENT = 2.3;
const SLIDER_THROTTLE_MS = 75;
const KEY_THROTTLE_MS = 35;

let currentVolEfeitos = 70;
let currentLowSensory = false;
let lastSliderAt = 0;
let lastSliderBucket = -1;
let lastKeyAt = 0;
let lastPlayedAt = 0;
let keyToggle = false;

const templateCache = new Map<UiSoundId, HTMLAudioElement>();

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function toPerceptualGain(percent: number): number {
  const normalized = clampPercent(percent) / 100;
  if (normalized <= 0) return 0;
  return Math.pow(normalized, VOLUME_CURVE_EXPONENT);
}

export function setUiSoundPreferences(volEfeitos: number, lowSensory: boolean): void {
  currentVolEfeitos = clampPercent(volEfeitos);
  currentLowSensory = Boolean(lowSensory);
}

export function resetSliderTickState(): void {
  lastSliderBucket = -1;
  lastSliderAt = 0;
}

function getTemplate(id: UiSoundId): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  let audio = templateCache.get(id);
  if (!audio) {
    audio = new Audio(SOUND_URLS[id]);
    audio.preload = 'auto';
    templateCache.set(id, audio);
  }
  return audio;
}

export function playUiSound(
  id: UiSoundId,
  override?: { volume?: number; lowSensory?: boolean }
): void {
  const vol = override?.volume ?? currentVolEfeitos;
  const lowSensory = override?.lowSensory ?? currentLowSensory;
  const gain = toPerceptualGain(vol);
  if (gain <= 0) return;

  const effectiveVolume = Math.min(
    1,
    gain * SOUND_GAIN_SCALE[id] * (lowSensory ? LOW_SENSORY_SFX_FACTOR : 1)
  );
  if (effectiveVolume <= 0) return;

  const template = getTemplate(id);
  if (!template) return;

  lastPlayedAt = Date.now();
  try {
    const instance = template.cloneNode(true) as HTMLAudioElement;
    instance.volume = effectiveVolume;
    const promise = instance.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {});
    }
  } catch {
    return;
  }
}

export function playGlobalUiClickSound(soft = false): void {
  if (currentVolEfeitos <= 0) return;
  if (Date.now() - lastPlayedAt < 70) return;
  playUiSound(soft ? 'clickSoft' : 'click');
}

export function playToggleSound(nextChecked: boolean): void {
  playUiSound(nextChecked ? 'toggleOn' : 'toggleOff');
}

export function playSliderTickSound(progress: number): void {
  if (currentLowSensory || currentVolEfeitos <= 0) return;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const bucket = Math.round(clamped * 10);
  const now = Date.now();
  if (bucket === lastSliderBucket || now - lastSliderAt < SLIDER_THROTTLE_MS) return;
  lastSliderBucket = bucket;
  lastSliderAt = now;
  playUiSound('sliderTick');
}

export function playKeyTypeSound(): void {
  if (currentVolEfeitos <= 0) return;
  const now = Date.now();
  if (now - lastKeyAt < KEY_THROTTLE_MS) return;
  lastKeyAt = now;
  keyToggle = !keyToggle;
  playUiSound(keyToggle ? 'keyTypeA' : 'keyTypeB');
}
