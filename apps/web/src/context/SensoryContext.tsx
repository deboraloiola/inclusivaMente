import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PREFERENCIAS, type PreferenciaSensorialInput } from '@inclusivamente/shared';
import { api } from '../lib/api';
import { CartoonBackdrop } from '../components/cartoon/CartoonCanvas';
import { FlatBackdrop } from '../components/flat/FlatThemeAssets';

const STORAGE_KEY = 'inclusivamente_sensory_prefs';
const PENDING_SYNC_KEY = 'inclusivamente_sensory_pending_sync';

interface SensoryContextValue {
  prefs: PreferenciaSensorialInput;
  alunoId: string | null;
  setAlunoId: (id: string | null) => void;
  updatePrefs: (patch: Partial<PreferenciaSensorialInput>) => void;
  speak: (text: string, force?: boolean) => void;
  stopSpeech: () => void;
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

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speak = useCallback(
    (text: string, force = false) => {
      if (!force && !prefs.ttsAtivo) return;
      if (prefs.volVoz === 0) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.volume = Math.max(0, Math.min(1, prefs.volVoz / 100));
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    },
    [prefs.ttsAtivo, prefs.volVoz]
  );

  return (
    <SensoryContext.Provider
      value={{
        prefs,
        alunoId,
        setAlunoId,
        updatePrefs,
        speak,
        stopSpeech,
        syncStatus
      }}
    >
      {prefs.temaVisual === 'cartoon' && !prefs.highContrast && <CartoonBackdrop />}
      {prefs.temaVisual === 'flat' && !prefs.highContrast && <FlatBackdrop />}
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
