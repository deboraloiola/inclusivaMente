export interface SpeakTextOptions {
  volume?: number;
  ritmo?: 'padrao' | 'lento';
}

export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeech(): void {
  if (!isTtsSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    return;
  }
}

export function speakText(text: string, options?: SpeakTextOptions): void {
  const cleaned = text.trim();
  if (!cleaned || !isTtsSupported()) return;

  const rawVolume = options?.volume ?? 85;
  const volume = Math.min(1, Math.max(0, rawVolume / 100));
  if (volume === 0) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'pt-BR';
    utterance.volume = volume;
    utterance.rate = options?.ritmo === 'lento' ? 0.75 : 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch {
    return;
  }
}
