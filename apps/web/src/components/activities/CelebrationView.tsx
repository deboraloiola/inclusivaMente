import React, { useEffect } from 'react';
import { useSensory } from '../../context/SensoryContext';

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
  const { speak } = useSensory();

  useEffect(() => {
    speak('Arrasou! Você completou os 3 exemplos.');
  }, [speak]);

  return (
    <main className="min-h-screen bg-studio text-ink px-4 py-8 flex items-center justify-center">
      <section className="card-tactile w-full max-w-2xl p-8 text-left grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-6">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-mint border-2 border-mint-b font-extrabold text-sm">
            3 de 3 concluídos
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
              Voltar às trilhas →
            </button>
            <button
              type="button"
              onClick={onRepeat}
              className="btn-pill bg-card text-ink border-soft-border"
            >
              Praticar de novo
            </button>
          </div>
        </div>

        <img
          src="/illustrations/Celebrate.svg"
          alt=""
          aria-hidden="true"
          className="w-36 h-36 sm:w-44 sm:h-44 object-contain mx-auto select-none"
        />
      </section>
    </main>
  );
}
