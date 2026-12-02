export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(nav.standalone)
  );
}

export function canPromptPwaInstall(): boolean {
  if (typeof window === 'undefined') return false;
  if (isStandalonePwa()) return false;
  return Boolean(window.__deferredInstallPrompt);
}

export async function triggerPwaInstall(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const deferred = window.__deferredInstallPrompt;
  if (!deferred) return false;
  try {
    await deferred.prompt();
    const choice = await deferred.userChoice;
    window.__deferredInstallPrompt = null;
    window.dispatchEvent(new CustomEvent('inclusivamente:pwa-installed'));
    return choice.outcome === 'accepted';
  } catch {
    return false;
  }
}
