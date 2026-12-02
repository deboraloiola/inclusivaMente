import React, { useEffect, useState } from 'react';
import { useSensory } from '../../context/SensoryContext';
import { playUiSound } from '../../lib/uiSounds';
import { BackIcon, CheckIcon, RepeatIcon } from '../hud/AppIcons';
import { MascotSequence } from '../hud/MascotSequence';

interface CelebrationViewProps {
  moduloTitulo: string;
  onRepeat: () => void;
  onBackToHub: () => void;
}

export function CelebrationView({
  moduloTitulo,
  onRepeat,
  onBackToHub
}: CelebrationViewProps) {
  const { prefs } = useSensory();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    playUiSound('activitySuccess');
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return (
    <main className="min-h-screen bg-studio text-ink px-5 py-8 flex items-center justify-center">
      <section className="card-tactile w-full max-w-2xl p-8 text-left grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-6">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-mint border-2 border-mint-b font-extrabold text-sm">
            <CheckIcon />
            <span>3 de 3 concluídos</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold m-0">Arrasou!</h1>
            <p className="text-lg text-ink-muted m-0 max-w-[48ch]">
              Você concluiu a atividade de {moduloTitulo} no seu ritmo.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToHub}
              className="btn-pill bg-mint-active text-ink border-mint-active-b flex-1 min-w-[11rem]"
            >
              <BackIcon />
              <span>Voltar às trilhas</span>
            </button>
            <button
              type="button"
              onClick={onRepeat}
              className="btn-pill bg-card text-ink border-soft-border"
            >
              <RepeatIcon />
              <span>Praticar de novo</span>
            </button>
          </div>
        </div>

        <MascotSequence
          animation="celebrating"
          paused={prefersReducedMotion || prefs.lowSensory}
          className="w-44 h-44 sm:w-52 sm:h-52 mx-auto"
        />
      </section>
    </main>
  );
}
