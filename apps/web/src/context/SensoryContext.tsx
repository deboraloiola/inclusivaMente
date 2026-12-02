import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PREFERENCIAS, type PreferenciaSensorialInput } from '@inclusivamente/shared';
import { api } from '../lib/api';
import { syncBackgroundMusic } from '../lib/bgMusic';
import {
  playGlobalUiClickSound,
  playKeyTypeSound,
  setUiSoundPreferences
} from '../lib/uiSounds';
import { CartoonBackdrop } from '../components/cartoon/CartoonCanvas';
import { FlatBackdrop } from '../components/flat/FlatThemeAssets';
import { GradientGlowBackdrop } from '../components/glow/GradientGlowAssets';

const STORAGE_KEY = 'inclusivamente_sensory_prefs';
const PENDING_SYNC_KEY = 'inclusivamente_sensory_pending_sync';

interface SensoryContextValue {
  prefs: PreferenciaSensorialInput;
  alunoId: string | null;
  setAlunoId: (id: string | null) => void;
  updatePrefs: (patch: Partial<PreferenciaSensorialInput>) => void;
  syncStatus: 'synced' | 'offline-pending' | 'local';
}

const SensoryContext = createContext<SensoryContextValue | null>(null);

function applyBodyClasses(prefs: PreferenciaSensorialInput) {
  if (typeof document === 'undefined') return;
  document.body.classList.toggle('low-sensory', prefs.lowSensory);
  document.body.classList.toggle('high-contrast', prefs.highContrast);
  document.body.classList.toggle('dyslexia-mode', prefs.openDyslexic);
  document.body.classList.toggle('theme-cartoon', prefs.temaVisual === 'cartoon');
  document.body.classList.toggle('theme-flat', prefs.temaVisual === 'flat');
  document.body.classList.toggle('theme-gradient-glow', prefs.temaVisual === 'gradient-glow');
}

export function normalizeSensoryPatch(
  current: PreferenciaSensorialInput,
  patch: Partial<PreferenciaSensorialInput>
): PreferenciaSensorialInput {
  const next = { ...current, ...patch };
  if (patch.lowSensory === true) {
    next.highContrast = false;
  } else if (patch.highContrast === true) {
    next.lowSensory = false;
  }
  return next;
}

export function SensoryProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<PreferenciaSensorialInput>(DEFAULT_PREFERENCIAS);
  const [alunoId, setAlunoId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'offline-pending' | 'local'>('local');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PreferenciaSensorialInput;
        const normalized = normalizeSensoryPatch(DEFAULT_PREFERENCIAS, parsed);
        setPrefs(normalized);
        applyBodyClasses(normalized);
      } else {
        applyBodyClasses(DEFAULT_PREFERENCIAS);
      }
    } catch {
      applyBodyClasses(DEFAULT_PREFERENCIAS);
    }
  }, []);

  useEffect(() => {
    syncBackgroundMusic(prefs.volMusica, prefs.lowSensory);
    setUiSoundPreferences(prefs.volEfeitos, prefs.lowSensory);
  }, [prefs.volMusica, prefs.volEfeitos, prefs.lowSensory]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleTextInput = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLTextAreaElement) {
        playKeyTypeSound();
        return;
      }
      if (target instanceof HTMLInputElement) {
        const excludedTypes = new Set(['range', 'checkbox', 'radio', 'file', 'color', 'hidden', 'button', 'submit']);
        if (!excludedTypes.has(target.type)) {
          playKeyTypeSound();
        }
      }
    };
    const handleUiClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const inputEl = target.closest('input');
      if (inputEl instanceof HTMLInputElement) {
        if (inputEl.type === 'range' || inputEl.disabled) return;
        if (inputEl.type === 'checkbox' || inputEl.type === 'radio') {
          playGlobalUiClickSound(false);
          return;
        }
      }

      const clickable = target.closest('button, a[href], [role="button"]');
      if (!clickable) return;
      if (clickable instanceof HTMLButtonElement && clickable.disabled) return;
      if (clickable.getAttribute('aria-disabled') === 'true') return;
      if (clickable.getAttribute('role') === 'switch') return;

      const labelText = `${clickable.getAttribute('aria-label') ?? ''} ${clickable.textContent ?? ''}`.toLowerCase();
      const isSecondary = /\b(fechar|sair|voltar|cancelar|ocultar)\b/.test(labelText);
      playGlobalUiClickSound(isSecondary);
    };

    document.addEventListener('input', handleTextInput, true);
    document.addEventListener('click', handleUiClick);
    return () => {
      document.removeEventListener('input', handleTextInput, true);
      document.removeEventListener('click', handleUiClick);
    };
  }, []);

  const persistRemote = useCallback(async (targetAlunoId: string, nextPrefs: PreferenciaSensorialInput) => {
    try {
      await api.savePreferencias(targetAlunoId, nextPrefs);
      localStorage.removeItem(PENDING_SYNC_KEY);
      setSyncStatus('synced');
    } catch {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify({ alunoId: targetAlunoId, prefs: nextPrefs }));
      setSyncStatus('offline-pending');
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      const raw = localStorage.getItem(PENDING_SYNC_KEY);
      if (!raw) return;
      try {
        const pending = JSON.parse(raw) as { alunoId: string; prefs: PreferenciaSensorialInput };
        void persistRemote(pending.alunoId, pending.prefs);
      } catch {
        localStorage.removeItem(PENDING_SYNC_KEY);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [persistRemote]);

  const updatePrefs = useCallback(
    (patch: Partial<PreferenciaSensorialInput>) => {
      setPrefs((prev) => {
        const next = normalizeSensoryPatch(prev, patch);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        applyBodyClasses(next);
        if (alunoId) {
          void persistRemote(alunoId, next);
        } else {
          setSyncStatus('local');
        }
        return next;
      });
    },
    [alunoId, persistRemote]
  );

  return (
    <SensoryContext.Provider
      value={{
        prefs,
        alunoId,
        setAlunoId,
        updatePrefs,
        syncStatus
      }}
    >
      {prefs.temaVisual === 'cartoon' && !prefs.highContrast && <CartoonBackdrop />}
      {prefs.temaVisual === 'flat' && !prefs.highContrast && <FlatBackdrop />}
      {prefs.temaVisual === 'gradient-glow' && !prefs.highContrast && <GradientGlowBackdrop />}
      {children}
    </SensoryContext.Provider>
  );
}

export function useSensory(): SensoryContextValue {
  const ctx = useContext(SensoryContext);
  if (!ctx) {
    throw new Error('useSensory deve ser usado dentro de SensoryProvider');
  }
  return ctx;
}
